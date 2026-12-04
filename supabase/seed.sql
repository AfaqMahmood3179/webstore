-- supabase/seed.sql
-- Idempotent seed data for ready leather products and custom apparel categories

insert into categories (name, slug, sort_order, is_active) values
  ('Leather Jackets', 'leather-jackets', 1, true),
  ('Wallets', 'wallets', 2, true),
  ('Belts', 'belts', 3, true),
  ('Clutches', 'clutches', 4, true),
  ('Hand Bags', 'hand-bags', 5, true),
  ('School Bags', 'school-bags', 6, true),
  ('Women Bags', 'women-bags', 7, true),
  ('Pants', 'pants', 8, true),
  ('Custom Uniforms', 'custom-uniforms', 9, true),
  ('Custom Bags', 'custom-bags', 10, true),
  ('Custom Caps', 'custom-caps', 11, true),
  ('Custom Shirts', 'custom-shirts', 12, true),
  ('Custom Hoodies', 'custom-hoodies', 13, true)
on conflict (slug) do update set
  name = excluded.name,
  sort_order = excluded.sort_order,
  is_active = excluded.is_active;

-- Sample Products
with cat as (select id, slug from categories)
insert into products (category_id, name, slug, description, base_price, product_type, is_active)
select
  cat.id,
  p.name,
  p.slug,
  p.description,
  p.base_price,
  p.product_type::product_type,
  true
from (
  values
    ('leather-jackets', 'Classic Moto Leather Jacket', 'classic-moto-leather-jacket', 'Full-grain cowhide moto jacket with YKK brass zippers, quilted inner lining, and tailored fit.', 28500.00, 'customizable'),
    ('leather-jackets', 'Heritage Bomber Leather Jacket', 'heritage-bomber-leather-jacket', 'Soft lambskin bomber jacket featuring ribbed cuffs, dual welt pockets, and breathable cotton lining.', 26000.00, 'standard'),
    ('wallets', 'Artisan Bifold Leather Wallet', 'artisan-bifold-leather-wallet', 'Vegetable-tanned pull-up leather bifold wallet with 6 card slots and full-length note compartment.', 3200.00, 'standard'),
    ('belts', 'Full-Grain Brass Buckle Belt', 'full-grain-brass-buckle-belt', 'Heavy 4mm vegetable-tanned leather belt with solid cast brass buckle built for daily wear.', 2800.00, 'standard'),
    ('clutches', 'Minimalist Envelope Leather Clutch', 'minimalist-envelope-leather-clutch', 'Sleek structured leather clutch with concealed magnetic closure and interior zip pocket.', 4900.00, 'standard'),
    ('hand-bags', 'Executive Top-Handle Leather Bag', 'executive-top-handle-leather-bag', 'Spacious everyday hand bag crafted from pebbled leather with detachable shoulder strap.', 14500.00, 'standard'),
    ('school-bags', 'Canvas & Leather Trim School Pack', 'canvas-leather-trim-school-pack', 'Reinforced water-resistant school backpack with padded 15-inch laptop sleeve and leather trim.', 5600.00, 'standard'),
    ('women-bags', 'Structured Everyday Tote Bag', 'structured-everyday-tote-bag', 'Elegant shoulder tote handcrafted from full-grain leather with organized inner dividers.', 12800.00, 'standard'),
    ('pants', 'Tailored Cotton Twill Chinos', 'tailored-cotton-twill-chinos', 'Comfortable mid-weight stretch cotton twill pants suitable for casual and smart-casual wear.', 4200.00, 'standard'),
    ('custom-uniforms', 'Team & Corporate Polo Uniform', 'team-corporate-polo-uniform', 'Customizable breathable pique polo uniform ready for embroidered logos, names, and numbers.', 2400.00, 'customizable'),
    ('custom-bags', 'Custom Branded Conference Tote', 'custom-branded-conference-tote', 'Heavyweight canvas and leather-handle tote customizable with corporate colors and logos.', 3100.00, 'customizable'),
    ('custom-caps', 'Custom 6-Panel Embroidered Cap', 'custom-6-panel-embroidered-cap', 'Structured cotton twill cap with adjustable brass strap and custom embroidery zone.', 1500.00, 'customizable'),
    ('custom-shirts', 'Custom Oxford Button-Down Shirt', 'custom-oxford-button-down-shirt', 'Crisp cotton oxford shirt designed for custom monograms, team branding, and color trims.', 3400.00, 'customizable'),
    ('custom-hoodies', 'Custom Heavyweight Fleece Hoodie', 'custom-heavyweight-fleece-hoodie', '400gsm brushed cotton fleece hoodie ready for custom back prints, chest badges, and sleeve text.', 4800.00, 'customizable')
) as p(cat_slug, name, slug, description, base_price, product_type)
join cat on cat.slug = p.cat_slug
on conflict (slug) do update set
  category_id = excluded.category_id,
  name = excluded.name,
  description = excluded.description,
  base_price = excluded.base_price,
  product_type = excluded.product_type,
  is_active = excluded.is_active;

