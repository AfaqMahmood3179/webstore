'use server';

import { revalidatePath } from 'next/cache';
import { assertAdminAction } from '@/lib/auth/admin';
import {
  quotationCreateSchema,
  quotationStatusSchema,
} from '@/lib/validators/b2b';
import { logAdminActivity } from '@/lib/admin/audit';
import { generateQuotationPdf } from '@/lib/pdf/quotation';
import { sendEmail } from '@/lib/email/mailer';
import type { Buyer, Quotation, QuotationItem } from '@/lib/supabase/types';

export interface QuotationActionResult {
  error?: string;
  success?: string;
  quotationId?: string;
}

export async function createQuotationAction(
  payload: unknown
): Promise<QuotationActionResult> {
  const auth = await assertAdminAction();
  if ('error' in auth) return { error: auth.error };

  const parsed = quotationCreateSchema.safeParse(payload);
  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? 'Please check all quotation fields.',
    };
  }

  const computedItems = parsed.data.items.map((item, idx) => {
    const lineTotal = Number((item.quantity * item.unit_price).toFixed(2));
    return {
      product_id: item.product_id || null,
      title: item.title,
      specifications: item.specifications || null,
      quantity: item.quantity,
      unit_price: item.unit_price,
      line_total: lineTotal,
      sort_order: idx,
    };
  });

  const subtotal = Number(
    computedItems.reduce((sum, i) => sum + i.line_total, 0).toFixed(2)
  );
  const total = Number(
    Math.max(0, subtotal - parsed.data.discount + parsed.data.shipping_cost).toFixed(
      2
    )
  );

  const quoteNumber = `HW-Q-${new Date().getFullYear()}-${Math.floor(
    1000 + Math.random() * 9000
  )}`;

  const { data: quote, error: quoteErr } = await auth.supabase
    .from('quotations')
    .insert({
      quote_number: quoteNumber,
      buyer_id: parsed.data.buyer_id,
      inquiry_id: parsed.data.inquiry_id ?? null,
      rfq_id: parsed.data.rfq_id ?? null,
      status: 'Draft',
      currency: parsed.data.currency.toUpperCase(),
      subtotal,
      shipping_cost: parsed.data.shipping_cost,
      discount: parsed.data.discount,
      total,
      valid_until: parsed.data.valid_until,
      payment_terms: parsed.data.payment_terms,
      delivery_terms: parsed.data.delivery_terms,
      notes: parsed.data.notes || null,
      created_by: auth.user.id,
    })
    .select('id')
    .single();

  if (quoteErr || !quote) {
    return { error: quoteErr?.message ?? 'Failed to create quotation.' };
  }

  const { error: itemsErr } = await auth.supabase.from('quotation_items').insert(
    computedItems.map((i) => ({ ...i, quotation_id: quote.id }))
  );

  if (itemsErr) {
    return { error: itemsErr.message };
  }

  await logAdminActivity({
    supabase: auth.supabase,
    actorId: auth.user.id,
    action: 'quotation_created',
    entityType: 'quotation',
    entityId: quote.id,
    metadata: { quote_number: quoteNumber, total, currency: parsed.data.currency },
  });

  revalidatePath('/atelier-console/quotations');
  revalidatePath(`/atelier-console/buyers/${parsed.data.buyer_id}`);
  revalidatePath('/atelier-console');

  return { quotationId: quote.id };
}

export async function updateQuotationStatusAction(
  _prevState: QuotationActionResult,
  formData: FormData
): Promise<QuotationActionResult> {
  const auth = await assertAdminAction();
  if ('error' in auth) return { error: auth.error };

  const parsed = quotationStatusSchema.safeParse({
    quotationId: String(formData.get('quotationId') ?? ''),
    status: String(formData.get('status') ?? ''),
  });
  if (!parsed.success) {
    return { error: 'Invalid quotation status.' };
  }

  const { error } = await auth.supabase
    .from('quotations')
    .update({ status: parsed.data.status })
    .eq('id', parsed.data.quotationId);

  if (error) return { error: error.message };

  await logAdminActivity({
    supabase: auth.supabase,
    actorId: auth.user.id,
    action: 'quotation_status_updated',
    entityType: 'quotation',
    entityId: parsed.data.quotationId,
    metadata: { status: parsed.data.status },
  });

  revalidatePath('/atelier-console/quotations');
  revalidatePath(`/atelier-console/quotations/${parsed.data.quotationId}`);
  return { success: `Quotation status updated to ${parsed.data.status}.` };
}

export async function sendQuotationEmailAction(
  _prevState: QuotationActionResult,
  formData: FormData
): Promise<QuotationActionResult> {
  const auth = await assertAdminAction();
  if ('error' in auth) return { error: auth.error };

  const quotationId = String(formData.get('quotationId') ?? '');
  if (!quotationId) return { error: 'Missing quotation ID.' };

  const { data: quoteData, error } = await auth.supabase
    .from('quotations')
    .select('*, buyer:buyers(*), items:quotation_items(*)')
    .eq('id', quotationId)
    .single();

  const quote = quoteData as Quotation | null;
  if (error || !quote || !quote.buyer) {
    return { error: 'Quotation or buyer not found.' };
  }

  const buyer = quote.buyer as Buyer;
  const items = [...((quote.items ?? []) as QuotationItem[])].sort(
    (a, b) => a.sort_order - b.sort_order
  );

  const pdfBuffer = await generateQuotationPdf({ quotation: quote, buyer, items });

  const emailRes = await sendEmail({
    to: buyer.email,
    subject: `Quotation ${quote.quote_number} — Hide and Wear`,
    text: `Dear ${buyer.contact_name}, please find attached official quotation ${quote.quote_number} (valid until ${quote.valid_until}) for ${buyer.company_name}. Total: ${quote.currency} ${quote.total}.`,
    html: `<p>Dear ${buyer.contact_name},</p>
      <p>Please find attached official quotation <strong>${quote.quote_number}</strong> for <strong>${buyer.company_name}</strong>.</p>
      <p><strong>Total:</strong> ${quote.currency} ${Number(quote.total).toFixed(2)}<br/>
      <strong>Valid Until:</strong> ${quote.valid_until}<br/>
      <strong>Payment Terms:</strong> ${quote.payment_terms}<br/>
      <strong>Delivery Terms:</strong> ${quote.delivery_terms}</p>`,
    attachments: [
      {
        filename: `${quote.quote_number}.pdf`,
        content: pdfBuffer,
        contentType: 'application/pdf',
      },
    ],
  });

  if (!emailRes.delivered) {
    return {
      error: `PDF generated, but email could not be delivered: ${emailRes.error}`,
    };
  }

  await auth.supabase
    .from('quotations')
    .update({ status: 'Sent', sent_at: new Date().toISOString() })
    .eq('id', quote.id);

  await logAdminActivity({
    supabase: auth.supabase,
    actorId: auth.user.id,
    action: 'quotation_emailed',
    entityType: 'quotation',
    entityId: quote.id,
    metadata: { recipient: buyer.email, provider: emailRes.provider },
  });

  revalidatePath('/atelier-console/quotations');
  revalidatePath(`/atelier-console/quotations/${quote.id}`);
  return { success: `Quotation PDF emailed to ${buyer.email}.` };
}
