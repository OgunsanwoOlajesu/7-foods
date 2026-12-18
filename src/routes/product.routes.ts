import {Router} from 'express'
import { validate } from "../shared/validate"
import { authenticate, authorize } from '../auth/auth.middleware'
import { ProductController } from '../catalogue/product.controller'
import { createProductSchema, updateProductSchema } from '../catalogue/product.schema'
import { ProductService } from '../catalogue/product.service'
import { ProductRepository } from '../repositories/product.repository'
import { CategoryRepository } from "../repositories/category.repository";


const productRepository = new ProductRepository();
const categoryRepository = new CategoryRepository();
const productService = new ProductService(productRepository, categoryRepository)
const productController = new ProductController(productService)

export const productRoutes = Router()
productRoutes.get('/list', productController.list)
productRoutes.get('/getById/:id', productController.getOne);
productRoutes.post('/create', authenticate, authorize('admin', 'seller'), validate(createProductSchema), productController.create)
productRoutes.put('/update/:id', authenticate, authorize('admin', 'seller'), validate(updateProductSchema), productController.update)
productRoutes.delete('/remove/:id', authenticate, authorize('admin', 'seller'), productController.remove)