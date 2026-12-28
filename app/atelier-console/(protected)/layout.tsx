import Image from 'next/image';
import Link from 'next/link';
import {
  Activity,
  Briefcase,
  FileSpreadsheet,
  FileText,
  FolderTree,
  Globe,
  Image as ImageIcon,
  LayoutDashboard,
  Mail,
  Package,
  Settings,
  ShoppingCart,
  Store,
  Users,
  UserCheck,
} from 'lucide-react';
import { requireProductAdmin } from '@/lib/auth/admin';
import { STORE_CONFIG } from '@/lib/config';
import { logoutAction } from '@/app/(auth)/actions';
import { atelierLogoutAction } from '@/app/atelier-console/login/actions';

const ADMIN_NAV = [
  { href: '/atelier-console', label: 'Overview', icon: LayoutDashboard },
  { href: '/atelier-console/products', label: 'Products', icon: Package },
  { href: '/atelier-console/categories', label: 'Categories', icon: FolderTree },
  { href: '/atelier-console/orders', label: 'Orders', icon: ShoppingCart },
  { href: '/atelier-console/inquiries', label: 'B2B Inquiries', icon: Briefcase },
  { href: '/atelier-console/rfqs', label: 'RFQs', icon: FileSpreadsheet },
  { href: '/atelier-console/buyers', label: 'Buyers / CRM', icon: Users },
  { href: '/atelier-console/quotations', label: 'Quotations', icon: FileText },
  { href: '/atelier-console/messages', label: 'Contact Messages', icon: Mail },
  { href: '/atelier-console/cms', label: 'Website Content', icon: Globe },
  { href: '/atelier-console/media', label: 'Media Library', icon: ImageIcon },
  { href: '/atelier-console/users', label: 'Admin Users', icon: UserCheck },
  { href: '/atelier-console/logs', label: 'Activity Logs', icon: Activity },
  { href: '/atelier-console/settings', label: 'Settings', icon: Settings },
];

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { profile, isLocal } = await requireProductAdmin();

  return (
    <div className="min-h-screen bg-neutral-50 text-neutral-900">
      <header className="border-b border-neutral-200 bg-brand-espresso text-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5">
          <div className="flex items-center gap-3">
            <Link
              href="/atelier-console"
              className="flex items-center gap-2 font-serif text-lg font-bold"
            >
              <Image
                src="/images/logo.jpg"
                alt={`${STORE_CONFIG.name} logo`}
                width={36}
                height={24}
                className="h-7 w-10 rounded object-cover"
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
            <form action={isLocal ? atelierLogoutAction : logoutAction}>
              <button
                type="submit"
                className="rounded-lg bg-white/10 px-3 py-1.5 hover:bg-white/20"
              >
                Logout
              </button>
            </form>
          </div>
        </div>

        {/* Mobile horizontal nav */}
        <nav className="mx-auto flex max-w-7xl gap-1 overflow-x-auto border-t border-white/10 px-4 py-2 text-xs font-semibold lg:hidden">
          {ADMIN_NAV.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 hover:bg-white/10"
              >
                <Icon className="h-3.5 w-3.5" />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </header>

      <div className="mx-auto flex max-w-7xl gap-6 px-4 py-6">
        {/* Desktop Sidebar */}
        <aside className="hidden w-56 shrink-0 lg:block">
          <nav className="sticky top-6 space-y-1 rounded-2xl border border-neutral-200 bg-white p-2.5 shadow-sm">
            {ADMIN_NAV.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-neutral-700 transition hover:bg-neutral-100 hover:text-brand-espresso"
                >
                  <Icon className="h-4 w-4 text-neutral-500" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </aside>

        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </div>
  );
}
