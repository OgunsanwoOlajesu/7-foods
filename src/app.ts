import cors from 'cors'
import express from 'express'
import mongoose from 'mongoose'
import { AppError } from './shared/AppErrors'
import {errorHandler} from './shared/errorHandler'
import { authRoutes } from './routes/auth.routes'
import { productRoutes } from './routes/product.routes'
import { categoryRoutes } from './routes/category.routes'
import { cartRoutes } from './routes/cart.routes'
import { orderRoutes } from './routes/order.routes'

export const app = express()
app.use(cors())
app.use(express.json())

app.get('/api/health', ( _req, res) => {
    const databaseConnected = mongoose.connection.readyState === 1;
    res.json({
        success: true,
        message: 'Server is running', databaseConnected
    });
});

app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/cart',cartRoutes);
app.use('/api/orders', orderRoutes);

app.use((_req, _res, next)=> {
    next(new AppError('Route not found', 400))
})

app.use(errorHandler)