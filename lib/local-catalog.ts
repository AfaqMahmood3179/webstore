import { randomUUID } from 'node:crypto';
import { promises as fs } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { DEMO_CATEGORIES } from '@/lib/demo-catalog';
import type {
  Category,
  ProductImage,
  ProductType,
  ProductVariant,
  ProductWithRelations,
} from '@/lib/supabase/types';

interface LocalCatalogData {
  categories: Category[];
  products: ProductWithRelations[];
}

const DATA_DIR = path.join(process.cwd(), 'data');
const TMP_DATA_DIR = path.join(os.tmpdir(), 'hideandwear-data');
const CATALOG_FILE = path.join(DATA_DIR, 'catalog.json');
const TMP_CATALOG_FILE = path.join(TMP_DATA_DIR, 'catalog.json');
const UPLOAD_DIR = path.join(process.cwd(), 'public', 'uploads', 'products');

const ALLOWED_IMAGE_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/svg+xml',
]);
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

function parseCatalog(raw: string): LocalCatalogData {
  const parsed = JSON.parse(raw) as Partial<LocalCatalogData>;
  return {
    categories:
      Array.isArray(parsed.categories) && parsed.categories.length > 0
        ? parsed.categories
        : DEMO_CATEGORIES,
    products: Array.isArray(parsed.products) ? parsed.products : [],
  };
}

async function ensureCatalog(): Promise<LocalCatalogData> {
  for (const file of [CATALOG_FILE, TMP_CATALOG_FILE]) {
    try {
      const raw = await fs.readFile(file, 'utf8');
      return parseCatalog(raw);
    } catch {
      // Try next location or return empty catalog without writing on read
    }
  }

  return {
    categories: DEMO_CATEGORIES,
    products: [],
  };
}

async function writeCatalog(data: LocalCatalogData): Promise<void> {
  const payload = JSON.stringify(data, null, 2);
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(CATALOG_FILE, payload, 'utf8');
  } catch {
    await fs.mkdir(TMP_DATA_DIR, { recursive: true });
    await fs.writeFile(TMP_CATALOG_FILE, payload, 'utf8');
  }
}

function hydrateProduct(
  product: ProductWithRelations,
  categories: Category[]
): ProductWithRelations {
  const category =
    categories.find((c) => c.id === product.category_id) ?? product.category ?? null;
  return {
    ...product,
    category,
    images: [...(product.images ?? [])].sort((a, b) => a.sort_order - b.sort_order),
    variants: product.variants ?? [],
  };
}

export async function getLocalCategories(): Promise<Category[]> {
  const data = await ensureCatalog();
  return [...data.categories]
    .filter((c) => c.is_active)
    .sort((a, b) => a.sort_order - b.sort_order || a.name.localeCompare(b.name));
}

export async function getLocalProducts(opts?: {
  includeInactive?: boolean;
  search?: string;
  categorySlug?: string;
  minPrice?: number | null;
  maxPrice?: number | null;
  productType?: ProductType | null;
  sort?: string;
}): Promise<ProductWithRelations[]> {
  const data = await ensureCatalog();
  let items = data.products.map((p) => hydrateProduct(p, data.categories));

  if (!opts?.includeInactive) {
    items = items.filter((p) => p.is_active);
  }
  if (opts?.search) {
    const q = opts.search.toLowerCase();
    items = items.filter(
      (p) =>
        p.name.toLowerCase().includes(q) || p.slug.toLowerCase().includes(q)
    );
  }
  if (opts?.categorySlug) {
    items = items.filter((p) => p.category?.slug === opts.categorySlug);
  }
  if (opts?.minPrice != null && Number.isFinite(opts.minPrice)) {
    items = items.filter((p) => Number(p.base_price) >= opts.minPrice!);
  }
  if (opts?.maxPrice != null && Number.isFinite(opts.maxPrice)) {
    items = items.filter((p) => Number(p.base_price) <= opts.maxPrice!);
  }
  if (opts?.productType) {
    items = items.filter((p) => p.product_type === opts.productType);
  }

  if (opts?.sort === 'price_asc') {
    items.sort((a, b) => Number(a.base_price) - Number(b.base_price));
  } else if (opts?.sort === 'price_desc') {
    items.sort((a, b) => Number(b.base_price) - Number(a.base_price));
  } else {
    items.sort(
      (a, b) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
  }

  return items;
}

export async function getLocalProductById(
  id: string
): Promise<ProductWithRelations | null> {
  const data = await ensureCatalog();
  const found = data.products.find((p) => p.id === id);
  return found ? hydrateProduct(found, data.categories) : null;
}

export async function getLocalProductBySlug(
  slug: string
): Promise<ProductWithRelations | null> {
  const data = await ensureCatalog();
  const found = data.products.find((p) => p.slug === slug && p.is_active);
  return found ? hydrateProduct(found, data.categories) : null;
}

export async function createLocalProduct(input: {
  name: string;
  slug: string;
  category_id: string | null;
  description: string | null;
  base_price: number;
  product_type: ProductType;
  is_active: boolean;
}): Promise<{ id?: string; error?: string }> {
  const data = await ensureCatalog();
  if (data.products.some((p) => p.slug === input.slug)) {
    return { error: `A product with slug "${input.slug}" already exists.` };
  }

  const id = `prod-${randomUUID()}`;
  const category =
    data.categories.find((c) => c.id === input.category_id) ?? null;

  const created: ProductWithRelations = {
    id,
    category_id: input.category_id,
    name: input.name,
    slug: input.slug,
    description: input.description,
    base_price: input.base_price,
    product_type: input.product_type,
    is_active: input.is_active,
    created_at: new Date().toISOString(),
    category,
    images: [],
    variants: [],
  };

  data.products.unshift(created);
  await writeCatalog(data);
  return { id };
}

export async function updateLocalProduct(
  id: string,
  input: {
    name: string;
    slug: string;
    category_id: string | null;
    description: string | null;
    base_price: number;
    product_type: ProductType;
    is_active: boolean;
  }
): Promise<{ error?: string }> {
  const data = await ensureCatalog();
  const idx = data.products.findIndex((p) => p.id === id);
  if (idx === -1) return { error: 'Product not found.' };

  if (data.products.some((p) => p.slug === input.slug && p.id !== id)) {
    return { error: `Another product already uses slug "${input.slug}".` };
  }

  const existing = data.products[idx];
  const category =
    data.categories.find((c) => c.id === input.category_id) ?? null;

  data.products[idx] = {
    ...existing,
    name: input.name,
    slug: input.slug,
    category_id: input.category_id,
    description: input.description,
    base_price: input.base_price,
    product_type: input.product_type,
    is_active: input.is_active,
    category,
  };

  await writeCatalog(data);
  return {};
}

export async function toggleLocalProductActive(
  id: string,
  nextActive: boolean
): Promise<void> {
  const data = await ensureCatalog();
  const product = data.products.find((p) => p.id === id);
  if (!product) return;
  product.is_active = nextActive;
  await writeCatalog(data);
}

export async function deleteLocalProduct(id: string): Promise<void> {
  const data = await ensureCatalog();
  data.products = data.products.filter((p) => p.id !== id);
  await writeCatalog(data);
}

export async function saveLocalProductImages(
  productId: string,
  files: File[],
  startingSortOrder: number
): Promise<string | null> {
  const data = await ensureCatalog();
  const product = data.products.find((p) => p.id === productId);
  if (!product) return 'Product not found.';

  const productUploadDir = path.join(UPLOAD_DIR, productId);
  try {
    await fs.mkdir(productUploadDir, { recursive: true });
  } catch {
    return 'File uploads require Supabase Storage on read-only serverless hosting (set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY).';
  }

  let sortOrder = startingSortOrder;
  const images = [...(product.images ?? [])];

  for (const file of files) {
    if (!file || file.size === 0) continue;

    if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
      return `Unsupported image format (${file.name}). Use JPG, PNG, WebP, or SVG.`;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      return `Image ${file.name} exceeds 5MB limit.`;
    }

    const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg';
    const filename = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const fullPath = path.join(productUploadDir, filename);

    const buffer = Buffer.from(await file.arrayBuffer());
    await fs.writeFile(fullPath, buffer);

    const newImage: ProductImage = {
      id: `img-${randomUUID()}`,
      product_id: productId,
      url: `/uploads/products/${productId}/${filename}`,
      sort_order: sortOrder++,
    };
    images.push(newImage);
  }

  product.images = images;
  await writeCatalog(data);
  return null;
}

