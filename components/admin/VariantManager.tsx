'use client';

import { useActionState } from 'react';
import {
  addVariantAction,
  deleteVariantAction,
  updateVariantAction,
  type ProductActionState,
} from '@/app/atelier-console/(protected)/products/actions';
import type { ProductVariant } from '@/lib/supabase/types';

const initialState: ProductActionState = {};

export function VariantManager({
  productId,
  variants,
}: {
  productId: string;
  variants: ProductVariant[];
}) {
  const [state, addAction, pending] = useActionState(
    addVariantAction,
    initialState
  );

  return (
    <div className="rounded-2xl border border-neutral-200 bg-white p-6 space-y-5">
      <h2 className="font-serif text-lg font-bold text-brand-espresso">
        Variants ({variants.length})
      </h2>

      {variants.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-neutral-200 text-xs uppercase text-neutral-500">
              <tr>
                <th className="py-2 pr-2">SKU</th>
                <th className="py-2 pr-2">Size</th>
                <th className="py-2 pr-2">Color</th>
                <th className="py-2 pr-2">Price Override</th>
                <th className="py-2 pr-2">Stock</th>
                <th className="py-2 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {variants.map((v) => (
                <tr key={v.id}>
                  <td className="py-2.5 pr-2" colSpan={5}>
                    <form
                      action={updateVariantAction}
                      className="flex flex-wrap items-center gap-2"
                    >
                      <input type="hidden" name="variantId" value={v.id} />
                      <input type="hidden" name="productId" value={productId} />
                      <input
                        type="text"
                        name="sku"
                        defaultValue={v.sku ?? ''}
                        placeholder="SKU"
                        className="w-32 rounded border border-neutral-300 px-2 py-1 font-mono text-xs"
                      />
                      <input
                        type="text"
                        name="size"
                        defaultValue={v.size ?? ''}
                        placeholder="Size"
                        className="w-24 rounded border border-neutral-300 px-2 py-1 text-sm"
                      />
                      <input
                        type="text"
                        name="color"
                        defaultValue={v.color ?? ''}
                        placeholder="Color"
                        className="w-28 rounded border border-neutral-300 px-2 py-1 text-sm"
                      />
                      <input
                        type="number"
                        name="price_override"
                        min={0}
                        step="0.01"
                        defaultValue={v.price_override ?? ''}
                        placeholder="Override"
                        className="w-28 rounded border border-neutral-300 px-2 py-1 text-sm"
                      />
                      <input
                        type="number"
                        name="stock"
                        min={0}
                        required
                        defaultValue={v.stock}
                        className="w-20 rounded border border-neutral-300 px-2 py-1 text-sm"
                      />
                      <button
                        type="submit"
                        className="rounded border border-neutral-300 px-2.5 py-1 text-xs font-semibold hover:bg-neutral-100"
                      >
                        Save
                      </button>
                    </form>
                  </td>
                  <td className="py-2.5 text-right">
                    <form action={deleteVariantAction}>
                      <input type="hidden" name="variantId" value={v.id} />
                      <input type="hidden" name="productId" value={productId} />
                      <button
                        type="submit"
                        className="rounded px-2 py-1 text-xs font-medium text-red-600 hover:bg-red-50"
                      >
                        Delete
                      </button>
                    </form>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Add Variant Form */}
      <form
        action={addAction}
        className="border-t border-neutral-100 pt-4 space-y-3"
      >
        <input type="hidden" name="productId" value={productId} />
        <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
          Add Variant
        </p>

        {state.error && (
          <p className="rounded bg-red-50 px-3 py-1.5 text-xs text-red-700">
            {state.error}
          </p>
        )}
        {state.success && (
          <p className="rounded bg-emerald-50 px-3 py-1.5 text-xs text-emerald-700">
            {state.success}
          </p>
        )}

        <div className="grid gap-3 sm:grid-cols-6 sm:items-end">
          <div>
            <label className="block text-xs text-neutral-600">SKU</label>
            <input
              type="text"
              name="sku"
              placeholder="JKT-L-BLK"
              className="mt-1 w-full rounded-lg border border-neutral-300 px-2.5 py-1.5 font-mono text-xs"
            />
          </div>
          <div>
            <label className="block text-xs text-neutral-600">Size</label>
            <input
              type="text"
              name="size"
              placeholder="M, L, 34..."
              className="mt-1 w-full rounded-lg border border-neutral-300 px-2.5 py-1.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs text-neutral-600">Color</label>
            <input
              type="text"
              name="color"
              placeholder="Black"
              className="mt-1 w-full rounded-lg border border-neutral-300 px-2.5 py-1.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs text-neutral-600">
              Price Override
            </label>
            <input
              type="number"
              name="price_override"
              min={0}
              step="0.01"
              placeholder="Optional"
              className="mt-1 w-full rounded-lg border border-neutral-300 px-2.5 py-1.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs text-neutral-600">Stock *</label>
            <input
              type="number"
              name="stock"
              min={0}
              required
              defaultValue={10}
              className="mt-1 w-full rounded-lg border border-neutral-300 px-2.5 py-1.5 text-sm"
            />
          </div>
          <button
            type="submit"
            disabled={pending}
            className="rounded-lg bg-brand-espresso px-4 py-2 text-xs font-semibold text-white hover:bg-brand-cognac disabled:opacity-60"
          >
            {pending ? 'Adding...' : '+ Add Variant'}
          </button>
        </div>
      </form>
    </div>
  );
}