-- Product images (idempotent insert if product has no images yet)
insert into product_images (product_id, url, sort_order)
select p.id, img.url, 0
from products p
join (
  values
    ('classic-moto-leather-jacket', '/images/products/jacket.svg'),
    ('heritage-bomber-leather-jacket', '/images/products/jacket.svg'),
    ('artisan-bifold-leather-wallet', '/images/products/wallet.svg'),
    ('full-grain-brass-buckle-belt', '/images/products/belt.svg'),
    ('minimalist-envelope-leather-clutch', '/images/products/bag.svg'),
    ('executive-top-handle-leather-bag', '/images/products/bag.svg'),
    ('canvas-leather-trim-school-pack', '/images/products/bag.svg'),
    ('structured-everyday-tote-bag', '/images/products/bag.svg'),
    ('tailored-cotton-twill-chinos', '/images/products/pants.svg'),
    ('team-corporate-polo-uniform', '/images/products/custom-apparel.svg'),
    ('custom-branded-conference-tote', '/images/products/bag.svg'),
    ('custom-6-panel-embroidered-cap', '/images/products/custom-cap.svg'),
    ('custom-oxford-button-down-shirt', '/images/products/custom-apparel.svg'),
    ('custom-heavyweight-fleece-hoodie', '/images/products/custom-apparel.svg')
) as img(slug, url) on img.slug = p.slug
where not exists (
  select 1 from product_images pi where pi.product_id = p.id
);

-- Product variants
insert into product_variants (product_id, sku, size, color, price_override, stock)
select p.id, v.sku, v.size, v.color, v.price_override, v.stock
from products p
join (
  values
    ('classic-moto-leather-jacket', 'JKT-MOTO-M-BLK', 'M', 'Black', null::numeric, 12),
    ('classic-moto-leather-jacket', 'JKT-MOTO-L-BLK', 'L', 'Black', null::numeric, 10),
    ('classic-moto-leather-jacket', 'JKT-MOTO-L-COG', 'L', 'Cognac', 29500.00, 6),
    ('heritage-bomber-leather-jacket', 'JKT-BOMB-M-ESP', 'M', 'Espresso', null::numeric, 8),
    ('heritage-bomber-leather-jacket', 'JKT-BOMB-XL-ESP', 'XL', 'Espresso', null::numeric, 5),
    ('artisan-bifold-leather-wallet', 'WAL-BIF-STD-TAN', 'Standard', 'Tan', null::numeric, 35),
    ('artisan-bifold-leather-wallet', 'WAL-BIF-STD-BLK', 'Standard', 'Black', null::numeric, 28),
    ('full-grain-brass-buckle-belt', 'BLT-BRS-34-BRN', '34', 'Chestnut Brown', null::numeric, 25),
    ('full-grain-brass-buckle-belt', 'BLT-BRS-36-BLK', '36', 'Black', null::numeric, 20),
    ('minimalist-envelope-leather-clutch', 'CLT-ENV-STD-COG', 'One Size', 'Cognac', null::numeric, 18),
    ('executive-top-handle-leather-bag', 'HBG-EXC-STD-ESP', 'One Size', 'Espresso', null::numeric, 10),
    ('canvas-leather-trim-school-pack', 'SBG-CNV-STD-OLV', 'Standard', 'Olive & Tan', null::numeric, 22),
    ('structured-everyday-tote-bag', 'WBG-TOT-STD-CAM', 'One Size', 'Camel', null::numeric, 14),
    ('tailored-cotton-twill-chinos', 'PNT-CHN-32-KHK', '32', 'Khaki', null::numeric, 18),
    ('tailored-cotton-twill-chinos', 'PNT-CHN-34-NVY', '34', 'Navy', null::numeric, 16),
    ('team-corporate-polo-uniform', 'UNI-PLO-M-NVY', 'M', 'Navy', null::numeric, 50),
    ('team-corporate-polo-uniform', 'UNI-PLO-L-BLK', 'L', 'Black', null::numeric, 50),
    ('custom-branded-conference-tote', 'CBG-TOT-STD-NAT', 'Standard', 'Natural Canvas', null::numeric, 60),
    ('custom-6-panel-embroidered-cap', 'CAP-6PN-STD-BLK', 'Adjustable', 'Black', null::numeric, 45),
    ('custom-6-panel-embroidered-cap', 'CAP-6PN-STD-TAN', 'Adjustable', 'Sand', null::numeric, 40),
    ('custom-oxford-button-down-shirt', 'SHT-OXF-M-WHT', 'M', 'White', null::numeric, 30),
    ('custom-oxford-button-down-shirt', 'SHT-OXF-L-BLU', 'L', 'Sky Blue', null::numeric, 25),
    ('custom-heavyweight-fleece-hoodie', 'HDY-FLC-M-CHR', 'M', 'Charcoal', null::numeric, 35),
    ('custom-heavyweight-fleece-hoodie', 'HDY-FLC-L-ESP', 'L', 'Espresso', null::numeric, 30)
) as v(slug, sku, size, color, price_override, stock) on v.slug = p.slug
on conflict (sku) do update set
  size = excluded.size,
  color = excluded.color,
  price_override = excluded.price_override,
  stock = excluded.stock;
