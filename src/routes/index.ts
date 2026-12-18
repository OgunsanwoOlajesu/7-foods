import { Router } from 'express';
import mongoose from 'mongoose';
import { authRoutes } from './auth.routes';
import { productRoutes } from './product.routes';
import { categoryRoutes } from './category.routes';
import { orderRoutes } from './order.routes';

/**
 * The whole API, one line per feature.
 *   Request flow:  Route -> Middleware -> Controller -> Service -> Repository -> MongoDB
 */
export function buildRouter(): Router {
  const router = Router();

  // Health check: "are my two databases reachable?" Load balancers and Docker ask this.
  router.get('/health', async (_req, res) => {
    const mongo = mongoose.connection.readyState === 1;
    res.status(mongo ? 200 : 503).json({ success: mongo, data: { mongo, uptimeSeconds: Math.round(process.uptime()) } });
  });
    
  router.use('/auth', authRoutes);
  router.use('/products', productRoutes);
  router.use('/categories', categoryRoutes);
  router.use('/orders', orderRoutes);
  return router;
}