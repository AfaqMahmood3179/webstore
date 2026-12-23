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

const catBySlug = new Map(DEMO_CATEGORIES.map((c) => [c.slug, c]));

function makeProduct(
  id: string,
  catSlug: string,
  name: string,
  slug: string,
  description: string,
  base_price: number,
  product_type: 'standard' | 'customizable',
  imageUrl: string,
  variants: Array<{ id: string; sku: string; size: string; color: string; price_override: number | null; stock: number }>
): ProductWithRelations {
  const category = catBySlug.get(catSlug) ?? null;
  return {
    id,
    category_id: category?.id ?? null,
    name,
    slug,
    description,
    base_price,
    product_type,
    is_active: true,
    created_at: '2026-12-01T00:00:00Z',
    category,
    images: [{ id: `${id}-img`, product_id: id, url: imageUrl, sort_order: 0 }],
    variants: variants.map((v) => ({ ...v, product_id: id })),
  };
}

export const DEMO_PRODUCTS: ProductWithRelations[] = [
  makeProduct(
    'demo-prod-1',
    'leather-jackets',
    'Classic Moto Leather Jacket',
    'classic-moto-leather-jacket',
    'Full-grain cowhide moto jacket with asymmetrical silver hardware, quilted inner lining, and tailored fit.',
    28500,
    'customizable',
    '/images/products/moto-jacket.jpg',
    [
      { id: 'demo-var-1', sku: 'JKT-MOTO-M-BLK', size: 'M', color: 'Black', price_override: null, stock: 12 },
      { id: 'demo-var-2', sku: 'JKT-MOTO-L-BLK', size: 'L', color: 'Black', price_override: null, stock: 10 },
      { id: 'demo-var-3', sku: 'JKT-MOTO-L-COG', size: 'L', color: 'Cognac', price_override: 29500, stock: 6 },
    ]
  ),
  makeProduct(
    'demo-prod-1b',
    'leather-jackets',
    'Atelier Cafe Racer Jacket',
    'atelier-cafe-racer-jacket',
    'Supple full-grain espresso-black calfskin cafe racer with mandarin snap collar and minimalist vertical zip.',
    29800,
    'customizable',
    '/images/products/cafe-racer-jacket.jpg',
    [
      { id: 'demo-var-1b1', sku: 'JKT-CAFE-M-ESP', size: 'M', color: 'Espresso Black', price_override: null, stock: 9 },
      { id: 'demo-var-1b2', sku: 'JKT-CAFE-L-ESP', size: 'L', color: 'Espresso Black', price_override: null, stock: 7 },
    ]
  ),
  makeProduct(
    'demo-prod-1c',
    'leather-jackets',
    'Nordic Shearling Bomber Jacket',
    'nordic-shearling-bomber-jacket',
    'Full-grain lambskin flight bomber with detachable shearling collar, matte gunmetal zip, and ribbed hem.',
    32500,
    'customizable',
    '/images/products/bomber-jacket.jpg',
    [
      { id: 'demo-var-1c1', sku: 'JKT-BMB-M-SLT', size: 'M', color: 'Slate Black', price_override: null, stock: 8 },
      { id: 'demo-var-1c2', sku: 'JKT-BMB-L-SLT', size: 'L', color: 'Slate Black', price_override: null, stock: 6 },
    ]
  ),
  makeProduct(
    'demo-prod-2',
    'wallets',
    'Artisan Bifold Leather Wallet',
    'artisan-bifold-leather-wallet',
    'Vegetable-tanned pull-up leather bifold wallet with 6 card slots and full-length note compartment.',
    3200,
    'standard',
    '/images/products/wallet.svg',
    [
      { id: 'demo-var-4', sku: 'WAL-BIF-STD-TAN', size: 'Standard', color: 'Tan', price_override: null, stock: 35 },
      { id: 'demo-var-5', sku: 'WAL-BIF-STD-BLK', size: 'Standard', color: 'Black', price_override: null, stock: 28 },
    ]
  ),
  makeProduct(
    'demo-prod-3',
    'belts',
    'Full-Grain Brass Buckle Belt',
    'full-grain-brass-buckle-belt',
    'Heavy 4mm vegetable-tanned leather belt with solid cast brass buckle built for daily wear.',
    2800,
    'standard',
    '/images/products/belt.svg',
    [
      { id: 'demo-var-6', sku: 'BLT-BRS-34-BRN', size: '34', color: 'Chestnut Brown', price_override: null, stock: 25 },
      { id: 'demo-var-7', sku: 'BLT-BRS-36-BLK', size: '36', color: 'Black', price_override: null, stock: 20 },
    ]
  ),
  makeProduct(
    'demo-prod-4',
    'hand-bags',
    'Executive Top-Handle Leather Bag',
    'executive-top-handle-leather-bag',
    'Spacious everyday hand bag crafted from pebbled leather with detachable shoulder strap.',
    14500,
    'standard',
    '/images/products/bag.svg',
    [{ id: 'demo-var-8', sku: 'HBG-EXC-STD-ESP', size: 'One Size', color: 'Espresso', price_override: null, stock: 10 }]
  ),
  makeProduct(
    'demo-prod-5',
    'pants',
    'Tailored Cotton Twill Chinos',
    'tailored-cotton-twill-chinos',
    'Comfortable mid-weight stretch cotton twill pants suitable for casual and smart-casual wear.',
    4200,
    'standard',
    '/images/products/pants.svg',
    [
      { id: 'demo-var-9', sku: 'PNT-CHN-32-KHK', size: '32', color: 'Khaki', price_override: null, stock: 18 },
      { id: 'demo-var-10', sku: 'PNT-CHN-34-NVY', size: '34', color: 'Navy', price_override: null, stock: 16 },
    ]
  ),
  makeProduct(
    'demo-prod-6',
    'custom-uniforms',
    'Team & Corporate Polo Uniform',
    'team-corporate-polo-uniform',
    'Customizable breathable pique polo uniform ready for embroidered logos, names, and numbers.',
    2400,
    'customizable',
    '/images/products/custom-apparel.svg',
    [
      { id: 'demo-var-11', sku: 'UNI-PLO-M-NVY', size: 'M', color: 'Navy', price_override: null, stock: 50 },
      { id: 'demo-var-12', sku: 'UNI-PLO-L-BLK', size: 'L', color: 'Black', price_override: null, stock: 50 },
    ]
  ),
  makeProduct(
    'demo-prod-7',
    'custom-caps',
    'Custom 6-Panel Embroidered Cap',
    'custom-6-panel-embroidered-cap',
    'Structured cotton twill cap with adjustable brass strap and custom embroidery zone.',
    1500,
    'customizable',
    '/images/products/custom-cap.svg',
    [
      { id: 'demo-var-13', sku: 'CAP-6PN-STD-BLK', size: 'Adjustable', color: 'Black', price_override: null, stock: 45 },
      { id: 'demo-var-14', sku: 'CAP-6PN-STD-TAN', size: 'Adjustable', color: 'Sand', price_override: null, stock: 40 },
    ]
  ),
  makeProduct(
    'demo-prod-8',
    'custom-hoodies',
    'Custom Heavyweight Fleece Hoodie',
    'custom-heavyweight-fleece-hoodie',
    '400gsm brushed cotton fleece hoodie ready for custom back prints, chest badges, and sleeve text.',
    4800,
    'customizable',
    '/images/products/custom-apparel.svg',
    [
      { id: 'demo-var-15', sku: 'HDY-FLC-M-CHR', size: 'M', color: 'Charcoal', price_override: null, stock: 35 },
      { id: 'demo-var-16', sku: 'HDY-FLC-L-ESP', size: 'L', color: 'Espresso', price_override: null, stock: 30 },
    ]
  ),
];
