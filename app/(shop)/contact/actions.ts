'use server';

import { revalidatePath } from 'next/cache';
import { createAdminClient } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/config';
import { contactMessageSchema } from '@/lib/validators/b2b';
import {
  checkRateLimit,
  getClientIp,
  isHoneypotTriggered,
} from '@/lib/security/rate-limit';
import { notifyNewContactMessage } from '@/lib/email/mailer';
import type { PublicB2BActionState } from '@/app/(shop)/inquiry/actions';

export async function submitContactMessageAction(
  _prevState: PublicB2BActionState,
  formData: FormData
): Promise<PublicB2BActionState> {
  if (isHoneypotTriggered(formData.get('company_fax'))) {
    return { error: 'Submission rejected.' };
  }

  const ip = await getClientIp();
  const limit = checkRateLimit(`contact:${ip}`, 10, 10 * 60 * 1000);
  if (!limit.allowed) {
    return {
      error: `Too many requests. Please wait ${limit.retryAfterSeconds} seconds.`,
    };
  }

  if (!isSupabaseConfigured() || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return {
      error: 'Database is not configured yet. Please configure .env.local.',
    };
  }

  const parsed = contactMessageSchema.safeParse({
    name: String(formData.get('name') ?? ''),
    email: String(formData.get('email') ?? ''),
    phone: String(formData.get('phone') ?? ''),
    subject: String(formData.get('subject') ?? ''),
    message: String(formData.get('message') ?? ''),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? 'Invalid message.' };
  }

  const admin = createAdminClient();
  const { data: msg, error } = await admin
    .from('contact_messages')
    .insert({
      name: parsed.data.name,
      email: parsed.data.email.toLowerCase(),
      phone: parsed.data.phone || null,
      subject: parsed.data.subject,
      message: parsed.data.message,
      status: 'new',
    })
    .select('id')
    .single();

  if (error || !msg) {
    return { error: error?.message ?? 'Could not send message.' };
  }

  await notifyNewContactMessage({
    id: msg.id,
    name: parsed.data.name,
    email: parsed.data.email.toLowerCase(),
    subject: parsed.data.subject,
    message: parsed.data.message,
  });

  revalidatePath('/admin/messages');
  revalidatePath('/admin');

  return {
    success: 'Message sent! Our team will reply to your email shortly.',
    referenceId: msg.id.slice(0, 8).toUpperCase(),
  };
}
