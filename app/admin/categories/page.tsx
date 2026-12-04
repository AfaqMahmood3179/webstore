import type { Metadata } from 'next';
import { requireAdmin } from '@/lib/auth/admin';
import type { Category } from '@/lib/supabase/types';
import { CategoryManager } from '@/components/admin/CategoryManager';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Admin — Categories',
};

export default async function AdminCategoriesPage() {
  const { supabase } = await requireAdmin();

  const { data } = await supabase
    .from('categories')
    .select('*')
    .order('sort_order', { ascending: true })
    .order('name', { ascending: true });

  const categories = (data ?? []) as Category[];

  return (
    <div>
      <h1 className="mb-6 font-serif text-2xl font-bold text-brand-espresso sm:text-3xl">
        Categories
      </h1>
      <CategoryManager categories={categories} />
    </div>
  );
}
