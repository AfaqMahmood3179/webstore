'use server';

import { revalidatePath } from 'next/cache';
import { assertAdminAction } from '@/lib/auth/admin';
import { cmsContentUpdateSchema } from '@/lib/validators/cms';
import { logAdminActivity } from '@/lib/admin/audit';
import { z } from 'zod';

export interface CmsActionState {
  error?: string;
  success?: string;
}

export async function updateCmsSectionAction(
  _prevState: CmsActionState,
  formData: FormData
): Promise<CmsActionState> {
  const auth = await assertAdminAction();
  if ('error' in auth) return { error: auth.error };

  const parsed = cmsContentUpdateSchema.safeParse({
    key: String(formData.get('key') ?? ''),
    title: String(formData.get('title') ?? ''),
    subtitle: String(formData.get('subtitle') ?? ''),
    body: String(formData.get('body') ?? ''),
    dataJson: String(formData.get('dataJson') ?? '{}'),
    is_published: formData.get('is_published') === 'on',
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? 'Invalid CMS content.' };
  }

  let parsedJson: Record<string, unknown> = {};
  try {
    parsedJson = JSON.parse(parsed.data.dataJson || '{}');
  } catch {
    return { error: 'Structured JSON data is invalid JSON.' };
  }

  const { error } = await auth.supabase
    .from('website_content')
    .update({
      title: parsed.data.title || null,
      subtitle: parsed.data.subtitle || null,
      body: parsed.data.body || null,
      data: parsedJson,
      is_published: parsed.data.is_published,
      updated_by: auth.user.id,
    })
    .eq('key', parsed.data.key);

  if (error) return { error: error.message };

  await logAdminActivity({
    supabase: auth.supabase,
    actorId: auth.user.id,
    action: 'cms_section_updated',
    entityType: 'website_content',
    entityId: parsed.data.key,
  });

  revalidatePath('/', 'layout');
  revalidatePath('/');
  revalidatePath('/about');
  revalidatePath('/services');
  revalidatePath('/contact');
  revalidatePath('/atelier-console/cms');

  return { success: `Saved "${parsed.data.key}" section.` };
}

const productDescSchema = z.object({
  productId: z.string().uuid(),
  description: z.string().trim().max(4000),
});

export async function updateProductDescriptionAction(
  _prevState: CmsActionState,
  formData: FormData
): Promise<CmsActionState> {
  const auth = await assertAdminAction();
  if ('error' in auth) return { error: auth.error };

  const parsed = productDescSchema.safeParse({
    productId: String(formData.get('productId') ?? ''),
    description: String(formData.get('description') ?? ''),
  });
  if (!parsed.success) {
    return { error: 'Invalid product description.' };
  }

  const { error } = await auth.supabase
    .from('products')
    .update({ description: parsed.data.description || null })
    .eq('id', parsed.data.productId);

  if (error) return { error: error.message };

  await logAdminActivity({
    supabase: auth.supabase,
    actorId: auth.user.id,
    action: 'cms_product_description_updated',
    entityType: 'product',
    entityId: parsed.data.productId,
  });

  revalidatePath('/atelier-console/cms');
  revalidatePath('/shop');
  return { success: 'Product description updated.' };
}
