'use client';

import { useActionState } from 'react';
import {
  createCategoryAction,
  deleteCategoryAction,
  toggleCategoryActiveAction,
  updateCategoryAction,
  type AdminActionState,
} from '@/app/atelier-console/(protected)/categories/actions';
import type { Category } from '@/lib/supabase/types';

const initialState: AdminActionState = {};

export function CategoryManager({ categories }: { categories: Category[] }) {
  const [state, createAction, pending] = useActionState(
    createCategoryAction,
    initialState
  );

  return (
    <div className="space-y-8">
      {/* Create Form */}
      <form
        action={createAction}
        className="rounded-2xl border border-neutral-200 bg-white p-6"
      >
        <h2 className="font-serif text-lg font-bold text-brand-espresso">
          Add New Category
        </h2>

        {state.error && (
          <div className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
            {state.error}
          </div>
        )}
        {state.success && (
          <div className="mt-3 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
            {state.success}
          </div>
        )}

        <div className="mt-4 grid gap-4 sm:grid-cols-4 sm:items-end">
          <div>
            <label className="block text-xs font-medium text-neutral-600">
              Name *
            </label>
            <input
              type="text"
              name="name"
              required
              placeholder="e.g. Leather Boots"
              className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-neutral-600">
              Slug (auto if blank)
            </label>
            <input
              type="text"
              name="slug"
              placeholder="leather-boots"
              className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-neutral-600">
              Sort Order
            </label>
            <input
              type="number"
              name="sort_order"
              min={0}
              defaultValue={categories.length + 1}
              className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
            />
          </div>
          <div className="flex items-center justify-between gap-3">
            <label className="inline-flex items-center gap-2 text-sm">
              <input type="checkbox" name="is_active" defaultChecked />
              Active
            </label>
            <button
              type="submit"
              disabled={pending}
              className="rounded-lg bg-brand-espresso px-4 py-2 text-sm font-semibold text-white hover:bg-brand-cognac disabled:opacity-60"
            >
              {pending ? 'Adding...' : 'Add'}
            </button>
          </div>
        </div>
      </form>

      {/* Categories Table */}
      <div className="rounded-2xl border border-neutral-200 bg-white p-6">
        <h2 className="font-serif text-lg font-bold text-brand-espresso">
          Categories ({categories.length})
        </h2>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-neutral-200 text-xs uppercase text-neutral-500">
              <tr>
                <th className="py-2 pr-3">Name</th>
                <th className="py-2 pr-3">Slug</th>
                <th className="py-2 pr-3">Order</th>
                <th className="py-2 pr-3">Status</th>
                <th className="py-2 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {categories.map((cat) => (
                <tr key={cat.id}>
                  <td className="py-3 pr-3" colSpan={3}>
                    <form
                      action={updateCategoryAction}
                      className="flex flex-wrap items-center gap-2"
                    >
                      <input type="hidden" name="id" value={cat.id} />
                      <input
                        type="hidden"
                        name="is_active"
                        value={String(cat.is_active)}
                      />
                      <input
                        type="text"
                        name="name"
                        defaultValue={cat.name}
                        required
                        className="w-40 rounded border border-neutral-300 px-2 py-1 text-sm"
                      />
                      <input
                        type="text"
                        name="slug"
                        defaultValue={cat.slug}
                        required
                        className="w-40 rounded border border-neutral-300 px-2 py-1 font-mono text-xs"
                      />
                      <input
                        type="number"
                        name="sort_order"
                        min={0}
                        defaultValue={cat.sort_order}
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
                  <td className="py-3 pr-3">
                    <form action={toggleCategoryActiveAction}>
                      <input type="hidden" name="id" value={cat.id} />
                      <input
                        type="hidden"
                        name="nextActive"
                        value={String(!cat.is_active)}
                      />
                      <button
                        type="submit"
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          cat.is_active
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-neutral-200 text-neutral-600'
                        }`}
                      >
                        {cat.is_active ? 'Active' : 'Inactive'}
                      </button>
                    </form>
                  </td>
                  <td className="py-3 text-right">
                    <form action={deleteCategoryAction}>
                      <input type="hidden" name="id" value={cat.id} />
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
      </div>
    </div>
  );
}
