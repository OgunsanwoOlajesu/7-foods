
import { Router } from "express";
import { authenticate, authorize } from "../auth/auth.middleware";
import { validate } from "../shared/validate";

import { CartRepository } from "../repositories/cart.repository";
import { ProductRepository } from "../repositories/product.repository";
import { OrderRepository } from "../repositories/order.repository";

import { OrderController } from "../order/order.controller";
import { OrderService } from "../order/order.service";

import { checkoutSchema } from "../order/order.schema";

const orderService = new OrderService(
  new OrderRepository(),
  new ProductRepository(),
  new CartRepository(),
);

const orderController = new OrderController(orderService);

export const orderRoutes = Router();

orderRoutes.use(authenticate);

orderRoutes.post(
  "/checkout",
  authorize("customer"),
  validate(checkoutSchema),
  orderController.checkout,
);

orderRoutes.get("/", orderController.list);

orderRoutes.get("/:id", orderController.getOne);

orderRoutes.patch("/:id/cancel", authorize("customer"), orderController.cancel);

orderRoutes.patch(
  "/:id/deliver",
  authorize("admin"),
  orderController.deliver,
);