import { Router } from "express";
import { authenticate, authorize } from "../auth/auth.middleware";
import { validate } from "../shared/validate";
import { CategoryController } from "../catalogue/category.controller";
import { CategoryRepository } from "../repositories/category.repository";
import { createCategorySchema } from "../catalogue/category.schema";
import { CategoryService } from "../catalogue/category.services";
import { ProductRepository } from "../repositories/product.repository";

// This feature plugs itself together.
const categoryService = new CategoryService(
  new CategoryRepository(),
  new ProductRepository(),
);
const categoryController = new CategoryController(categoryService);

export const categoryRoutes = Router();

categoryRoutes.get("/", categoryController.list); // anyone can look
categoryRoutes.post(
  "/",
  authenticate,
  authorize("admin","seller"),
  validate(createCategorySchema),
  categoryController.create,
);
categoryRoutes.delete(
  "/:id",
  authenticate,
  authorize("admin"),
  categoryController.remove,
);
