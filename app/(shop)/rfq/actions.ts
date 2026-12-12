'use server';

import { revalidatePath } from 'next/cache';
import { createAdminClient, createClient } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/config';
import { rfqCreateSchema } from '@/lib/validators/b2b';
import {
  checkRateLimit,
  getClientIp,
  isHoneypotTriggered,
  sanitizeFileName,
  validateB2BFiles,
} from '@/lib/security/rate-limit';
import { notifyNewRfq } from '@/lib/email/mailer';
import type { AttachmentMeta } from '@/lib/supabase/types';
import type { PublicB2BActionState } from '@/app/(shop)/inquiry/actions';

export async function submitRfqAction(
  _prevState: PublicB2BActionState,
  formData: FormData
): Promise<PublicB2BActionState> {
  if (isHoneypotTriggered(formData.get('company_fax'))) {
    return { error: 'Submission rejected.' };
  }

  const ip = await getClientIp();
  const limit = checkRateLimit(`rfq:${ip}`, 8, 10 * 60 * 1000);
  if (!limit.allowed) {
    return {
      error: `Too many requests. Please wait ${limit.retryAfterSeconds} seconds and try again.`,
    };
  }

  if (!isSupabaseConfigured() || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return {
      error:
        'Database is not configured yet. Configure Supabase environment variables to submit RFQs.',
    };
  }

  const raw = {
    buyer_name: String(formData.get('buyer_name') ?? ''),
    company: String(formData.get('company') ?? ''),
    email: String(formData.get('email') ?? ''),
    phone: String(formData.get('phone') ?? ''),
    category_id: String(formData.get('category_id') ?? ''),
    product_specifications: String(formData.get('product_specifications') ?? ''),
    material: String(formData.get('material') ?? ''),
    colors: String(formData.get('colors') ?? ''),
    sizes: String(formData.get('sizes') ?? ''),
    quantity: formData.get('quantity'),
    branding_requirements: String(formData.get('branding_requirements') ?? ''),
    packaging_requirements: String(formData.get('packaging_requirements') ?? ''),
    destination_country: String(formData.get('destination_country') ?? ''),
    additional_instructions: String(formData.get('additional_instructions') ?? ''),
    inquiry_id: String(formData.get('inquiry_id') ?? '').trim() || null,
  };

  const parsed = rfqCreateSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? 'Please check your RFQ fields.',
    };
  }

  const files = formData
    .getAll('reference_images')
    .filter((f): f is File => f instanceof File && f.size > 0);
  const fileError = validateB2BFiles(files);
  if (fileError) {
    return { error: fileError };
  }

  let profileId: string | null = null;
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    profileId = user?.id ?? null;
  } catch {
    profileId = null;
  }

  const admin = createAdminClient();
  const normalizedEmail = parsed.data.email.toLowerCase();

  let buyerId: string | null = null;
  const { data: existingBuyer } = await admin
    .from('buyers')
    .select('id, profile_id')
    .eq('email', normalizedEmail)
    .maybeSingle();

  if (existingBuyer) {
    buyerId = existingBuyer.id;
    if (profileId && !existingBuyer.profile_id) {
      await admin
        .from('buyers')
        .update({ profile_id: profileId })
        .eq('id', existingBuyer.id);
    }
  } else {
    const { data: newBuyer } = await admin
      .from('buyers')
      .insert({
        profile_id: profileId,
        contact_name: parsed.data.buyer_name,
        company_name: parsed.data.company,
        email: normalizedEmail,
        phone: parsed.data.phone,
        country: parsed.data.destination_country,
        status: 'lead',
      })
      .select('id')
      .single();
    buyerId = newBuyer?.id ?? null;
  }

  const uploadedMeta: AttachmentMeta[] = [];
  const uploadFolder = `rfqs/${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

  for (const file of files) {
    const safe = sanitizeFileName(file.name);
    const path = `${uploadFolder}/${safe}`;
    const buf = Buffer.from(await file.arrayBuffer());
    const { error: upErr } = await admin.storage
      .from('b2b-attachments')
      .upload(path, buf, { contentType: file.type, upsert: false });

    if (upErr) {
      return { error: `Reference image upload failed: ${upErr.message}` };
    }

    uploadedMeta.push({
      path,
      name: file.name,
      mime_type: file.type,
      size_bytes: file.size,
    });
  }

  const { data: rfq, error: insertError } = await admin
    .from('rfqs')
    .insert({
      buyer_id: buyerId,
      inquiry_id: parsed.data.inquiry_id ?? null,
      profile_id: profileId,
      buyer_name: parsed.data.buyer_name,
      company: parsed.data.company,
      email: normalizedEmail,
      phone: parsed.data.phone,
      category_id: parsed.data.category_id,
      product_specifications: parsed.data.product_specifications,
      material: parsed.data.material,
      colors: parsed.data.colors || null,
      sizes: parsed.data.sizes || null,
      quantity: parsed.data.quantity,
      branding_requirements: parsed.data.branding_requirements || null,
      packaging_requirements: parsed.data.packaging_requirements || null,
      destination_country: parsed.data.destination_country,
      reference_images: uploadedMeta,
      additional_instructions: parsed.data.additional_instructions || null,
      status: 'New',
    })
    .select('id')
    .single();

  if (insertError || !rfq) {
    return {
      error: insertError?.message ?? 'Unable to submit RFQ. Please try again.',
    };
  }

  await notifyNewRfq({
    id: rfq.id,
    buyer_name: parsed.data.buyer_name,
    company: parsed.data.company,
    email: normalizedEmail,
    destination_country: parsed.data.destination_country,
    material: parsed.data.material,
    quantity: parsed.data.quantity,
  });

  revalidatePath('/admin/rfqs');
  revalidatePath('/admin/buyers');
  revalidatePath('/admin');

  return {
    success:
      'Your Request for Quotation (RFQ) has been submitted! Our costing team will review your specs and respond with a tailored quotation.',
    referenceId: rfq.id.slice(0, 8).toUpperCase(),
  };
}
