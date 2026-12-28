'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { assertAdminAction } from '@/lib/auth/admin';
import { buyerSchema } from '@/lib/validators/b2b';
import { logAdminActivity } from '@/lib/admin/audit';

export interface BuyerAdminState {
  error?: string;
  success?: string;
}

export async function createBuyerAction(
  _prevState: BuyerAdminState,
  formData: FormData
): Promise<BuyerAdminState> {
  const auth = await assertAdminAction();
  if ('error' in auth) return { error: auth.error };

  const parsed = buyerSchema.safeParse({
    contact_name: String(formData.get('contact_name') ?? ''),
    company_name: String(formData.get('company_name') ?? ''),
    email: String(formData.get('email') ?? ''),
    phone: String(formData.get('phone') ?? ''),
    country: String(formData.get('country') ?? ''),
    website: String(formData.get('website') ?? ''),
    status: String(formData.get('status') ?? 'lead'),
    internal_notes: String(formData.get('internal_notes') ?? ''),
    profile_id: String(formData.get('profile_id') ?? '').trim() || null,
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? 'Invalid buyer details.' };
  }

  const { data: buyer, error } = await auth.supabase
    .from('buyers')
    .insert({
      ...parsed.data,
      email: parsed.data.email.toLowerCase(),
      phone: parsed.data.phone || null,
      country: parsed.data.country || null,
      website: parsed.data.website || null,
      internal_notes: parsed.data.internal_notes || null,
      profile_id: parsed.data.profile_id ?? null,
    })
    .select('id')
    .single();

  if (error || !buyer) {
    return { error: error?.message ?? 'Failed to create buyer.' };
  }

  await logAdminActivity({
    supabase: auth.supabase,
    actorId: auth.user.id,
    action: 'buyer_created',
    entityType: 'buyer',
    entityId: buyer.id,
    metadata: { company: parsed.data.company_name },
  });

  revalidatePath('/atelier-console/buyers');
  redirect(`/atelier-console/buyers/${buyer.id}`);
}

export async function updateBuyerAction(
  _prevState: BuyerAdminState,
  formData: FormData
): Promise<BuyerAdminState> {
  const auth = await assertAdminAction();
  if ('error' in auth) return { error: auth.error };

  const buyerId = String(formData.get('buyerId') ?? '');
  if (!buyerId) return { error: 'Missing buyer ID.' };

  const parsed = buyerSchema.safeParse({
    contact_name: String(formData.get('contact_name') ?? ''),
    company_name: String(formData.get('company_name') ?? ''),
    email: String(formData.get('email') ?? ''),
    phone: String(formData.get('phone') ?? ''),
    country: String(formData.get('country') ?? ''),
    website: String(formData.get('website') ?? ''),
    status: String(formData.get('status') ?? 'lead'),
    internal_notes: String(formData.get('internal_notes') ?? ''),
    profile_id: String(formData.get('profile_id') ?? '').trim() || null,
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? 'Invalid buyer details.' };
  }

  const { error } = await auth.supabase
    .from('buyers')
    .update({
      ...parsed.data,
      email: parsed.data.email.toLowerCase(),
      phone: parsed.data.phone || null,
      country: parsed.data.country || null,
      website: parsed.data.website || null,
      internal_notes: parsed.data.internal_notes || null,
      profile_id: parsed.data.profile_id ?? null,
    })
    .eq('id', buyerId);

  if (error) return { error: error.message };

  await logAdminActivity({
    supabase: auth.supabase,
    actorId: auth.user.id,
    action: 'buyer_updated',
    entityType: 'buyer',
    entityId: buyerId,
    metadata: { status: parsed.data.status },
  });

  revalidatePath('/atelier-console/buyers');
  revalidatePath(`/atelier-console/buyers/${buyerId}`);
  return { success: 'Buyer profile updated.' };
}
