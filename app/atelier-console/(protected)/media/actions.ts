'use server';

import { revalidatePath } from 'next/cache';
import { assertAdminAction } from '@/lib/auth/admin';
import { STORE_CONFIG } from '@/lib/config';
import { logAdminActivity } from '@/lib/admin/audit';
import { sanitizeFileName } from '@/lib/security/rate-limit';

export interface MediaActionState {
  error?: string;
  success?: string;
}

const ALLOWED_MEDIA_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/svg+xml',
]);
const MAX_MEDIA_BYTES = 5 * 1024 * 1024;

export async function uploadMediaAssetAction(
  _prevState: MediaActionState,
  formData: FormData
): Promise<MediaActionState> {
  const auth = await assertAdminAction();
  if ('error' in auth) return { error: auth.error };

  const folder =
    sanitizeFileName(String(formData.get('folder') ?? 'cms')) || 'cms';
  const files = formData
    .getAll('files')
    .filter((f): f is File => f instanceof File && f.size > 0);

  if (files.length === 0) {
    return { error: 'Please select at least one image file.' };
  }

  for (const file of files) {
    if (!ALLOWED_MEDIA_TYPES.has(file.type)) {
      return {
        error: `Unsupported file type (${file.name}). Use JPG, PNG, WebP, or SVG.`,
      };
    }
    if (file.size > MAX_MEDIA_BYTES) {
      return { error: `File ${file.name} exceeds 5MB limit.` };
    }

    const safe = sanitizeFileName(file.name);
    const path = `media/${folder}/${Date.now()}-${safe}`;
    const buf = Buffer.from(await file.arrayBuffer());

    const { error: upErr } = await auth.supabase.storage
      .from(STORE_CONFIG.productImagesBucket)
      .upload(path, buf, { contentType: file.type, upsert: false });

    if (upErr) return { error: upErr.message };

    const { data: pub } = auth.supabase.storage
      .from(STORE_CONFIG.productImagesBucket)
      .getPublicUrl(path);

    const { error: dbErr } = await auth.supabase.from('media_assets').insert({
      bucket: STORE_CONFIG.productImagesBucket,
      file_path: path,
      public_url: pub.publicUrl,
      file_name: file.name,
      mime_type: file.type,
      size_bytes: file.size,
      folder,
      uploaded_by: auth.user.id,
    });

    if (dbErr) return { error: dbErr.message };
  }

  await logAdminActivity({
    supabase: auth.supabase,
    actorId: auth.user.id,
    action: 'media_uploaded',
    entityType: 'media_asset',
    metadata: { count: files.length, folder },
  });

  revalidatePath('/atelier-console/media');
  return { success: `Uploaded ${files.length} asset(s).` };
}

export async function deleteMediaAssetAction(formData: FormData) {
  const auth = await assertAdminAction();
  if ('error' in auth) return;

  const id = String(formData.get('id') ?? '');
  if (!id) return;

  const { data: asset } = await auth.supabase
    .from('media_assets')
    .select('id, bucket, file_path')
    .eq('id', id)
    .single();

  if (!asset) return;

  await auth.supabase.storage.from(asset.bucket).remove([asset.file_path]);
  await auth.supabase.from('media_assets').delete().eq('id', asset.id);

  await logAdminActivity({
    supabase: auth.supabase,
    actorId: auth.user.id,
    action: 'media_deleted',
    entityType: 'media_asset',
    entityId: asset.id,
  });

  revalidatePath('/atelier-console/media');
}
