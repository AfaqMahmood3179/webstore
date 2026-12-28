'use client';

import { useActionState } from 'react';
import {
  updateCmsSectionAction,
  updateProductDescriptionAction,
  type CmsActionState,
} from '@/app/atelier-console/(protected)/cms/actions';
import type { WebsiteContent } from '@/lib/supabase/types';

const initialState: CmsActionState = {};

export function CmsSectionCard({ item }: { item: WebsiteContent }) {
  const [state, formAction, pending] = useActionState(
    updateCmsSectionAction,
    initialState
  );

  return (
    <form
      action={formAction}
      className="rounded-2xl border border-neutral-200 bg-white p-6 space-y-4"
    >
      <input type="hidden" name="key" value={item.key} />
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-100 pb-3">
        <div>
          <span className="rounded bg-neutral-100 px-2 py-0.5 font-mono text-xs font-semibold uppercase text-brand-espresso">
            {item.key}
          </span>
          <span className="ml-2 text-xs text-neutral-500">
            Section: {item.section}
          </span>
        </div>

        <label className="inline-flex items-center gap-2 text-xs font-medium">
          <input
            type="checkbox"
            name="is_published"
            defaultChecked={item.is_published}
          />
          Published
        </label>
      </div>

      {state.error && (
        <p className="rounded bg-red-50 px-3 py-2 text-xs text-red-700">
          {state.error}
        </p>
      )}
      {state.success && (
        <p className="rounded bg-emerald-50 px-3 py-2 text-xs text-emerald-700">
          {state.success}
        </p>
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-medium text-neutral-600">
            Title
          </label>
          <input
            type="text"
            name="title"
            defaultValue={item.title ?? ''}
            className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-neutral-600">
            Subtitle / Eyebrow
          </label>
          <input
            type="text"
            name="subtitle"
            defaultValue={item.subtitle ?? ''}
            className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-medium text-neutral-600">
          Body / Description
        </label>
        <textarea
          name="body"
          rows={3}
          defaultValue={item.body ?? ''}
          className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
        />
      </div>

      <div>
        <label className="block text-xs font-medium text-neutral-600">
          Structured Data (JSON — items, metrics, FAQs, testimonials, links)
        </label>
        <textarea
          name="dataJson"
          rows={4}
          defaultValue={JSON.stringify(item.data ?? {}, null, 2)}
          className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 font-mono text-xs"
        />
      </div>

      <div className="flex items-center justify-between">
        <span className="text-[11px] text-neutral-400">
          Last updated: {new Date(item.updated_at).toLocaleString('en-PK')}
        </span>
        <button
          type="submit"
          disabled={pending}
          className="rounded-lg bg-brand-espresso px-4 py-2 text-xs font-semibold text-white hover:bg-brand-cognac disabled:opacity-60"
        >
          {pending ? 'Saving...' : 'Save Section'}
        </button>
      </div>
    </form>
  );
}

export function ProductDescriptionRow({
  product,
}: {
  product: { id: string; name: string; description: string | null };
}) {
  const [state, formAction, pending] = useActionState(
    updateProductDescriptionAction,
    initialState
  );

  return (
    <form
      action={formAction}
      className="rounded-xl border border-neutral-200 bg-neutral-50 p-4 space-y-2"
    >
      <input type="hidden" name="productId" value={product.id} />
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm font-semibold text-brand-espresso">
          {product.name}
        </p>
        {state.success && (
          <span className="text-xs text-emerald-700">{state.success}</span>
        )}
        {state.error && (
          <span className="text-xs text-red-600">{state.error}</span>
        )}
      </div>
      <div className="flex flex-col gap-2 sm:flex-row">
        <textarea
          name="description"
          rows={2}
          defaultValue={product.description ?? ''}
          className="flex-1 rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-xs"
        />
        <button
          type="submit"
          disabled={pending}
          className="h-fit shrink-0 rounded-lg bg-brand-espresso px-3.5 py-2 text-xs font-semibold text-white hover:bg-brand-cognac disabled:opacity-60"
        >
          {pending ? 'Saving...' : 'Update'}
        </button>
      </div>
    </form>
  );
}
