'use server';

import { revalidatePath } from 'next/cache';
import { assertAdminAction } from '@/lib/auth/admin';
import { CONTACT_STATUSES } from '@/lib/validators/b2b';
import { logAdminActivity } from '@/lib/admin/audit';
import { z } from 'zod';

const updateContactSchema = z.object({
  id: z.string().uuid(),
  status: z.enum(CONTACT_STATUSES),
  internal_notes: z.string().trim().max(2000).optional().or(z.literal('')),
});

export async function updateContactMessageAction(formData: FormData) {
  const auth = await assertAdminAction();
  if ('error' in auth) return;

  const parsed = updateContactSchema.safeParse({
    id: String(formData.get('id') ?? ''),
    status: String(formData.get('status') ?? 'read'),
    internal_notes: String(formData.get('internal_notes') ?? ''),
  });
  if (!parsed.success) return;

  await auth.supabase
    .from('contact_messages')
    .update({
      status: parsed.data.status,
      internal_notes: parsed.data.internal_notes || null,
    })
    .eq('id', parsed.data.id);

  await logAdminActivity({
    supabase: auth.supabase,
    actorId: auth.user.id,
    action: 'contact_message_updated',
    entityType: 'contact_message',
    entityId: parsed.data.id,
    metadata: { status: parsed.data.status },
  });

  revalidatePath('/atelier-console/messages');
  revalidatePath('/atelier-console');
}
