'use server';

import { revalidatePath } from 'next/cache';
import { assertAdminAction } from '@/lib/auth/admin';
import { categorySchema, toSlug } from '@/lib/validators/catalog';

export interface AdminActionState {
  error?: string;
  success?: string;
}

export async function createCategoryAction(
  _prevState: AdminActionState,
  formData: FormData
): Promise<AdminActionState> {
  const auth = await assertAdminAction();
  if ('error' in auth) return { error: auth.error };

  const name = String(formData.get('name') ?? '');
  const rawSlug = String(formData.get('slug') ?? '');
  const slug = rawSlug.trim() ? toSlug(rawSlug) : toSlug(name);

  const parsed = categorySchema.safeParse({
    name,
    slug,
    sort_order: formData.get('sort_order') ?? 0,
    is_active: formData.get('is_active') === 'on',
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? 'Invalid category data.' };
  }

  const { error } = await auth.supabase.from('categories').insert({
    name: parsed.data.name,
    slug: parsed.data.slug,
    sort_order: parsed.data.sort_order,
    is_active: parsed.data.is_active,
  });

  if (error) {
    return { error: error.message };
  }

  revalidatePath('/atelier-console/categories');
  revalidatePath('/');
  revalidatePath('/shop');
  return { success: 'Category created.' };
}

export async function updateCategoryAction(formData: FormData) {
  const auth = await assertAdminAction();
  if ('error' in auth) return;

  const id = String(formData.get('id') ?? '');
  const name = String(formData.get('name') ?? '');
  const slug = toSlug(String(formData.get('slug') ?? name));

  const parsed = categorySchema.safeParse({
    name,
    slug,
    sort_order: formData.get('sort_order') ?? 0,
    is_active: formData.get('is_active') === 'true' || formData.get('is_active') === 'on',
  });

  if (!id || !parsed.success) return;

  await auth.supabase
    .from('categories')
    .update({
      name: parsed.data.name,
      slug: parsed.data.slug,
      sort_order: parsed.data.sort_order,
      is_active: parsed.data.is_active,
    })
    .eq('id', id);

  revalidatePath('/atelier-console/categories');
  revalidatePath('/');
  revalidatePath('/shop');
}

export async function toggleCategoryActiveAction(formData: FormData) {
  const auth = await assertAdminAction();
  if ('error' in auth) return;

  const id = String(formData.get('id') ?? '');
  const nextActive = formData.get('nextActive') === 'true';
  if (!id) return;

  await auth.supabase
    .from('categories')
    .update({ is_active: nextActive })
    .eq('id', id);

  revalidatePath('/atelier-console/categories');
  revalidatePath('/');
  revalidatePath('/shop');
}

export async function deleteCategoryAction(formData: FormData) {
  const auth = await assertAdminAction();
  if ('error' in auth) return;

  const id = String(formData.get('id') ?? '');
  if (!id) return;

  await auth.supabase.from('categories').delete().eq('id', id);

  revalidatePath('/atelier-console/categories');
  revalidatePath('/');
  revalidatePath('/shop');
}
