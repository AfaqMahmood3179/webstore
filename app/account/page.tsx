import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { formatPrice, isSupabaseConfigured } from '@/lib/config';
import type { Order, Profile } from '@/lib/supabase/types';
import { ProfileForm } from '@/components/account/ProfileForm';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'My Account',
  description: 'View your order history and update your profile.',
};

const STATUS_BADGE: Record<string, string> = {
  pending: 'bg-amber-100 text-amber-800',
  confirmed: 'bg-blue-100 text-blue-800',
  shipped: 'bg-indigo-100 text-indigo-800',
  delivered: 'bg-emerald-100 text-emerald-800',
  cancelled: 'bg-red-100 text-red-800',
};

export default async function AccountPage() {
  if (!isSupabaseConfigured()) {
    redirect('/login?redirect=/account');
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login?redirect=/account');
  }

  const [{ data: profileData }, { data: ordersData }] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', user.id).single(),
    supabase
      .from('orders')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false }),
  ]);

  const profile = profileData as Profile | null;
  const orders = (ordersData ?? []) as Order[];

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="font-serif text-3xl font-bold text-[#F5F3EF]">
        My Account
      </h1>

      <div className="mt-6 grid gap-8 lg:grid-cols-3">
        {/* Profile */}
        <div className="glass-panel h-fit p-6">
          <h2 className="font-serif text-xl font-bold text-[#F5F3EF]">
            Profile
          </h2>
          <ProfileForm
            email={user.email ?? ''}
            fullName={profile?.full_name ?? ''}
            phone={profile?.phone ?? ''}
          />
        </div>

        {/* Orders */}
        <div className="lg:col-span-2">
          <div className="glass-panel p-6">
            <h2 className="font-serif text-xl font-bold text-[#F5F3EF]">
              My Orders
            </h2>

            {orders.length === 0 ? (
              <div className="glass-card mt-6 p-8 text-center text-sm text-slate-300">
                You haven&apos;t placed any orders yet.{' '}
                <Link href="/shop" className="font-semibold text-brand-amber underline">
                  Start shopping
                </Link>
              </div>
            ) : (
              <div className="mt-4 divide-y divide-white/10">
                {orders.map((order) => (
                  <Link
                    key={order.id}
                    href={`/account/orders/${order.id}`}
                    className="flex flex-wrap items-center justify-between gap-4 rounded-xl px-3 py-4 transition hover:bg-white/[0.1]/[0.06]"
                  >
                    <div>
                      <p className="font-mono text-sm font-semibold text-[#F5F3EF]">
                        Order #{order.id.slice(0, 8).toUpperCase()}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-400">
                        {new Date(order.created_at).toLocaleDateString('en-PK', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                        })}{' '}
                        &middot; {order.shipping_city}
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
                          STATUS_BADGE[order.status] ?? 'bg-white/10 text-slate-200'
                        }`}
                      >
                        {order.status}
                      </span>
                      <span className="text-sm font-bold text-brand-amber">
                        {formatPrice(order.total)}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}