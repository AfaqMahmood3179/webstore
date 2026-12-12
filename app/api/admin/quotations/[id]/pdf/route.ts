import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { generateQuotationPdf } from '@/lib/pdf/quotation';
import { logAdminActivity } from '@/lib/admin/audit';
import type { Buyer, Quotation, QuotationItem } from '@/lib/supabase/types';

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single();

  if (profile?.role !== 'admin') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const { data: quoteData, error } = await supabase
    .from('quotations')
    .select('*, buyer:buyers(*), items:quotation_items(*)')
    .eq('id', id)
    .single();

  const quote = quoteData as Quotation | null;
  if (error || !quote || !quote.buyer) {
    return NextResponse.json({ error: 'Quotation not found' }, { status: 404 });
  }

  const items = [...((quote.items ?? []) as QuotationItem[])].sort(
    (a, b) => a.sort_order - b.sort_order
  );

  const pdfBuffer = await generateQuotationPdf({
    quotation: quote,
    buyer: quote.buyer as Buyer,
    items,
  });

  await logAdminActivity({
    supabase,
    actorId: user.id,
    action: 'quotation_pdf_downloaded',
    entityType: 'quotation',
    entityId: quote.id,
  });

  return new NextResponse(new Uint8Array(pdfBuffer), {
    status: 200,
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="${quote.quote_number}.pdf"`,
    },
  });
}
