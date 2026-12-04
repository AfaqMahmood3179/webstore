import { z } from 'zod';

export const checkoutItemSchema = z.object({
  productId: z.string().uuid('Invalid product ID.'),
  variantId: z.string().uuid('Invalid variant ID.').nullable(),
  quantity: z.number().int().min(1, 'Quantity must be at least 1.').max(50),
});

export const checkoutSchema = z.object({
  shipping_name: z
    .string()
    .trim()
    .min(2, 'Recipient name is required.')
    .max(100),
  shipping_phone: z
    .string()
    .trim()
    .min(7, 'Please enter a valid phone number.')
    .max(25),
  shipping_address: z
    .string()
    .trim()
    .min(5, 'Please enter your complete street address.')
    .max(300),
  shipping_city: z.string().trim().min(2, 'City is required.').max(80),
  notes: z.string().trim().max(500).optional().or(z.literal('')),
  payment_method: z.enum(['cod']).default('cod'),
  items: z.array(checkoutItemSchema).min(1, 'Your cart is empty.'),
});

export const orderStatusSchema = z.object({
  orderId: z.string().uuid('Invalid order ID.'),
  status: z.enum(['pending', 'confirmed', 'shipped', 'delivered', 'cancelled']),
});

export type CheckoutInput = z.infer<typeof checkoutSchema>;
