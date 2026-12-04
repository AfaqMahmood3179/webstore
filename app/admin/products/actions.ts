'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { assertAdminAction } from '@/lib/auth/admin';
import { createClient } from '@/lib/supabase/server';
import { STORE_CONFIG } from '@/lib/config';
import { productSchema, toSlug, variantSchema } from '@/lib/validators/catalog';

export interface ProductActionState {
  error?: string;
  success?: string;
}

const ALLOWED_IMAGE_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/svg+xml',
]);
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

type ServerSupabaseClient = Awaited<ReturnType<typeof createClient>>;

async function uploadProductImages(
  supabase: ServerSupabaseClient,
  productId: string,
  files: File[],
  startingSortOrder: number
): Promise<string | null> {
  let sortOrder = startingSortOrder;

  for (const file of files) {
    if (!file || file.size === 0) continue;

    if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
      return `Unsupported image format (${file.name}). Use JPG, PNG, WebP, or SVG.`;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      return `Image ${file.name} exceeds 5MB limit.`;
    }

    const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg';
    const path = `${productId}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

    const arrayBuffer = await file.arrayBuffer();
    const { error: uploadError } = await supabase.storage
      .from(STORE_CONFIG.productImagesBucket)
      .upload(path, Buffer.from(arrayBuffer), {
        contentType: file.type,
        upsert: false,
      });

    if (uploadError) {
      return `Image upload failed: ${uploadError.message}`;
    }

    const { data: publicUrlData } = supabase.storage
      .from(STORE_CONFIG.productImagesBucket)
      .getPublicUrl(path);

    const { error: insertError } = await supabase.from('product_images').insert({
      product_id: productId,
      url: publicUrlData.publicUrl,
      sort_order: sortOrder++,
    });

    if (insertError) {
      return insertError.message;
    }
  }

  return null;
}

export async function createProductAction(
  _prevState: ProductActionState,
  formData: FormData
): Promise<ProductActionState> {
  const auth = await assertAdminAction();
  if ('error' in auth) return { error: auth.error };

  const name = String(formData.get('name') ?? '');
  const rawSlug = String(formData.get('slug') ?? '');
  const slug = rawSlug.trim() ? toSlug(rawSlug) : toSlug(name);

  const parsed = productSchema.safeParse({
    name,
    slug,
    category_id: String(formData.get('category_id') ?? ''),
    description: String(formData.get('description') ?? ''),
    base_price: formData.get('base_price'),
    product_type: String(formData.get('product_type') ?? 'standard'),
    is_active: formData.get('is_active') === 'on',
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? 'Invalid product details.' };
  }

  const { data: product, error } = await auth.supabase
    .from('products')
    .insert({
      name: parsed.data.name,
      slug: parsed.data.slug,
      category_id: parsed.data.category_id,
      description: parsed.data.description || null,
      base_price: parsed.data.base_price,
      product_type: parsed.data.product_type,
      is_active: parsed.data.is_active,
    })
    .select('id')
    .single();

  if (error || !product) {
    return { error: error?.message ?? 'Failed to create product.' };
  }

  const imageFiles = formData.getAll('images').filter((f): f is File => f instanceof File);
  if (imageFiles.length > 0) {
    const imgErr = await uploadProductImages(auth.supabase, product.id, imageFiles, 0);
    if (imgErr) {
      return { error: `Product created, but image upload failed: ${imgErr}` };
    }
  }

  revalidatePath('/admin/products');
  revalidatePath('/');
  revalidatePath('/shop');
  redirect(`/admin/products/${product.id}`);
}

export async function updateProductAction(
  _prevState: ProductActionState,
  formData: FormData
): Promise<ProductActionState> {
  const auth = await assertAdminAction();
  if ('error' in auth) return { error: auth.error };

  const id = String(formData.get('id') ?? '');
  const name = String(formData.get('name') ?? '');
  const rawSlug = String(formData.get('slug') ?? '');
  const slug = rawSlug.trim() ? toSlug(rawSlug) : toSlug(name);

  const parsed = productSchema.safeParse({
    name,
    slug,
    category_id: String(formData.get('category_id') ?? ''),
    description: String(formData.get('description') ?? ''),
    base_price: formData.get('base_price'),
    product_type: String(formData.get('product_type') ?? 'standard'),
    is_active: formData.get('is_active') === 'on',
  });

  if (!id) {
    return { error: 'Missing product ID.' };
  }
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? 'Invalid product details.' };
  }

  const { error } = await auth.supabase
    .from('products')
    .update({
      name: parsed.data.name,
      slug: parsed.data.slug,
      category_id: parsed.data.category_id,
      description: parsed.data.description || null,
      base_price: parsed.data.base_price,
      product_type: parsed.data.product_type,
      is_active: parsed.data.is_active,
    })
    .eq('id', id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath('/admin/products');
  revalidatePath(`/admin/products/${id}`);
  revalidatePath('/');
  revalidatePath('/shop');
  revalidatePath(`/product/${parsed.data.slug}`);

  return { success: 'Product updated.' };
}

export async function toggleProductActiveAction(formData: FormData) {
  const auth = await assertAdminAction();
  if ('error' in auth) return;

  const id = String(formData.get('id') ?? '');
  const nextActive = formData.get('nextActive') === 'true';
  if (!id) return;

  await auth.supabase
    .from('products')
    .update({ is_active: nextActive })
    .eq('id', id);

  revalidatePath('/admin/products');
  revalidatePath('/');
  revalidatePath('/shop');
}

export async function deleteProductAction(formData: FormData) {
  const auth = await assertAdminAction();
  if ('error' in auth) return;

  const id = String(formData.get('id') ?? '');
  if (!id) return;

  await auth.supabase.from('products').delete().eq('id', id);

  revalidatePath('/admin/products');
  revalidatePath('/');
  revalidatePath('/shop');
}

export async function uploadImagesAction(
  _prevState: ProductActionState,
  formData: FormData
): Promise<ProductActionState> {
  const auth = await assertAdminAction();
  if ('error' in auth) return { error: auth.error };

  const productId = String(formData.get('productId') ?? '');
  const currentCount = Number(formData.get('currentCount') ?? 0);
  const files = formData.getAll('images').filter((f): f is File => f instanceof File && f.size > 0);

  if (!productId || files.length === 0) {
    return { error: 'Please choose at least one image file.' };
  }

  const err = await uploadProductImages(
    auth.supabase,
    productId,
    files,
    Number.isFinite(currentCount) ? currentCount : 0
  );

  if (err) {
    return { error: err };
  }

  revalidatePath(`/admin/products/${productId}`);
  revalidatePath('/');
  revalidatePath('/shop');
  return { success: `Uploaded ${files.length} image(s).` };
}

export async function deleteProductImageAction(formData: FormData) {
  const auth = await assertAdminAction();
  if ('error' in auth) return;

  const imageId = String(formData.get('imageId') ?? '');
  const productId = String(formData.get('productId') ?? '');
  if (!imageId || !productId) return;

  await auth.supabase.from('product_images').delete().eq('id', imageId);

  revalidatePath(`/admin/products/${productId}`);
  revalidatePath('/');
  revalidatePath('/shop');
}

export async function addVariantAction(
  _prevState: ProductActionState,
  formData: FormData
): Promise<ProductActionState> {
  const auth = await assertAdminAction();
  if ('error' in auth) return { error: auth.error };

  const productId = String(formData.get('productId') ?? '');
  const parsed = variantSchema.safeParse({
    sku: String(formData.get('sku') ?? ''),
    size: String(formData.get('size') ?? ''),
    color: String(formData.get('color') ?? ''),
    price_override: formData.get('price_override'),
    stock: formData.get('stock') ?? 0,
  });

  if (!productId) {
    return { error: 'Missing product ID.' };
  }
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? 'Invalid variant details.' };
  }

  const { error } = await auth.supabase.from('product_variants').insert({
    product_id: productId,
    sku: parsed.data.sku || null,
    size: parsed.data.size || null,
    color: parsed.data.color || null,
    price_override: parsed.data.price_override,
    stock: parsed.data.stock,
  });

  if (error) {
    return { error: error.message };
  }

  revalidatePath(`/admin/products/${productId}`);
  return { success: 'Variant added.' };
}

export async function updateVariantAction(formData: FormData) {
  const auth = await assertAdminAction();
  if ('error' in auth) return;

  const variantId = String(formData.get('variantId') ?? '');
  const productId = String(formData.get('productId') ?? '');

  const parsed = variantSchema.safeParse({
    sku: String(formData.get('sku') ?? ''),
    size: String(formData.get('size') ?? ''),
    color: String(formData.get('color') ?? ''),
    price_override: formData.get('price_override'),
    stock: formData.get('stock') ?? 0,
  });

  if (!variantId || !productId || !parsed.success) return;

  await auth.supabase
    .from('product_variants')
    .update({
      sku: parsed.data.sku || null,
      size: parsed.data.size || null,
      color: parsed.data.color || null,
      price_override: parsed.data.price_override,
      stock: parsed.data.stock,
    })
    .eq('id', variantId);

  revalidatePath(`/admin/products/${productId}`);
}

export async function deleteVariantAction(formData: FormData) {
  const auth = await assertAdminAction();
  if ('error' in auth) return;

  const variantId = String(formData.get('variantId') ?? '');
  const productId = String(formData.get('productId') ?? '');
  if (!variantId || !productId) return;

  await auth.supabase.from('product_variants').delete().eq('id', variantId);

  revalidatePath(`/admin/products/${productId}`);
}
