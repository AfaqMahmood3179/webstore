'use server';

import { revalidatePath } from 'next/cache';
import { assertAdminAction } from '@/lib/auth/admin';
import { rfqStatusUpdateSchema } from '@/lib/validators/b2b';
import { logAdminActivity } from '@/lib/admin/audit';

export interface RfqAdminState {
  error?: string;
  success?: string;
}

export async function updateRfqAction(
  _prevState: RfqAdminState,
  formData: FormData
): Promise<RfqAdminState> {
  const auth = await assertAdminAction();
  if ('error' in auth) return { error: auth.error };

  const parsed = rfqStatusUpdateSchema.safeParse({
    rfqId: String(formData.get('rfqId') ?? ''),
    status: String(formData.get('status') ?? ''),
    internal_notes: String(formData.get('internal_notes') ?? ''),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? 'Invalid RFQ update.' };
  }

  const { error } = await auth.supabase
    .from('rfqs')
    .update({
      status: parsed.data.status,
      internal_notes: parsed.data.internal_notes || null,
    })
    .eq('id', parsed.data.rfqId);

  if (error) return { error: error.message };

  await logAdminActivity({
    supabase: auth.supabase,
    actorId: auth.user.id,
    action: 'rfq_updated',
    entityType: 'rfq',
    entityId: parsed.data.rfqId,
    metadata: { status: parsed.data.status },
  });

  revalidatePath('/atelier-console/rfqs');
  revalidatePath(`/atelier-console/rfqs/${parsed.data.rfqId}`);
  revalidatePath('/atelier-console');
  return { success: 'RFQ updated.' };
}
