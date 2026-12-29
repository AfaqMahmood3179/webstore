import type { Category, ProductWithRelations } from '@/lib/supabase/types';

/**
 * Local preview catalog used ONLY when Supabase env vars are not yet configured.
 * Once NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY are set in .env.local,
 * all pages query Supabase directly.
 */
export const DEMO_CATEGORIES: Category[] = [
  { id: 'demo-cat-1', name: 'Leather Jackets', slug: 'leather-jackets', parent_id: null, sort_order: 1, is_active: true },
  { id: 'demo-cat-2', name: 'Wallets', slug: 'wallets', parent_id: null, sort_order: 2, is_active: true },
  { id: 'demo-cat-3', name: 'Belts', slug: 'belts', parent_id: null, sort_order: 3, is_active: true },
  { id: 'demo-cat-4', name: 'Clutches', slug: 'clutches', parent_id: null, sort_order: 4, is_active: true },
  { id: 'demo-cat-5', name: 'Hand Bags', slug: 'hand-bags', parent_id: null, sort_order: 5, is_active: true },
  { id: 'demo-cat-6', name: 'School Bags', slug: 'school-bags', parent_id: null, sort_order: 6, is_active: true },
  { id: 'demo-cat-7', name: 'Women Bags', slug: 'women-bags', parent_id: null, sort_order: 7, is_active: true },
  { id: 'demo-cat-8', name: 'Pants', slug: 'pants', parent_id: null, sort_order: 8, is_active: true },
  { id: 'demo-cat-9', name: 'Custom Uniforms', slug: 'custom-uniforms', parent_id: null, sort_order: 9, is_active: true },
  { id: 'demo-cat-10', name: 'Custom Bags', slug: 'custom-bags', parent_id: null, sort_order: 10, is_active: true },
  { id: 'demo-cat-11', name: 'Custom Caps', slug: 'custom-caps', parent_id: null, sort_order: 11, is_active: true },
  { id: 'demo-cat-12', name: 'Custom Shirts', slug: 'custom-shirts', parent_id: null, sort_order: 12, is_active: true },
  { id: 'demo-cat-13', name: 'Custom Hoodies', slug: 'custom-hoodies', parent_id: null, sort_order: 13, is_active: true },
];

/**
 * Dummy products intentionally removed. Storefront reads real products from
 * Supabase or local catalog storage managed via /atelier-console.
 */
export const DEMO_PRODUCTS: ProductWithRelations[] = [];
