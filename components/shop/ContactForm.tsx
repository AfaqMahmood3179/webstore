'use client';

import { useActionState } from 'react';
import { Mail } from 'lucide-react';
import { submitContactMessageAction } from '@/app/(shop)/contact/actions';
import type { PublicB2BActionState } from '@/app/(shop)/inquiry/actions';

const initialState: PublicB2BActionState = {};

export function ContactForm() {
  const [state, formAction, pending] = useActionState(
    submitContactMessageAction,
    initialState
  );

  return (
    <form action={formAction} className="glass-panel space-y-4 p-6 sm:p-8">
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
          {state.success}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-medium text-[#475569]">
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
          <label className="block text-xs font-medium text-[#475569]">
            Email *
          </label>
          <input
            type="email"
            name="email"
            required
            placeholder="you@example.com"
            className="glass-input mt-1"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-medium text-[#475569]">
            Phone (Optional)
          </label>
          <input
            type="tel"
            name="phone"
            placeholder="+92 300 ..."
            className="glass-input mt-1"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-[#475569]">
            Subject *
          </label>
          <input
            type="text"
            name="subject"
            required
            placeholder="Order question, wholesale support..."
            className="glass-input mt-1"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-medium text-[#475569]">
          Message *
        </label>
        <textarea
          name="message"
          required
          rows={5}
          placeholder="How can we help?"
          className="glass-input mt-1"
        />
      </div>

      <button
        type="submit"
        disabled={pending}
        className="inline-flex items-center gap-2 rounded-full bg-brand-cognac px-6 py-3 text-sm font-semibold text-white shadow-[0_12px_30px_rgba(217,119,54,0.35)] transition hover:bg-brand-amber disabled:opacity-60"
      >
        <Mail className="h-4 w-4" />
        {pending ? 'Sending...' : 'Send Message'}
      </button>
    </form>
  );
}
