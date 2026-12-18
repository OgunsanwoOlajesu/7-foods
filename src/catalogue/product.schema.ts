import {z} from 'zod'

// Rules for creating a product.
export const createProductSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 letters'),
  description: z.string().trim().optional(),
  price: z.number().positive('Price must be more than 0'),
  stock: z.number().int().min(0, 'Stock cannot be negative'),
  category: z.string().regex(/^[a-f0-9]{24}$/i, 'Invalid category id'),
});

export const updateProductSchema = createProductSchema.partial().extend({
  isActive: z.boolean().optional(),
})