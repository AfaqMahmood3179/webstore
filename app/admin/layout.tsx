import Image from 'next/image';
import Link from 'next/link';
import {
  LayoutDashboard,
  Package,
  FolderTree,
  ShoppingCart,
  Store,
} from 'lucide-react';
import { requireAdmin } from '@/lib/auth/admin';
import { STORE_CONFIG } from '@/lib/config';
import { logoutAction } from '@/app/(auth)/actions';

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { profile } = await requireAdmin();

  return (
    <div className="min-h-screen bg-neutral-50 text-neutral-900">
      <header className="border-b border-neutral-200 bg-brand-espresso text-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5">
          <div className="flex items-center gap-3">
            <Link href="/admin" className="flex items-center gap-2 font-serif text-lg font-bold">
              <Image
                src="/images/logo.png"
                alt={`${STORE_CONFIG.name} logo`}
                width={28}
                height={28}
                className="h-7 w-7 object-contain"
              />
              <span>{STORE_CONFIG.name} Admin</span>
            </Link>
            <span className="hidden rounded bg-white/15 px-2 py-0.5 text-xs sm:inline">
              {profile.full_name || 'Admin'}
            </span>
          </div>

          <div className="flex items-center gap-3 text-xs font-medium">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/25 px-3 py-1.5 hover:bg-white/10"
            >
              <Store className="h-3.5 w-3.5" />
              View Store
            </Link>
            <form action={logoutAction}>
              <button
                type="submit"
                className="rounded-lg bg-white/10 px-3 py-1.5 hover:bg-white/20"
              >
                Logout
              </button>
            </form>
          </div>
        </div>

        <nav className="mx-auto flex max-w-7xl gap-1 overflow-x-auto border-t border-white/10 px-4 py-2 text-xs font-semibold">
          <Link
            href="/admin"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 hover:bg-white/10"
          >
            <LayoutDashboard className="h-3.5 w-3.5" />
            Dashboard
          </Link>
          <Link
            href="/admin/products"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 hover:bg-white/10"
          >
            <Package className="h-3.5 w-3.5" />
            Products
          </Link>
          <Link
            href="/admin/categories"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 hover:bg-white/10"
          >
            <FolderTree className="h-3.5 w-3.5" />
            Categories
          </Link>
          <Link
            href="/admin/orders"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 hover:bg-white/10"
          >
            <ShoppingCart className="h-3.5 w-3.5" />
            Orders
          </Link>
        </nav>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8">{children}</main>
    </div>
  );
}
