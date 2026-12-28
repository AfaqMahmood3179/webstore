'use server';

import { revalidatePath } from 'next/cache';
import { assertAdminAction } from '@/lib/auth/admin';
import {
  inquiryAssignSchema,
  inquiryNoteSchema,
  inquiryStatusUpdateSchema,
} from '@/lib/validators/b2b';
import { logAdminActivity } from '@/lib/admin/audit';

export interface InquiryAdminState {
  error?: string;
  success?: string;
}

export async function updateInquiryStatusAction(
  _prevState: InquiryAdminState,
  formData: FormData
): Promise<InquiryAdminState> {
  const auth = await assertAdminAction();
  if ('error' in auth) return { error: auth.error };

  const parsed = inquiryStatusUpdateSchema.safeParse({
    inquiryId: String(formData.get('inquiryId') ?? ''),
    status: String(formData.get('status') ?? ''),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? 'Invalid status.' };
  }

  const { data: current } = await auth.supabase
    .from('inquiries')
    .select('status')
    .eq('id', parsed.data.inquiryId)
    .single();

  const { error } = await auth.supabase
    .from('inquiries')
    .update({ status: parsed.data.status })
    .eq('id', parsed.data.inquiryId);

  if (error) return { error: error.message };

  await auth.supabase.from('inquiry_history').insert({
    inquiry_id: parsed.data.inquiryId,
    actor_id: auth.user.id,
    action: 'Status updated',
    from_value: current?.status ?? null,
    to_value: parsed.data.status,
  });

  await logAdminActivity({
    supabase: auth.supabase,
    actorId: auth.user.id,
    action: 'inquiry_status_updated',
    entityType: 'inquiry',
    entityId: parsed.data.inquiryId,
    metadata: { from: current?.status, to: parsed.data.status },
  });

  revalidatePath('/atelier-console/inquiries');
  revalidatePath(`/atelier-console/inquiries/${parsed.data.inquiryId}`);
  revalidatePath('/atelier-console');
  return { success: `Status updated to ${parsed.data.status}.` };
}

export async function assignInquiryAction(
  _prevState: InquiryAdminState,
  formData: FormData
): Promise<InquiryAdminState> {
  const auth = await assertAdminAction();
  if ('error' in auth) return { error: auth.error };

  const rawAssignee = String(formData.get('assignedTo') ?? '').trim();
  const parsed = inquiryAssignSchema.safeParse({
    inquiryId: String(formData.get('inquiryId') ?? ''),
    assignedTo: rawAssignee || null,
  });
  if (!parsed.success) {
    return { error: 'Invalid assignee.' };
  }

  const { error } = await auth.supabase
    .from('inquiries')
    .update({ assigned_to: parsed.data.assignedTo })
    .eq('id', parsed.data.inquiryId);

  if (error) return { error: error.message };

  await auth.supabase.from('inquiry_history').insert({
    inquiry_id: parsed.data.inquiryId,
    actor_id: auth.user.id,
    action: 'Assignee updated',
    to_value: parsed.data.assignedTo || 'Unassigned',
  });

  await logAdminActivity({
    supabase: auth.supabase,
    actorId: auth.user.id,
    action: 'inquiry_assigned',
    entityType: 'inquiry',
    entityId: parsed.data.inquiryId,
    metadata: { assigned_to: parsed.data.assignedTo },
  });

  revalidatePath('/atelier-console/inquiries');
  revalidatePath(`/atelier-console/inquiries/${parsed.data.inquiryId}`);
  return { success: 'Assignment saved.' };
}

export async function addInquiryNoteAction(
  _prevState: InquiryAdminState,
  formData: FormData
): Promise<InquiryAdminState> {
  const auth = await assertAdminAction();
  if ('error' in auth) return { error: auth.error };

  const parsed = inquiryNoteSchema.safeParse({
    inquiryId: String(formData.get('inquiryId') ?? ''),
    note: String(formData.get('note') ?? ''),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? 'Invalid note.' };
  }

  const { error } = await auth.supabase.from('inquiry_notes').insert({
    inquiry_id: parsed.data.inquiryId,
    author_id: auth.user.id,
    note: parsed.data.note,
  });
  if (error) return { error: error.message };

  await auth.supabase.from('inquiry_history').insert({
    inquiry_id: parsed.data.inquiryId,
    actor_id: auth.user.id,
    action: 'Internal note added',
    to_value: parsed.data.note.slice(0, 120),
  });

  await logAdminActivity({
    supabase: auth.supabase,
    actorId: auth.user.id,
    action: 'inquiry_note_added',
    entityType: 'inquiry',
    entityId: parsed.data.inquiryId,
  });

  revalidatePath(`/atelier-console/inquiries/${parsed.data.inquiryId}`);
  return { success: 'Note added.' };
}
