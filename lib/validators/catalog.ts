import { z } from 'zod';

const slugRegex = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const categorySchema = z.object({
  name: z.string().trim().min(2, 'Category name is required.').max(80),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(slugRegex, 'Slug may only contain lowercase letters, numbers, and hyphens.'),
  parent_id: z.string().uuid().nullable().optional(),
  sort_order: z.coerce.number().int().min(0).default(0),
  is_active: z.boolean().default(true),
});

export const productSchema = z.object({
  name: z.string().trim().min(2, 'Product name is required.').max(150),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(slugRegex, 'Slug may only contain lowercase letters, numbers, and hyphens.'),
  category_id: z.string().uuid('Please select a valid category.'),
  description: z.string().trim().max(4000).optional().or(z.literal('')),
  base_price: z.coerce
    .number()
    .min(0, 'Price cannot be negative.')
    .max(10000000, 'Price is too high.'),
  product_type: z.enum(['standard', 'customizable']).default('standard'),
  is_active: z.boolean().default(true),
});

export const variantSchema = z.object({
  sku: z.string().trim().max(64).optional().or(z.literal('')),
  size: z.string().trim().max(40).optional().or(z.literal('')),
  color: z.string().trim().max(40).optional().or(z.literal('')),
  price_override: z.preprocess(
    (v) => (v === '' || v === null || v === undefined ? null : v),
    z.coerce.number().min(0, 'Price cannot be negative.').nullable()
  ),
  stock: z.coerce.number().int().min(0, 'Stock cannot be negative.').default(0),
});

export function toSlug(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}
