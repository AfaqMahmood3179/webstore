'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { STORE_CONFIG, isSupabaseConfigured } from '@/lib/config';

const ALLOWED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_BYTES = 5 * 1024 * 1024;

export interface SavedTryonPhotoView {
  id: string;
  file_path: string;
  signedUrl: string;
  created_at: string;
}

export interface TryonActionResult {
  error?: string;
  photo?: SavedTryonPhotoView;
}

export async function uploadTryonPhotoAction(
  formData: FormData
): Promise<TryonActionResult> {
  if (!isSupabaseConfigured()) {
    return { error: 'Supabase is not configured.' };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: 'Please sign in to save try-on photos to your account.' };
  }

  const file = formData.get('photo');
  if (!(file instanceof File) || file.size === 0) {
    return { error: 'Please select a photo to upload.' };
  }

  if (!ALLOWED_TYPES.has(file.type)) {
    return { error: 'Please upload a JPG, PNG, or WebP photo.' };
  }

  if (file.size > MAX_BYTES) {
    return { error: 'Photo must be 5MB or smaller.' };
  }

  const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg';
  const filePath = `${user.id}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

  const buffer = Buffer.from(await file.arrayBuffer());
  const { error: uploadError } = await supabase.storage
    .from(STORE_CONFIG.userUploadsBucket)
    .upload(filePath, buffer, {
      contentType: file.type,
      upsert: false,
    });

  if (uploadError) {
    return { error: `Upload failed: ${uploadError.message}` };
  }

  const { data: row, error: dbError } = await supabase
    .from('tryon_photos')
    .insert({ user_id: user.id, file_path: filePath })
    .select('id, file_path, created_at')
    .single();

  if (dbError || !row) {
    return { error: dbError?.message ?? 'Could not save photo record.' };
  }

  const { data: signedData } = await supabase.storage
    .from(STORE_CONFIG.userUploadsBucket)
    .createSignedUrl(filePath, 3600);

  revalidatePath('/try-on');

  return {
    photo: {
      id: row.id,
      file_path: row.file_path,
      signedUrl: signedData?.signedUrl ?? '',
      created_at: row.created_at,
    },
  };
}

export async function deleteTryonPhotoAction(
  photoId: string
): Promise<{ error?: string }> {
  if (!isSupabaseConfigured()) {
    return { error: 'Supabase is not configured.' };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: 'Authentication required.' };
  }

  const { data: photo } = await supabase
    .from('tryon_photos')
    .select('id, file_path')
    .eq('id', photoId)
    .eq('user_id', user.id)
    .single();

  if (!photo) {
    return { error: 'Photo not found.' };
  }

  await supabase.storage
    .from(STORE_CONFIG.userUploadsBucket)
    .remove([photo.file_path]);

  const { error } = await supabase
    .from('tryon_photos')
    .delete()
    .eq('id', photo.id)
    .eq('user_id', user.id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath('/try-on');
  return {};
}
