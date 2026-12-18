import { z } from "zod";

// Validate checkout request
export const checkoutSchema = z.object({
  deliveryAddress: z.string().trim().min(5, "Enter a delivery address"),
});

// Validate order ID
export const orderIdSchema = z
  .string()
  .regex(/^[a-f0-9]{24}$/i, "Invalid order id");

// Validate order status
export const orderStatusSchema = z.enum([
  "pending",
  "confirmed",
  "preparing",
  "out_for_delivery",
  "delivered",
  "cancelled",
]);

// Infer TypeScript types from Zod schemas
export type CheckoutInput = z.infer<typeof checkoutSchema>;
export type OrderStatusInput = z.infer<typeof orderStatusSchema>;
