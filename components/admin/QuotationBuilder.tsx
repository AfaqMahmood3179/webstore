'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { createQuotationAction } from '@/app/atelier-console/(protected)/quotations/actions';

interface LineItemDraft {
  product_id: string;
  title: string;
  specifications: string;
  quantity: string;
  unit_price: string;
}

export function QuotationBuilder({
  buyers,
  products,
  defaultBuyerId,
  defaultInquiryId,
  defaultRfqId,
}: {
  buyers: Array<{ id: string; company_name: string; contact_name: string }>;
  products: Array<{ id: string; name: string }>;
  defaultBuyerId?: string;
  defaultInquiryId?: string;
  defaultRfqId?: string;
}) {
  const router = useRouter();
  const [buyerId, setBuyerId] = useState(defaultBuyerId || buyers[0]?.id || '');
  const [currency, setCurrency] = useState('USD');
  const [shippingCost, setShippingCost] = useState('0');
  const [discount, setDiscount] = useState('0');
  const [validUntil, setValidUntil] = useState('');
  const [paymentTerms, setPaymentTerms] = useState('');
  const [deliveryTerms, setDeliveryTerms] = useState('');
  const [notes, setNotes] = useState('');
  const [items, setItems] = useState<LineItemDraft[]>([
    { product_id: '', title: '', specifications: '', quantity: '1', unit_price: '' },
  ]);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const subtotal = items.reduce((sum, item) => {
    const qty = Number(item.quantity) || 0;
    const price = Number(item.unit_price) || 0;
    return sum + qty * price;
  }, 0);

  const total = Math.max(
    0,
    subtotal - (Number(discount) || 0) + (Number(shippingCost) || 0)
  );

  function updateItem(idx: number, patch: Partial<LineItemDraft>) {
    setItems((prev) =>
      prev.map((row, i) => (i === idx ? { ...row, ...patch } : row))
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    const res = await createQuotationAction({
      buyer_id: buyerId,
      inquiry_id: defaultInquiryId || null,
      rfq_id: defaultRfqId || null,
      currency,
      shipping_cost: Number(shippingCost) || 0,
      discount: Number(discount) || 0,
      valid_until: validUntil,
      payment_terms: paymentTerms,
      delivery_terms: deliveryTerms,
      notes,
      items: items.map((i) => ({
        product_id: i.product_id || null,
        title: i.title,
        specifications: i.specifications,
        quantity: Number(i.quantity),
        unit_price: Number(i.unit_price),
      })),
    });

    if (res.error) {
      setError(res.error);
      setSubmitting(false);
      return;
    }

    if (res.quotationId) {
      router.push(`/atelier-console/quotations/${res.quotationId}`);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="rounded-2xl border border-neutral-200 bg-white p-6 space-y-4">
        <h2 className="font-serif text-lg font-bold text-brand-espresso">
          Buyer &amp; Validity
        </h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-xs font-medium text-neutral-600">
              Buyer *
            </label>
            <select
              required
              value={buyerId}
              onChange={(e) => setBuyerId(e.target.value)}
              className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
            >
              {buyers.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.company_name} ({b.contact_name})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-neutral-600">
              Currency *
            </label>
            <input
              type="text"
              required
              value={currency}
              onChange={(e) => setCurrency(e.target.value.toUpperCase())}
              placeholder="USD, EUR, GBP, PKR"
              className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm uppercase"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-neutral-600">
              Valid Until *
            </label>
            <input
              type="date"
              required
              value={validUntil}
              onChange={(e) => setValidUntil(e.target.value)}
              className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
            />
          </div>
        </div>
      </div>

      {/* Line Items */}
      <div className="rounded-2xl border border-neutral-200 bg-white p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-lg font-bold text-brand-espresso">
            Line Items
          </h2>
          <button
            type="button"
            onClick={() =>
              setItems((prev) => [
                ...prev,
                {
                  product_id: '',
                  title: '',
                  specifications: '',
                  quantity: '1',
                  unit_price: '',
                },
              ])
            }
            className="inline-flex items-center gap-1 rounded-lg border border-neutral-300 px-3 py-1.5 text-xs font-semibold hover:bg-neutral-50"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Item
          </button>
        </div>

        <div className="space-y-4">
          {items.map((item, idx) => (
            <div
              key={idx}
              className="grid gap-3 rounded-xl border border-neutral-200 bg-neutral-50 p-4 sm:grid-cols-12"
            >
              <div className="sm:col-span-4">
                <label className="block text-[11px] font-medium text-neutral-600">
                  Catalog Product (Optional)
                </label>
                <select
                  value={item.product_id}
                  onChange={(e) => {
                    const pid = e.target.value;
                    const found = products.find((p) => p.id === pid);
                    updateItem(idx, {
                      product_id: pid,
                      title: found ? found.name : item.title,
                    });
                  }}
                  className="mt-1 w-full rounded-lg border border-neutral-300 bg-white px-2.5 py-2 text-xs"
                >
                  <option value="">Custom Item</option>
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-4">
                <label className="block text-[11px] font-medium text-neutral-600">
                  Item Title *
                </label>
                <input
                  type="text"
                  required
                  value={item.title}
                  onChange={(e) => updateItem(idx, { title: e.target.value })}
                  placeholder="Product or custom SKU title"
                  className="mt-1 w-full rounded-lg border border-neutral-300 bg-white px-2.5 py-2 text-xs"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[11px] font-medium text-neutral-600">
                  Quantity *
                </label>
                <input
                  type="number"
                  required
                  min={1}
                  value={item.quantity}
                  onChange={(e) => updateItem(idx, { quantity: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-neutral-300 bg-white px-2.5 py-2 text-xs"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[11px] font-medium text-neutral-600">
                  Unit Price ({currency}) *
                </label>
                <input
                  type="number"
                  required
                  min={0}
                  step="0.01"
                  value={item.unit_price}
                  onChange={(e) => updateItem(idx, { unit_price: e.target.value })}
                  placeholder="0.00"
                  className="mt-1 w-full rounded-lg border border-neutral-300 bg-white px-2.5 py-2 text-xs"
                />
              </div>

              <div className="sm:col-span-11">
                <input
                  type="text"
                  value={item.specifications}
                  onChange={(e) =>
                    updateItem(idx, { specifications: e.target.value })
                  }
                  placeholder="Material, sizing, hardware, branding, packaging specs..."
                  className="w-full rounded-lg border border-neutral-300 bg-white px-2.5 py-2 text-xs"
                />
              </div>

              <div className="flex items-center justify-end sm:col-span-1">
                {items.length > 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      setItems((prev) => prev.filter((_, i) => i !== idx))
                    }
                    className="rounded p-1.5 text-red-600 hover:bg-red-50"
                    aria-label="Remove item"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Pricing & Commercial Terms (never assumed; explicitly entered by admin) */}
      <div className="rounded-2xl border border-neutral-200 bg-white p-6 space-y-4">
        <h2 className="font-serif text-lg font-bold text-brand-espresso">
          Pricing &amp; Commercial Terms
        </h2>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-xs font-medium text-neutral-600">
              Shipping Cost ({currency})
            </label>
            <input
              type="number"
              min={0}
              step="0.01"
              value={shippingCost}
              onChange={(e) => setShippingCost(e.target.value)}
              className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-neutral-600">
              Discount ({currency})
            </label>
            <input
              type="number"
              min={0}
              step="0.01"
              value={discount}
              onChange={(e) => setDiscount(e.target.value)}
              className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
            />
          </div>
          <div className="flex flex-col justify-end rounded-xl bg-neutral-50 px-4 py-2">
            <span className="text-xs text-neutral-500">Calculated Total</span>
            <span className="text-lg font-bold text-brand-espresso">
              {currency} {total.toFixed(2)}
            </span>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-neutral-600">
              Payment Terms *
            </label>
            <textarea
              required
              rows={2}
              value={paymentTerms}
              onChange={(e) => setPaymentTerms(e.target.value)}
              placeholder="Enter approved payment terms (e.g. T/T deposit + balance terms)"
              className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-neutral-600">
              Delivery Terms *
            </label>
            <textarea
              required
              rows={2}
              value={deliveryTerms}
              onChange={(e) => setDeliveryTerms(e.target.value)}
              placeholder="Enter approved delivery / Incoterms & lead time"
              className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-neutral-600">
            Notes (Optional)
          </label>
          <textarea
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="rounded-xl bg-brand-espresso px-6 py-2.5 text-sm font-semibold text-white hover:bg-brand-cognac disabled:opacity-60"
        >
          {submitting ? 'Creating Quotation...' : 'Save Draft Quotation'}
        </button>
      </div>
    </form>
  );
}
