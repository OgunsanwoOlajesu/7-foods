import { Router } from "express";
import { authenticate, authorize } from "../auth/auth.middleware";
import { validate } from "../shared/validate";
import { ProductRepository } from "../repositories/product.repository";
import { CartController } from "../cart/cart.controller";
import { CartRepository } from "../repositories/cart.repository";
import { addItemSchema, changeQuantitySchema } from "../cart/cart.schema";
import { CartService } from "../cart/cart.service";

// This feature plugs itself together. It needs the product repository to read prices and stock.
const cartService = new CartService(
  new CartRepository(),
  new ProductRepository(),
);
const cartController = new CartController(cartService);

export const cartRoutes = Router();

// Only customers have a cart. One line protects every route below.
cartRoutes.use(authenticate, authorize("customer"));

cartRoutes.get("/", cartController.get);
cartRoutes.post("/items", validate(addItemSchema), cartController.addItem);
cartRoutes.patch(
  "/items/:productId",
  validate(changeQuantitySchema),
  cartController.changeQuantity,
);
cartRoutes.delete("/items/:productId", cartController.removeItem);
cartRoutes.delete("/", cartController.clear);
