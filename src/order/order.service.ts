import { isValidObjectId } from "mongoose";
import { AppError } from "../shared/AppErrors";
import type { OrderRepository } from "../repositories/order.repository";
import type { ProductRepository } from "../repositories/product.repository";
import type { CartRepository } from "../repositories/cart.repository";

type Caller = { id: string; role: string };
type Reserved = { productId: string; quantity: number };

export class OrderService {
  constructor(
    private orders: OrderRepository,
    private products: ProductRepository,
    private carts: CartRepository,
  ) {}

  // Turn the customer's cart into an order.
  async checkout(customerId: string, input: { deliveryAddress: string }) {
    const cart = await this.carts.findByUser(customerId);

    if (!cart || cart.items.length === 0) {
      throw new AppError("Your cart is empty", 400);
    }

    const reserved: Reserved[] = [];

    try {
      const lines = [];
      for (const item of cart.items) {
        const product = await this.products.findById(String(item.product));

        if (!product || !product.isActive) {
          throw new AppError(
            "A product in your cart is no longer available",
            409,
          );
        }

        // Reserve stock only if enough is available.
        const ok = await this.products.reserveStock(
          String(product._id),
          item.quantity,
        );

        if (!ok) {
          throw new AppError(`Not enough stock for ${product.name}`, 409);
        }

        reserved.push({
          productId: String(product._id),
          quantity: item.quantity,
        });

        // Get product details from the database.
        lines.push({
          product: product._id,
          name: product.name,
          price: product.price,
          quantity: item.quantity,
        });
      }

      const total = lines.reduce(
        (sum, line) => sum + line.price * line.quantity,
        0,
      );

      const order = await this.orders.create({
        user: customerId,
        items: lines,
        total,
        deliveryAddress: input.deliveryAddress,
      });

      await this.carts.clear(customerId);

      return order;
    } catch (error) {
      await this.restock(reserved);
      throw error;
    }
  }

  // Customers see their own orders. Admins see all orders.
  list(caller: Caller, status?: string) {
    const filter: Record<string, unknown> =
      caller.role === "admin" ? {} : { user: caller.id };

    if (status) {
      filter.status = status;
    }

    return this.orders.list(filter);
  }

  // Retrieve one order with ownership verification.
  async getOrder(caller: Caller, orderId: string) {
    if (!isValidObjectId(orderId)) {
      throw new AppError("Order not found", 404);
    }

    const order = await this.orders.findById(orderId);

    const isOwner = order && String(order.user) === caller.id;

    if (!order || (caller.role !== "admin" && !isOwner)) {
      throw new AppError("Order not found", 404);
    }

    return order;
  }

  // Cancel an order that is still pending.
  async cancel(caller: Caller, orderId: string) {
    const order = await this.getOrder(caller, orderId);

    const changed = await this.orders.changeStatusIf(
      orderId,
      "pending",
      "cancelled",
    );

    if (!changed) {
      throw new AppError("Only pending orders can be cancelled", 409);
    }

    await this.restock(
      order.items.map((item) => ({
        productId: String(item.product),
        quantity: item.quantity,
      })),
    );

    return this.getOrder(caller, orderId);
  }

  // Admin only: mark an order as delivered.
  async markDelivered(orderId: string) {
    if (!isValidObjectId(orderId)) {
      throw new AppError("Order not found", 404);
    }

    const changed = await this.orders.changeStatusIf(
      orderId,
      "out_for_delivery",
      "delivered",
    );

    if (!changed) {
      throw new AppError(
        "Only orders out for delivery can be marked as delivered",
        409,
      );
    }

    const order = await this.orders.findById(orderId);

    if (!order) {
      throw new AppError("Order not found", 404);
    }

    return order;
  }

  // Return reserved stock when checkout fails or an order is cancelled.
  private async restock(items: Reserved[]) {
    for (const item of items) {
      await this.products.releaseStock(item.productId, item.quantity);
    }
  }
}
