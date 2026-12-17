import Image from 'next/image';
import Link from 'next/link';
import { ShieldCheck, User } from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import { STORE_CONFIG, isSupabaseConfigured } from '@/lib/config';
import { CartBadge } from '@/components/CartBadge';
import { logoutAction } from '@/app/(auth)/actions';

export async function Navbar() {
  let user: { id: string } | null = null;
  let isAdmin = false;
  if (isSupabaseConfigured()) {
    try {
      const supabase = await createClient();
      const { data: { user: authUser } } = await supabase.auth.getUser();
      user = authUser;
      if (user) {
        const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single();
        isAdmin = profile?.role === 'admin';
      }
    } catch { /* Keep public navigation available if auth is unavailable. */ }
  }
  const navLinks = [
    { href:'/shop', label:'Collections' },
    { href:'/category/leather-jackets', label:'Leather' },
    { href:'/category/hand-bags', label:'Bags' },
    { href:'/customize', label:'Design Studio' },
    { href:'/about', label:'Our Craft' },
  ];
  return (
    <header className="sticky top-0 z-40 border-b border-[#d6b18a]/10 bg-[#171411]/90 px-4 backdrop-blur-xl">
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 py-3">
        <Link href="/" className="flex shrink-0 items-center gap-2.5" aria-label={STORE_CONFIG.name + ' home'}>
          <Image src="/images/logo.png" alt="" width={36} height={36} priority className="h-9 w-9 object-contain" />
          <span className="font-serif text-xl font-semibold tracking-[.04em] text-[#f0e7dc]">{STORE_CONFIG.name}</span>
        </Link>
        <nav aria-label="Main navigation" className="hidden items-center gap-7 lg:flex">
          {navLinks.map((item) => <Link key={item.href} href={item.href} className="text-[11px] font-medium uppercase tracking-[.16em] text-[#c8beb2] transition hover:text-brand-tan">{item.label}</Link>)}
        </nav>
        <div className="flex shrink-0 items-center gap-2">
          <Link href="/inquiry" className="hidden rounded-full border border-brand-tan/60 px-4 py-2 text-[10px] font-semibold uppercase tracking-[.14em] text-brand-tan transition hover:bg-brand-tan hover:text-[#171411] sm:inline-flex">Trade Enquiry</Link>
          {isAdmin && <Link href="/admin" className="inline-flex items-center gap-1 rounded-full bg-brand-cognac px-3 py-2 text-xs font-semibold text-white"><ShieldCheck className="h-3.5 w-3.5"/><span className="hidden sm:inline">Admin</span></Link>}
          <CartBadge />
          {user ? <div className="flex items-center gap-1"><Link href="/account" aria-label="Account" className="glass-pill p-2 text-white"><User className="h-4 w-4"/></Link><form action={logoutAction}><button type="submit" className="px-2 py-2 text-[11px] text-[#b8aa98] hover:text-white">Logout</button></form></div> : <Link href="/login" className="rounded-full bg-[#e9e0d4] px-4 py-2 text-[10px] font-bold uppercase tracking-[.12em] text-[#211b16] transition hover:bg-white">Sign in</Link>}
        </div>
      </div>
      <nav aria-label="Mobile navigation" className="mx-auto flex max-w-[1440px] gap-6 overflow-x-auto pb-3 lg:hidden">
        {navLinks.map((item) => <Link key={item.href} href={item.href} className="shrink-0 text-[10px] font-medium uppercase tracking-[.14em] text-[#c8beb2]">{item.label}</Link>)}
        <Link href="/rfq" className="shrink-0 text-[10px] font-semibold uppercase tracking-[.14em] text-brand-tan">Request a quote</Link>
      </nav>
    </header>
  );
}
