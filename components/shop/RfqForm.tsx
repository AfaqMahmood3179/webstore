'use client';

import { useActionState } from 'react';
import { FileText } from 'lucide-react';
import { submitRfqAction } from '@/app/(shop)/rfq/actions';
import type { PublicB2BActionState } from '@/app/(shop)/inquiry/actions';

const initialState: PublicB2BActionState = {};

export function RfqForm({
  categories,
  defaultName,
  defaultPhone,
  defaultEmail,
  initialDesign,
}: {
  categories: Array<{ id: string; name: string }>;
  defaultName?: string;
  defaultPhone?: string;
  defaultEmail?: string;
  initialDesign?: Record<string, string>;
}) {
  const [state, formAction, pending] = useActionState(
    submitRfqAction,
    initialState
  );

  return (
    <form action={formAction} className="glass-panel space-y-5 p-6 sm:p-8">
      <input
        type="text"
        name="company_fax"
        tabIndex={-1}
        autoComplete="off"
        className="hidden"
        aria-hidden="true"
      />

      {state.error && (
        <div className="rounded-xl border border-red-400/30 bg-red-500/15 px-4 py-3 text-sm text-red-200">
          {state.error}
        </div>
      )}

      {state.success && (
        <div className="rounded-xl border border-emerald-400/30 bg-emerald-500/15 px-4 py-3 text-sm text-emerald-200">
          <p className="font-semibold">{state.success}</p>
          {state.referenceId && (
            <p className="mt-1 font-mono text-xs">
              RFQ Reference: #{state.referenceId}
            </p>
          )}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-medium text-slate-300">
            Buyer Name *
          </label>
          <input
            type="text"
            name="buyer_name"
            required
            defaultValue={defaultName ?? ''}
            placeholder="Full name"
            className="glass-input mt-1"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-300">
            Company Name *
          </label>
          <input
            type="text"
            name="company"
            required
            placeholder="Company / Brand"
            className="glass-input mt-1"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-300">
            Business Email *
          </label>
          <input
            type="email"
            name="email"
            required
            defaultValue={defaultEmail ?? ''}
            placeholder="purchasing@company.com"
            className="glass-input mt-1"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-300">
            Phone / WhatsApp *
          </label>
          <input
            type="tel"
            name="phone"
            required
            defaultValue={defaultPhone ?? ''}
            placeholder="+44 / +92 ..."
            className="glass-input mt-1"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-300">
            Product Category *
          </label>
          <select
            name="category_id"
            required
            defaultValue={categories.find((cat) => cat.name.toLowerCase().includes((initialDesign?.product ?? '').toLowerCase().includes('jacket') ? 'jacket' : (initialDesign?.product ?? '').toLowerCase().includes('hoodie') ? 'hoodie' : (initialDesign?.product ?? '').toLowerCase().includes('uniform') ? 'uniform' : '__none__'))?.id ?? categories[0]?.id ?? ''}
            className="glass-input mt-1 [&>option]:bg-brand-charcoal [&>option]:text-white"
          >
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-300">
            Quantity (Units) *
          </label>
          <input
            type="number"
            name="quantity"
            required
            min={1}
            defaultValue={initialDesign?.quantity ?? ""}
            placeholder="e.g. 500"
            className="glass-input mt-1"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-300">
            Material *
          </label>
          <input
            type="text"
            name="material"
            required
            defaultValue={initialDesign?.material ?? ""}
            placeholder="Full-grain cowhide, lambskin, cotton fleece..."
            className="glass-input mt-1"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-300">
            Destination Country *
          </label>
          <input
            type="text"
            name="destination_country"
            required
            placeholder="Germany, USA, UAE..."
            className="glass-input mt-1"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-300">
            Colors
          </label>
          <input
            type="text"
            name="colors"
            defaultValue={initialDesign?.color ?? ""}
            placeholder="Black, Cognac, Custom Pantone..."
            className="glass-input mt-1"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-300">
            Sizes / Breakdown
          </label>
          <input
            type="text"
            name="sizes"
            defaultValue={initialDesign?.sizes ?? ""}
            placeholder="S, M, L, XL, 2XL or EU 46-56"
            className="glass-input mt-1"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-medium text-slate-300">
          Product Specifications *
        </label>
        <textarea
          name="product_specifications"
          required
          rows={4}
          defaultValue={initialDesign ? [`Product: ${initialDesign.product ?? "Custom garment"}`, `Style: ${initialDesign.style ?? "Not specified"}`, `Lining / finish: ${initialDesign.lining ?? "Not specified"}`, `Hardware / trim: ${initialDesign.hardware ?? "Not specified"}`, initialDesign.notes ? `Special instructions: ${initialDesign.notes}` : ""].filter(Boolean).join("\n") : ""}
          placeholder="Describe construction, stitching, hardware, lining, weight/thickness, or attach a tech pack below..."
          className="glass-input mt-1"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-medium text-slate-300">
            Branding Requirements
          </label>
          <textarea
            name="branding_requirements"
            rows={2}
            defaultValue={initialDesign?.branding ?? ""}
            placeholder="Embroidery, debossing, woven neck labels, hang tags..."
            className="glass-input mt-1"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-300">
            Packaging Requirements
          </label>
          <textarea
            name="packaging_requirements"
            rows={2}
            placeholder="Poly bags, dust bags, custom cartons, barcodes..."
            className="glass-input mt-1"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-medium text-slate-300">
            Reference Images / Tech Pack (JPG, PNG, WebP, PDF)
          </label>
          <input
            type="file"
            name="reference_images"
            multiple
            accept="image/jpeg,image/png,image/webp,application/pdf"
            className="mt-1 block w-full text-xs text-slate-300 file:mr-3 file:rounded-full file:border-0 file:bg-brand-cognac file:px-3.5 file:py-2 file:text-xs file:font-semibold file:text-white"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-300">
            Additional Instructions
          </label>
          <input
            type="text"
            name="additional_instructions"
            placeholder="Target delivery window, sample request, incoterms..."
            className="glass-input mt-1"
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={pending}
        className="inline-flex items-center gap-2 rounded-full bg-brand-cognac px-6 py-3 text-sm font-semibold text-white shadow-[0_12px_30px_rgba(217,119,54,0.35)] transition hover:bg-brand-amber disabled:opacity-60"
      >
        <FileText className="h-4 w-4" />
        {pending ? 'Submitting RFQ...' : 'Submit RFQ'}
      </button>
    </form>
  );
}
