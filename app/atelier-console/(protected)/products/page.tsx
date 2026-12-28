import type { Metadata } from 'next';
import Link from 'next/link';
import { requireProductAdmin } from '@/lib/auth/admin';
import { formatPrice } from '@/lib/config';
import { getLocalProducts } from '@/lib/local-catalog';
import type { ProductWithRelations } from '@/lib/supabase/types';
import {
  deleteProductAction,
  toggleProductActiveAction,
} from '@/app/atelier-console/(protected)/products/actions';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Admin — Products',
};

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const params = await searchParams;
  const search = params.q?.trim() ?? '';
  const { supabase, isLocal } = await requireProductAdmin();

  let products: ProductWithRelations[] = [];

  if (isLocal || !supabase) {
    products = await getLocalProducts({ includeInactive: true, search });
  } else {
    let query = supabase
      .from('products')
      .select('*, category:categories(name), variants:product_variants(stock)')
      .order('created_at', { ascending: false });

    if (search) {
      query = query.ilike('name', `%${search}%`);
    }

    const { data } = await query;
    products = (data ?? []) as ProductWithRelations[];
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-serif text-2xl font-bold text-brand-espresso sm:text-3xl">
          Products
        </h1>
        <Link
          href="/atelier-console/products/new"
          className="rounded-xl bg-[#1D4ED8] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#3B82F6]"
        >
          + Add Product
        </Link>
      </div>

      {/* Search */}
      <form method="GET" className="flex gap-2">
        <input
          type="text"
          name="q"
          defaultValue={search}
          placeholder="Search products by name..."
          className="w-full max-w-sm rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm"
        />
        <button
          type="submit"
          className="rounded-lg bg-brand-espresso px-4 py-2 text-xs font-semibold text-white hover:bg-brand-cognac"
        >
          Search
        </button>
        {search && (
          <Link
            href="/atelier-console/products"
            className="rounded-lg border border-neutral-300 bg-white px-3 py-2 text-xs font-medium text-neutral-600"
          >
            Clear
          </Link>
        )}
      </form>

      <div className="rounded-2xl border border-neutral-200 bg-white p-6">
        {products.length === 0 ? (
          <p className="text-sm text-neutral-500">No products found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-neutral-200 text-xs uppercase text-neutral-500">
                <tr>
                  <th className="py-2 pr-4">Product</th>
                  <th className="py-2 pr-4">Category</th>
                  <th className="py-2 pr-4">Type</th>
                  <th className="py-2 pr-4">Price</th>
                  <th className="py-2 pr-4">Total Stock</th>
                  <th className="py-2 pr-4">Active</th>
                  <th className="py-2 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {products.map((p) => {
                  const totalStock = (p.variants ?? []).reduce(
                    (sum, v) => sum + v.stock,
                    0
                  );
                  return (
                    <tr key={p.id} className="hover:bg-neutral-50">
                      <td className="py-3 pr-4">
                        <Link
                          href={`/atelier-console/products/${p.id}`}
                          className="font-semibold text-brand-espresso hover:text-brand-cognac hover:underline"
                        >
                          {p.name}
                        </Link>
                        <p className="font-mono text-xs text-neutral-400">{p.slug}</p>
                      </td>
                      <td className="py-3 pr-4 text-neutral-600">
                        {p.category?.name ?? '—'}
                      </td>
                      <td className="py-3 pr-4 capitalize">{p.product_type}</td>
                      <td className="py-3 pr-4 font-semibold">
                        {formatPrice(p.base_price)}
                      </td>
                      <td className="py-3 pr-4">{totalStock}</td>
                      <td className="py-3 pr-4">
                        <form action={toggleProductActiveAction}>
                          <input type="hidden" name="id" value={p.id} />
                          <input
                            type="hidden"
                            name="nextActive"
                            value={String(!p.is_active)}
                          />
                          <button
                            type="submit"
                            className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                              p.is_active
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-neutral-200 text-neutral-600'
                            }`}
                          >
                            {p.is_active ? 'Active' : 'Hidden'}
                          </button>
                        </form>
                      </td>
                      <td className="py-3 text-right">
                        <div className="inline-flex items-center gap-2">
                          <Link
                            href={`/atelier-console/products/${p.id}`}
                            className="rounded border border-neutral-300 px-2.5 py-1 text-xs font-semibold hover:bg-neutral-100"
                          >
                            Edit
                          </Link>
                          <form action={deleteProductAction}>
                            <input type="hidden" name="id" value={p.id} />
                            <button
                              type="submit"
                              className="rounded px-2 py-1 text-xs font-medium text-red-600 hover:bg-red-50"
                            >
                              Delete
                            </button>
                          </form>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
