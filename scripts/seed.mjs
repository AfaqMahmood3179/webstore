/**
 * One-command seed script: npm run seed
 * Uses SUPABASE_SERVICE_ROLE_KEY to seed sample categories, products, images, and variants.
 */
import { createClient } from '@supabase/supabase-js';

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !serviceRoleKey) {
  console.error(
    'Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local'
  );
  process.exit(1);
}

const supabase = createClient(url, serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const CATEGORIES = [
  { name: 'Leather Jackets', slug: 'leather-jackets', sort_order: 1, is_active: true },
  { name: 'Wallets', slug: 'wallets', sort_order: 2, is_active: true },
  { name: 'Belts', slug: 'belts', sort_order: 3, is_active: true },
  { name: 'Clutches', slug: 'clutches', sort_order: 4, is_active: true },
  { name: 'Hand Bags', slug: 'hand-bags', sort_order: 5, is_active: true },
  { name: 'School Bags', slug: 'school-bags', sort_order: 6, is_active: true },
  { name: 'Women Bags', slug: 'women-bags', sort_order: 7, is_active: true },
  { name: 'Pants', slug: 'pants', sort_order: 8, is_active: true },
  { name: 'Custom Uniforms', slug: 'custom-uniforms', sort_order: 9, is_active: true },
  { name: 'Custom Bags', slug: 'custom-bags', sort_order: 10, is_active: true },
  { name: 'Custom Caps', slug: 'custom-caps', sort_order: 11, is_active: true },
  { name: 'Custom Shirts', slug: 'custom-shirts', sort_order: 12, is_active: true },
  { name: 'Custom Hoodies', slug: 'custom-hoodies', sort_order: 13, is_active: true },
];

const PRODUCTS = [
  {
    categorySlug: 'leather-jackets',
    name: 'Classic Moto Leather Jacket',
    slug: 'classic-moto-leather-jacket',
    description:
      'Full-grain cowhide moto jacket with YKK brass zippers, quilted inner lining, and tailored fit.',
    base_price: 28500,
    product_type: 'customizable',
    image: '/images/products/jacket.svg',
    variants: [
      { sku: 'JKT-MOTO-M-BLK', size: 'M', color: 'Black', price_override: null, stock: 12 },
      { sku: 'JKT-MOTO-L-BLK', size: 'L', color: 'Black', price_override: null, stock: 10 },
      { sku: 'JKT-MOTO-L-COG', size: 'L', color: 'Cognac', price_override: 29500, stock: 6 },
    ],
  },
  {
    categorySlug: 'leather-jackets',
    name: 'Heritage Bomber Leather Jacket',
    slug: 'heritage-bomber-leather-jacket',
    description:
      'Soft lambskin bomber jacket featuring ribbed cuffs, dual welt pockets, and breathable cotton lining.',
    base_price: 26000,
    product_type: 'standard',
    image: '/images/products/jacket.svg',
    variants: [
      { sku: 'JKT-BOMB-M-ESP', size: 'M', color: 'Espresso', price_override: null, stock: 8 },
      { sku: 'JKT-BOMB-XL-ESP', size: 'XL', color: 'Espresso', price_override: null, stock: 5 },
    ],
  },
  {
    categorySlug: 'wallets',
    name: 'Artisan Bifold Leather Wallet',
    slug: 'artisan-bifold-leather-wallet',
    description:
      'Vegetable-tanned pull-up leather bifold wallet with 6 card slots and full-length note compartment.',
    base_price: 3200,
    product_type: 'standard',
    image: '/images/products/wallet.svg',
    variants: [
      { sku: 'WAL-BIF-STD-TAN', size: 'Standard', color: 'Tan', price_override: null, stock: 35 },
      { sku: 'WAL-BIF-STD-BLK', size: 'Standard', color: 'Black', price_override: null, stock: 28 },
    ],
  },
  {
    categorySlug: 'belts',
    name: 'Full-Grain Brass Buckle Belt',
    slug: 'full-grain-brass-buckle-belt',
    description:
      'Heavy 4mm vegetable-tanned leather belt with solid cast brass buckle built for daily wear.',
    base_price: 2800,
    product_type: 'standard',
    image: '/images/products/belt.svg',
    variants: [
      { sku: 'BLT-BRS-34-BRN', size: '34', color: 'Chestnut Brown', price_override: null, stock: 25 },
      { sku: 'BLT-BRS-36-BLK', size: '36', color: 'Black', price_override: null, stock: 20 },
    ],
  },
  {
    categorySlug: 'clutches',
    name: 'Minimalist Envelope Leather Clutch',
    slug: 'minimalist-envelope-leather-clutch',
    description:
      'Sleek structured leather clutch with concealed magnetic closure and interior zip pocket.',
    base_price: 4900,
    product_type: 'standard',
    image: '/images/products/bag.svg',
    variants: [
      { sku: 'CLT-ENV-STD-COG', size: 'One Size', color: 'Cognac', price_override: null, stock: 18 },
    ],
  },
  {
    categorySlug: 'hand-bags',
    name: 'Executive Top-Handle Leather Bag',
    slug: 'executive-top-handle-leather-bag',
    description:
      'Spacious everyday hand bag crafted from pebbled leather with detachable shoulder strap.',
    base_price: 14500,
    product_type: 'standard',
    image: '/images/products/bag.svg',
    variants: [
      { sku: 'HBG-EXC-STD-ESP', size: 'One Size', color: 'Espresso', price_override: null, stock: 10 },
    ],
  },
  {
    categorySlug: 'school-bags',
    name: 'Canvas & Leather Trim School Pack',
    slug: 'canvas-leather-trim-school-pack',
    description:
      'Reinforced water-resistant school backpack with padded 15-inch laptop sleeve and leather trim.',
    base_price: 5600,
    product_type: 'standard',
    image: '/images/products/bag.svg',
    variants: [
      { sku: 'SBG-CNV-STD-OLV', size: 'Standard', color: 'Olive & Tan', price_override: null, stock: 22 },
    ],
  },
  {
    categorySlug: 'women-bags',
    name: 'Structured Everyday Tote Bag',
    slug: 'structured-everyday-tote-bag',
    description:
      'Elegant shoulder tote handcrafted from full-grain leather with organized inner dividers.',
    base_price: 12800,
    product_type: 'standard',
    image: '/images/products/bag.svg',
    variants: [
      { sku: 'WBG-TOT-STD-CAM', size: 'One Size', color: 'Camel', price_override: null, stock: 14 },
    ],
  },
  {
    categorySlug: 'pants',
    name: 'Tailored Cotton Twill Chinos',
    slug: 'tailored-cotton-twill-chinos',
    description:
      'Comfortable mid-weight stretch cotton twill pants suitable for casual and smart-casual wear.',
    base_price: 4200,
    product_type: 'standard',
    image: '/images/products/pants.svg',
    variants: [
      { sku: 'PNT-CHN-32-KHK', size: '32', color: 'Khaki', price_override: null, stock: 18 },
      { sku: 'PNT-CHN-34-NVY', size: '34', color: 'Navy', price_override: null, stock: 16 },
    ],
  },
  {
    categorySlug: 'custom-uniforms',
    name: 'Team & Corporate Polo Uniform',
    slug: 'team-corporate-polo-uniform',
    description:
      'Customizable breathable pique polo uniform ready for embroidered logos, names, and numbers.',
    base_price: 2400,
    product_type: 'customizable',
    image: '/images/products/custom-apparel.svg',
    variants: [
      { sku: 'UNI-PLO-M-NVY', size: 'M', color: 'Navy', price_override: null, stock: 50 },
      { sku: 'UNI-PLO-L-BLK', size: 'L', color: 'Black', price_override: null, stock: 50 },
    ],
  },
  {
    categorySlug: 'custom-bags',
    name: 'Custom Branded Conference Tote',
    slug: 'custom-branded-conference-tote',
    description:
      'Heavyweight canvas and leather-handle tote customizable with corporate colors and logos.',
    base_price: 3100,
    product_type: 'customizable',
    image: '/images/products/bag.svg',
    variants: [
      { sku: 'CBG-TOT-STD-NAT', size: 'Standard', color: 'Natural Canvas', price_override: null, stock: 60 },
    ],
  },
  {
    categorySlug: 'custom-caps',
    name: 'Custom 6-Panel Embroidered Cap',
    slug: 'custom-6-panel-embroidered-cap',
    description:
      'Structured cotton twill cap with adjustable brass strap and custom embroidery zone.',
    base_price: 1500,
    product_type: 'customizable',
    image: '/images/products/custom-cap.svg',
    variants: [
      { sku: 'CAP-6PN-STD-BLK', size: 'Adjustable', color: 'Black', price_override: null, stock: 45 },
      { sku: 'CAP-6PN-STD-TAN', size: 'Adjustable', color: 'Sand', price_override: null, stock: 40 },
    ],
  },
  {
    categorySlug: 'custom-shirts',
    name: 'Custom Oxford Button-Down Shirt',
    slug: 'custom-oxford-button-down-shirt',
    description:
      'Crisp cotton oxford shirt designed for custom monograms, team branding, and color trims.',
    base_price: 3400,
    product_type: 'customizable',
    image: '/images/products/custom-apparel.svg',
    variants: [
      { sku: 'SHT-OXF-M-WHT', size: 'M', color: 'White', price_override: null, stock: 30 },
      { sku: 'SHT-OXF-L-BLU', size: 'L', color: 'Sky Blue', price_override: null, stock: 25 },
    ],
  },
  {
    categorySlug: 'custom-hoodies',
    name: 'Custom Heavyweight Fleece Hoodie',
    slug: 'custom-heavyweight-fleece-hoodie',
    description:
      '400gsm brushed cotton fleece hoodie ready for custom back prints, chest badges, and sleeve text.',
    base_price: 4800,
    product_type: 'customizable',
    image: '/images/products/custom-apparel.svg',
    variants: [
      { sku: 'HDY-FLC-M-CHR', size: 'M', color: 'Charcoal', price_override: null, stock: 35 },
      { sku: 'HDY-FLC-L-ESP', size: 'L', color: 'Espresso', price_override: null, stock: 30 },
    ],
  },
];

async function runSeed() {
  console.log('Seeding categories...');
  const { data: catRows, error: catErr } = await supabase
    .from('categories')
    .upsert(CATEGORIES, { onConflict: 'slug' })
    .select('id, slug');

  if (catErr) {
    throw new Error(`Category seed failed: ${catErr.message}`);
  }

  const categoryBySlug = new Map(catRows.map((c) => [c.slug, c.id]));

  console.log('Seeding products, images, and variants...');
  for (const item of PRODUCTS) {
    const categoryId = categoryBySlug.get(item.categorySlug);
    const { data: prodRow, error: prodErr } = await supabase
      .from('products')
      .upsert(
        {
          category_id: categoryId,
          name: item.name,
          slug: item.slug,
          description: item.description,
          base_price: item.base_price,
          product_type: item.product_type,
          is_active: true,
        },
        { onConflict: 'slug' }
      )
      .select('id')
      .single();

    if (prodErr) {
      throw new Error(`Product seed failed (${item.slug}): ${prodErr.message}`);
    }

    const { data: existingImages } = await supabase
      .from('product_images')
      .select('id')
      .eq('product_id', prodRow.id)
      .limit(1);

    if (!existingImages || existingImages.length === 0) {
      const { error: imgErr } = await supabase.from('product_images').insert({
        product_id: prodRow.id,
        url: item.image,
        sort_order: 0,
      });
      if (imgErr) {
        throw new Error(`Image seed failed (${item.slug}): ${imgErr.message}`);
      }
    }

    for (const variant of item.variants) {
      const { error: varErr } = await supabase.from('product_variants').upsert(
        {
          product_id: prodRow.id,
          sku: variant.sku,
          size: variant.size,
          color: variant.color,
          price_override: variant.price_override,
          stock: variant.stock,
        },
        { onConflict: 'sku' }
      );
      if (varErr) {
        throw new Error(`Variant seed failed (${variant.sku}): ${varErr.message}`);
      }
    }
  }

  console.log(`Seed complete: ${CATEGORIES.length} categories, ${PRODUCTS.length} products.`);
}

runSeed().catch((err) => {
  console.error(err);
  process.exit(1);
});