export async function addLocalProductImageUrl(
  productId: string,
  url: string,
  startingSortOrder: number
): Promise<string | null> {
  const data = await ensureCatalog();
  const product = data.products.find((p) => p.id === productId);
  if (!product) return 'Product not found.';

  const images = [...(product.images ?? [])];
  if (images.some((img) => img.url === url)) {
    return null;
  }

  images.push({
    id: `img-${randomUUID()}`,
    product_id: productId,
    url,
    sort_order: startingSortOrder,
  });

  product.images = images;
  await writeCatalog(data);
  return null;
}

export async function deleteLocalProductImage(
  productId: string,
  imageId: string
): Promise<void> {
  const data = await ensureCatalog();
  const product = data.products.find((p) => p.id === productId);
  if (!product) return;

  const target = (product.images ?? []).find((img) => img.id === imageId);
  product.images = (product.images ?? []).filter((img) => img.id !== imageId);
  await writeCatalog(data);

  if (target?.url.startsWith('/uploads/products/')) {
    const filePath = path.join(process.cwd(), 'public', target.url);
    await fs.unlink(filePath).catch(() => {});
  }
}

export async function addLocalVariant(
  productId: string,
  input: {
    sku: string | null;
    size: string | null;
    color: string | null;
    price_override: number | null;
    stock: number;
  }
): Promise<{ error?: string }> {
  const data = await ensureCatalog();
  const product = data.products.find((p) => p.id === productId);
  if (!product) return { error: 'Product not found.' };

  const variant: ProductVariant = {
    id: `var-${randomUUID()}`,
    product_id: productId,
    sku: input.sku,
    size: input.size,
    color: input.color,
    price_override: input.price_override,
    stock: input.stock,
  };

  product.variants = [...(product.variants ?? []), variant];
  await writeCatalog(data);
  return {};
}

export async function updateLocalVariant(
  productId: string,
  variantId: string,
  input: {
    sku: string | null;
    size: string | null;
    color: string | null;
    price_override: number | null;
    stock: number;
  }
): Promise<void> {
  const data = await ensureCatalog();
  const product = data.products.find((p) => p.id === productId);
  if (!product) return;

  product.variants = (product.variants ?? []).map((v) =>
    v.id === variantId
      ? {
          ...v,
          sku: input.sku,
          size: input.size,
          color: input.color,
          price_override: input.price_override,
          stock: input.stock,
        }
      : v
  );
  await writeCatalog(data);
}

export async function deleteLocalVariant(
  productId: string,
  variantId: string
): Promise<void> {
  const data = await ensureCatalog();
  const product = data.products.find((p) => p.id === productId);
  if (!product) return;

  product.variants = (product.variants ?? []).filter((v) => v.id !== variantId);
  await writeCatalog(data);
}
