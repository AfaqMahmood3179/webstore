import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/config';
import { CheckoutClient } from '@/components/shop/CheckoutClient';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Checkout',
  description: 'Complete your Cash on Delivery order.',
};

export default async function CheckoutPage() {
  if (!isSupabaseConfigured()) {
    redirect('/login?redirect=/checkout');
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login?redirect=/checkout');
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name, phone')
    .eq('id', user.id)
    .single();

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="mb-6 font-serif text-3xl font-bold text-brand-espresso">
        Checkout
      </h1>
      <CheckoutClient
        defaultName={profile?.full_name ?? ''}
        defaultPhone={profile?.phone ?? ''}
      />
    </div>
  );
}
