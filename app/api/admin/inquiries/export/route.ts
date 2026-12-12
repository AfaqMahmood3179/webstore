import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { logAdminActivity } from '@/lib/admin/audit';

function csvCell(value: unknown): string {
  let str = value === null || value === undefined ? '' : String(value);
  // Prevent CSV formula injection in Excel/Sheets
  if (/^[=+\-@]/.test(str)) {
    str = `'${str}`;
  }
  return `"${str.replace(/"/g, '""')}"`;
}

export async function GET(request: Request) {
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

  const { searchParams } = new URL(request.url);
  const status = searchParams.get('status') || '';
  const q = searchParams.get('q')?.trim() || '';

  let query = supabase
    .from('inquiries')
    .select('*')
    .order('created_at', { ascending: false });

  if (status && status !== 'all') {
    query = query.eq('status', status);
  }
  if (q) {
    query = query.or(
      `name.ilike.%${q}%,company.ilike.%${q}%,business_email.ilike.%${q}%,country.ilike.%${q}%`
    );
  }

  const { data, error } = await query;
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const rows = data ?? [];
  const headers = [
    'ID',
    'Created At',
    'Status',
    'Name',
    'Company',
    'Business Email',
    'Phone',
    'Country',
    'Website',
    'Product',
    'Inquiry Type',
    'Est. Quantity',
    'Target Market',
    'Material Requirements',
    'Customization Requirements',
    'Additional Message',
  ];

  const lines = [
    headers.map(csvCell).join(','),
    ...rows.map((r) =>
      [
        r.id,
        r.created_at,
        r.status,
        r.name,
        r.company,
        r.business_email,
        r.phone,
        r.country,
        r.website,
        r.product_name,
        r.inquiry_type,
        r.estimated_quantity,
        r.target_market,
        r.material_requirements,
        r.customization_requirements,
        r.additional_message,
      ]
        .map(csvCell)
        .join(',')
    ),
  ];

  await logAdminActivity({
    supabase,
    actorId: user.id,
    action: 'inquiries_exported_csv',
    entityType: 'inquiry',
    metadata: { count: rows.length, status: status || 'all' },
  });

  return new NextResponse(lines.join('\r\n'), {
    status: 200,
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="b2b-inquiries-${new Date()
        .toISOString()
        .slice(0, 10)}.csv"`,
    },
  });
}
