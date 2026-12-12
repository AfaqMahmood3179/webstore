'use client';

import { useActionState } from 'react';
import { Send } from 'lucide-react';
import {
  submitInquiryAction,
  type PublicB2BActionState,
} from '@/app/(shop)/inquiry/actions';

const initialState: PublicB2BActionState = {};

export function InquiryForm({
  products,
  preselectedProductId,
}: {
  products: Array<{ id: string; name: string }>;
  preselectedProductId?: string;
}) {
  const [state, formAction, pending] = useActionState(
    submitInquiryAction,
    initialState
  );

  return (
    <form action={formAction} className="glass-panel space-y-5 p-6 sm:p-8">
      {/* Anti-spam honeypot */}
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
              Reference ID: #{state.referenceId}
            </p>
          )}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-medium text-slate-300">
            Your Name *
          </label>
          <input
            type="text"
            name="name"
            required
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
            placeholder="Company / Brand Ltd."
            className="glass-input mt-1"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-300">
            Business Email *
          </label>
          <input
            type="email"
            name="business_email"
            required
            placeholder="buyer@company.com"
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
            placeholder="+1 / +92 ..."
            className="glass-input mt-1"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-300">
            Country *
          </label>
          <input
            type="text"
            name="country"
            required
            placeholder="United Kingdom, USA, UAE, Pakistan..."
            className="glass-input mt-1"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-300">
            Website (Optional)
          </label>
          <input
            type="text"
            name="website"
            placeholder="https://company.com"
            className="glass-input mt-1"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-300">
            Product of Interest
          </label>
          <select
            name="product_id"
            defaultValue={preselectedProductId ?? ''}
            className="glass-input mt-1 [&>option]:bg-brand-charcoal [&>option]:text-white"
          >
            <option value="">General / Custom Manufacturing</option>
            {products.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-300">
            Custom Product Name (Optional)
          </label>
          <input
            type="text"
            name="product_name"
            placeholder="If not listed above"
            className="glass-input mt-1"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-300">
            Inquiry Type *
          </label>
          <select
            name="inquiry_type"
            required
            defaultValue="Private Label / OEM"
            className="glass-input mt-1 [&>option]:bg-brand-charcoal [&>option]:text-white"
          >
            <option value="Private Label / OEM">Private Label / OEM</option>
            <option value="Wholesale Order">Wholesale Order</option>
            <option value="Custom Corporate Uniforms">
              Custom Corporate Uniforms
            </option>
            <option value="Sample Request">Sample Request</option>
            <option value="Partnership / Distribution">
              Partnership / Distribution
            </option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-300">
            Estimated Quantity
          </label>
          <input
            type="number"
            name="estimated_quantity"
            min={1}
            placeholder="e.g. 250"
            className="glass-input mt-1"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-300">
            Target Market
          </label>
          <input
            type="text"
            name="target_market"
            placeholder="EU Retail, North America, GCC Corporate..."
            className="glass-input mt-1"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-300">
            Reference Attachments (JPG, PNG, WebP, PDF, max 5MB each)
          </label>
          <input
            type="file"
            name="attachments"
            multiple
            accept="image/jpeg,image/png,image/webp,application/pdf"
            className="mt-1 block w-full text-xs text-slate-300 file:mr-3 file:rounded-full file:border-0 file:bg-brand-cognac file:px-3.5 file:py-2 file:text-xs file:font-semibold file:text-white"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-medium text-slate-300">
            Material Requirements
          </label>
          <textarea
            name="material_requirements"
            rows={3}
            placeholder="Full-grain cowhide, lambskin, 400gsm cotton fleece..."
            className="glass-input mt-1"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-300">
            Customization Requirements
          </label>
          <textarea
            name="customization_requirements"
            rows={3}
            placeholder="Embossed logo, custom zippers, woven neck labels, sizing..."
            className="glass-input mt-1"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-medium text-slate-300">
          Additional Message
        </label>
        <textarea
          name="additional_message"
          rows={3}
          placeholder="Tell us about your timeline, shipping destination, or special requirements..."
          className="glass-input mt-1"
        />
      </div>

      <button
        type="submit"
        disabled={pending}
        className="inline-flex items-center gap-2 rounded-full bg-brand-cognac px-6 py-3 text-sm font-semibold text-white shadow-[0_12px_30px_rgba(217,119,54,0.35)] transition hover:bg-brand-amber disabled:opacity-60"
      >
        <Send className="h-4 w-4" />
        {pending ? 'Submitting Inquiry...' : 'Submit B2B Inquiry'}
      </button>
    </form>
  );
}
