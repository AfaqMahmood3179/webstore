'use server';

import { revalidatePath } from 'next/cache';
import { createAdminClient } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/config';
import { inquiryCreateSchema } from '@/lib/validators/b2b';
import {
  checkRateLimit,
  getClientIp,
  isHoneypotTriggered,
  sanitizeFileName,
  validateB2BFiles,
} from '@/lib/security/rate-limit';
import { notifyNewInquiry } from '@/lib/email/mailer';
import type { AttachmentMeta } from '@/lib/supabase/types';

export interface PublicB2BActionState {
  error?: string;
  success?: string;
  referenceId?: string;
}

export async function submitInquiryAction(
  _prevState: PublicB2BActionState,
  formData: FormData
): Promise<PublicB2BActionState> {
  if (isHoneypotTriggered(formData.get('company_fax'))) {
    return { error: 'Submission rejected.' };
  }

  const ip = await getClientIp();
  const limit = checkRateLimit(`inquiry:${ip}`, 8, 10 * 60 * 1000);
  if (!limit.allowed) {
    return {
      error: `Too many requests. Please wait ${limit.retryAfterSeconds} seconds and try again.`,
    };
  }

  if (!isSupabaseConfigured() || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return {
      error:
        'Database is not configured yet. Configure Supabase environment variables to submit inquiries.',
    };
  }

  const raw = {
    name: String(formData.get('name') ?? ''),
    company: String(formData.get('company') ?? ''),
    business_email: String(formData.get('business_email') ?? ''),
    phone: String(formData.get('phone') ?? ''),
    country: String(formData.get('country') ?? ''),
    website: String(formData.get('website') ?? ''),
    product_id: String(formData.get('product_id') ?? '').trim() || null,
    product_name: String(formData.get('product_name') ?? ''),
    inquiry_type: String(formData.get('inquiry_type') ?? ''),
    estimated_quantity: formData.get('estimated_quantity'),
    material_requirements: String(formData.get('material_requirements') ?? ''),
    customization_requirements: String(
      formData.get('customization_requirements') ?? ''
    ),
    target_market: String(formData.get('target_market') ?? ''),
    additional_message: String(formData.get('additional_message') ?? ''),
  };

  const parsed = inquiryCreateSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? 'Please check your inquiry fields.',
    };
  }

  const files = formData
    .getAll('attachments')
    .filter((f): f is File => f instanceof File && f.size > 0);
  const fileError = validateB2BFiles(files);
  if (fileError) {
    return { error: fileError };
  }

  const admin = createAdminClient();
  const normalizedEmail = parsed.data.business_email.toLowerCase();

  // Link or create Buyer CRM record
  let buyerId: string | null = null;
  const { data: existingBuyer } = await admin
    .from('buyers')
    .select('id')
    .eq('email', normalizedEmail)
    .maybeSingle();

  if (existingBuyer) {
    buyerId = existingBuyer.id;
  } else {
    const { data: newBuyer } = await admin
      .from('buyers')
      .insert({
        contact_name: parsed.data.name,
        company_name: parsed.data.company,
        email: normalizedEmail,
        phone: parsed.data.phone,
        country: parsed.data.country,
        website: parsed.data.website || null,
        status: 'lead',
      })
      .select('id')
      .single();
    buyerId = newBuyer?.id ?? null;
  }

  // Upload optional reference attachments into private b2b-attachments bucket
  const uploadedMeta: AttachmentMeta[] = [];
  const uploadFolder = `inquiries/${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

  for (const file of files) {
    const safe = sanitizeFileName(file.name);
    const path = `${uploadFolder}/${safe}`;
    const buf = Buffer.from(await file.arrayBuffer());
    const { error: upErr } = await admin.storage
      .from('b2b-attachments')
      .upload(path, buf, { contentType: file.type, upsert: false });

    if (upErr) {
      return { error: `Attachment upload failed: ${upErr.message}` };
    }

    uploadedMeta.push({
      path,
      name: file.name,
      mime_type: file.type,
      size_bytes: file.size,
    });
  }

  let resolvedProductName = parsed.data.product_name || null;
  if (parsed.data.product_id && !resolvedProductName) {
    const { data: prod } = await admin
      .from('products')
      .select('name')
      .eq('id', parsed.data.product_id)
      .maybeSingle();
    resolvedProductName = prod?.name ?? null;
  }

  const { data: inquiry, error: insertError } = await admin
    .from('inquiries')
    .insert({
      buyer_id: buyerId,
      name: parsed.data.name,
      company: parsed.data.company,
      business_email: normalizedEmail,
      phone: parsed.data.phone,
      country: parsed.data.country,
      website: parsed.data.website || null,
      product_id: parsed.data.product_id ?? null,
      product_name: resolvedProductName,
      inquiry_type: parsed.data.inquiry_type,
      estimated_quantity: parsed.data.estimated_quantity ?? null,
      material_requirements: parsed.data.material_requirements || null,
      customization_requirements: parsed.data.customization_requirements || null,
      target_market: parsed.data.target_market || null,
      additional_message: parsed.data.additional_message || null,
      attachments: uploadedMeta,
      status: 'New',
    })
    .select('id')
    .single();

  if (insertError || !inquiry) {
    return {
      error: insertError?.message ?? 'Unable to save inquiry. Please try again.',
    };
  }

  await admin.from('inquiry_history').insert({
    inquiry_id: inquiry.id,
    action: 'Inquiry submitted',
    to_value: 'New',
  });

  // Save first, then attempt email notifications gracefully
  await notifyNewInquiry({
    id: inquiry.id,
    name: parsed.data.name,
    company: parsed.data.company,
    business_email: normalizedEmail,
    country: parsed.data.country,
    inquiry_type: parsed.data.inquiry_type,
    product_name: resolvedProductName,
    estimated_quantity: parsed.data.estimated_quantity,
  });

  revalidatePath('/admin/inquiries');
  revalidatePath('/admin/buyers');
  revalidatePath('/admin');

  return {
    success:
      'Thank you! Your B2B inquiry has been submitted. Our trade team will review your requirements and contact you shortly.',
    referenceId: inquiry.id.slice(0, 8).toUpperCase(),
  };
}
