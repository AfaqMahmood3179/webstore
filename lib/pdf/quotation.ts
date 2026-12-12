import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import type { Buyer, Quotation, QuotationItem } from '@/lib/supabase/types';

function formatMoney(currency: string, amount: number): string {
  return `${currency} ${Number(amount).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function wrapText(text: string, maxChars: number): string[] {
  const words = text.replace(/\s+/g, ' ').trim().split(' ');
  const lines: string[] = [];
  let current = '';
  for (const w of words) {
    if ((current + ' ' + w).trim().length > maxChars) {
      if (current) lines.push(current);
      current = w;
    } else {
      current = (current + ' ' + w).trim();
    }
  }
  if (current) lines.push(current);
  return lines.length > 0 ? lines : [''];
}

export async function generateQuotationPdf({
  quotation,
  buyer,
  items,
}: {
  quotation: Quotation;
  buyer: Buyer;
  items: QuotationItem[];
}): Promise<Buffer> {
  const doc = await PDFDocument.create();
  const fontRegular = await doc.embedFont(StandardFonts.Helvetica);
  const fontBold = await doc.embedFont(StandardFonts.HelveticaBold);

  const pageW = 595.28; // A4
  const pageH = 841.89;
  const margin = 44;

  const dark = rgb(0.11, 0.09, 0.08);
  const muted = rgb(0.42, 0.42, 0.45);
  const accent = rgb(0.6, 0.35, 0.18);
  const lightBg = rgb(0.96, 0.95, 0.93);
  const border = rgb(0.86, 0.84, 0.8);

  let page = doc.addPage([pageW, pageH]);
  let y = pageH - margin;

  // Header Banner
  page.drawRectangle({
    x: margin,
    y: y - 58,
    width: pageW - margin * 2,
    height: 62,
    color: dark,
  });

  page.drawText('HIDE AND WEAR', {
    x: margin + 16,
    y: y - 24,
    size: 16,
    font: fontBold,
    color: rgb(1, 1, 1),
  });
  page.drawText('Handcrafted Leather Goods & Custom OEM Apparel', {
    x: margin + 16,
    y: y - 42,
    size: 9,
    font: fontRegular,
    color: rgb(0.84, 0.7, 0.54),
  });
  page.drawText('OFFICIAL QUOTATION', {
    x: pageW - margin - 148,
    y: y - 26,
    size: 12,
    font: fontBold,
    color: rgb(0.91, 0.57, 0.31),
  });
  page.drawText(quotation.quote_number, {
    x: pageW - margin - 148,
    y: y - 42,
    size: 9.5,
    font: fontRegular,
    color: rgb(1, 1, 1),
  });

  y -= 82;

  // Buyer & Quote Metadata Two-Column Box
  page.drawText('PREPARED FOR', {
    x: margin,
    y,
    size: 8.5,
    font: fontBold,
    color: accent,
  });
  page.drawText('QUOTATION DETAILS', {
    x: 340,
    y,
    size: 8.5,
    font: fontBold,
    color: accent,
  });

  y -= 16;
  page.drawText(buyer.company_name, {
    x: margin,
    y,
    size: 11,
    font: fontBold,
    color: dark,
  });
  page.drawText(`Quote #: ${quotation.quote_number}`, {
    x: 340,
    y,
    size: 9.5,
    font: fontRegular,
    color: dark,
  });

  y -= 14;
  page.drawText(`Attn: ${buyer.contact_name}`, {
    x: margin,
    y,
    size: 9.5,
    font: fontRegular,
    color: dark,
  });
  page.drawText(
    `Issue Date: ${new Date(quotation.created_at).toISOString().slice(0, 10)}`,
    { x: 340, y, size: 9.5, font: fontRegular, color: dark }
  );

  y -= 13;
  page.drawText(`Email: ${buyer.email}`, {
    x: margin,
    y,
    size: 9,
    font: fontRegular,
    color: muted,
  });
  page.drawText(`Valid Until: ${quotation.valid_until}`, {
    x: 340,
    y,
    size: 9.5,
    font: fontBold,
    color: dark,
  });

  y -= 13;
  page.drawText(
    [buyer.phone, buyer.country].filter(Boolean).join(' · ') || '—',
    { x: margin, y, size: 9, font: fontRegular, color: muted }
  );
  page.drawText(`Status: ${quotation.status} · Currency: ${quotation.currency}`, {
    x: 340,
    y,
    size: 9,
    font: fontRegular,
    color: muted,
  });

  y -= 28;

  // Table Header
  const drawTableHeader = () => {
    page.drawRectangle({
      x: margin,
      y: y - 20,
      width: pageW - margin * 2,
      height: 22,
      color: lightBg,
      borderColor: border,
      borderWidth: 0.5,
    });
    page.drawText('#', { x: margin + 8, y: y - 13, size: 8.5, font: fontBold, color: dark });
    page.drawText('ITEM & SPECIFICATIONS', {
      x: margin + 30,
      y: y - 13,
      size: 8.5,
      font: fontBold,
      color: dark,
    });
    page.drawText('QTY', { x: 350, y: y - 13, size: 8.5, font: fontBold, color: dark });
    page.drawText('UNIT PRICE', { x: 398, y: y - 13, size: 8.5, font: fontBold, color: dark });
    page.drawText('TOTAL', { x: 486, y: y - 13, size: 8.5, font: fontBold, color: dark });
    y -= 28;
  };

  drawTableHeader();

  items.forEach((item, idx) => {
    const specLines = item.specifications ? wrapText(item.specifications, 52) : [];
    const rowHeight = Math.max(24, 16 + specLines.length * 11 + 8);

    if (y - rowHeight < 130) {
      page = doc.addPage([pageW, pageH]);
      y = pageH - margin;
      drawTableHeader();
    }

    page.drawText(String(idx + 1), {
      x: margin + 8,
      y,
      size: 9,
      font: fontRegular,
      color: muted,
    });
    page.drawText(item.title.slice(0, 48), {
      x: margin + 30,
      y,
      size: 9.5,
      font: fontBold,
      color: dark,
    });
    page.drawText(String(item.quantity), {
      x: 350,
      y,
      size: 9.5,
      font: fontRegular,
      color: dark,
    });
    page.drawText(formatMoney(quotation.currency, item.unit_price), {
      x: 398,
      y,
      size: 9,
      font: fontRegular,
      color: dark,
    });
    page.drawText(formatMoney(quotation.currency, item.line_total), {
      x: 486,
      y,
      size: 9,
      font: fontBold,
      color: dark,
    });

    let specY = y - 12;
    for (const sl of specLines) {
      page.drawText(sl, {
        x: margin + 30,
        y: specY,
        size: 8,
        font: fontRegular,
        color: muted,
      });
      specY -= 11;
    }

    y -= rowHeight;
    page.drawLine({
      start: { x: margin, y: y + 6 },
      end: { x: pageW - margin, y: y + 6 },
      thickness: 0.5,
      color: border,
    });
  });

  if (y < 200) {
    page = doc.addPage([pageW, pageH]);
    y = pageH - margin;
  }

  y -= 10;

  // Totals Block
  const totalsX = 360;
  const drawTotalRow = (label: string, val: string, bold = false) => {
    page.drawText(label, {
      x: totalsX,
      y,
      size: bold ? 10.5 : 9.5,
      font: bold ? fontBold : fontRegular,
      color: bold ? dark : muted,
    });
    page.drawText(val, {
      x: 472,
      y,
      size: bold ? 10.5 : 9.5,
      font: bold ? fontBold : fontRegular,
      color: bold ? accent : dark,
    });
    y -= 16;
  };

  drawTotalRow('Subtotal:', formatMoney(quotation.currency, quotation.subtotal));
  if (Number(quotation.discount) > 0) {
    drawTotalRow('Discount:', `-${formatMoney(quotation.currency, quotation.discount)}`);
  }
  drawTotalRow('Shipping:', formatMoney(quotation.currency, quotation.shipping_cost));
  page.drawLine({
    start: { x: totalsX, y: y + 8 },
    end: { x: pageW - margin, y: y + 8 },
    thickness: 1,
    color: dark,
  });
  drawTotalRow('Grand Total:', formatMoney(quotation.currency, quotation.total), true);

  y -= 14;

  // Terms & Notes
  const drawTermBlock = (label: string, value: string | null) => {
    if (!value) return;
    page.drawText(label, { x: margin, y, size: 8.5, font: fontBold, color: accent });
    y -= 12;
    for (const line of wrapText(value, 92)) {
      if (y < 55) {
        page = doc.addPage([pageW, pageH]);
        y = pageH - margin;
      }
      page.drawText(line, { x: margin, y, size: 9, font: fontRegular, color: dark });
      y -= 12;
    }
    y -= 6;
  };

  drawTermBlock('PAYMENT TERMS', quotation.payment_terms);
  drawTermBlock('DELIVERY TERMS', quotation.delivery_terms);
  drawTermBlock('ADDITIONAL NOTES', quotation.notes);

  const pdfBytes = await doc.save();
  return Buffer.from(pdfBytes);
}
