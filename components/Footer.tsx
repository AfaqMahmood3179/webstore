import Image from 'next/image';
import Link from 'next/link';
import { STORE_CONFIG } from '@/lib/config';
import { getWebsiteContentMap } from '@/lib/cms';

export async function Footer() {
  const cms = await getWebsiteContentMap();
  const footerCms = cms.footer;
  const socialData = (cms.social?.data ?? {}) as Record<string,string>;
  const contactData = (cms.contact?.data ?? {}) as Record<string,string>;
  const copyright = typeof footerCms?.data?.copyright === 'string' && footerCms.data.copyright ? footerCms.data.copyright : STORE_CONFIG.name + '. All rights reserved.';
  const socialLinks = [{label:'Instagram',href:socialData.instagram},{label:'Facebook',href:socialData.facebook},{label:'LinkedIn',href:socialData.linkedin},{label:'WhatsApp',href:socialData.whatsapp}].filter((s)=>Boolean(s.href));
  return (
    <footer className="mt-24 border-t border-[#d6b18a]/15 bg-[#100e0c] px-5 pb-24 pt-14 md:pb-8">
      <div className="mx-auto max-w-[1440px]">
        <div className="grid gap-10 md:grid-cols-[1.5fr_1fr_1fr_1fr]">
          <div className="max-w-sm">
            <Link href="/" className="flex items-center gap-3"><Image src="/images/logo.png" alt="" width={42} height={42} className="h-10 w-10 object-contain"/><span className="font-serif text-2xl font-semibold tracking-wide text-[#eee5da]">{footerCms?.title || STORE_CONFIG.name}</span></Link>
            <p className="mt-4 text-sm leading-7 text-[#a99d8e]">{footerCms?.body || 'Leather goods and apparel, developed with brands and buyers through custom manufacturing, private label and export coordination.'}</p>
            <p className="mt-5 text-[10px] uppercase tracking-[.2em] text-brand-tan">Pakistan · Worldwide supply</p>
            {socialLinks.length>0 && <div className="mt-5 flex flex-wrap gap-4">{socialLinks.map((s)=><a key={s.label} href={s.href} target="_blank" rel="noreferrer" className="text-xs text-[#b8aa98] transition hover:text-brand-tan">{s.label}</a>)}</div>}
          </div>
          <div><p className="eyebrow">Explore</p><ul className="mt-5 space-y-3 text-sm text-[#b8aa98]"><li><Link href="/shop" className="hover:text-white">All collections</Link></li><li><Link href="/category/leather-jackets" className="hover:text-white">Leather jackets</Link></li><li><Link href="/category/hand-bags" className="hover:text-white">Bags & accessories</Link></li><li><Link href="/customize" className="hover:text-white">Custom design studio</Link></li></ul></div>
          <div><p className="eyebrow">For business</p><ul className="mt-5 space-y-3 text-sm text-[#b8aa98]"><li><Link href="/services" className="hover:text-white">OEM & private label</Link></li><li><Link href="/inquiry" className="hover:text-white">B2B partnership</Link></li><li><Link href="/rfq" className="hover:text-white">Request a quotation</Link></li><li><Link href="/about" className="hover:text-white">Manufacturing & craft</Link></li></ul></div>
          <div><p className="eyebrow">Get in touch</p><ul className="mt-5 space-y-3 text-sm text-[#b8aa98]"><li><Link href="/contact" className="hover:text-white">Contact us</Link></li><li><Link href="/account" className="hover:text-white">My account</Link></li><li><Link href="/cart" className="hover:text-white">Shopping bag</Link></li>{contactData.email && <li className="break-all text-xs text-brand-tan"><a href={`mailto:${contactData.email}`} className="hover:text-white">{contactData.email}</a></li>}{contactData.phone && <li className="text-xs text-[#b8aa98]"><a href={`tel:${contactData.phone.replace(/[^\d+]/g, '')}`} className="hover:text-white">{contactData.phone}</a></li>}</ul></div>
        </div>
        <div className="mt-14 flex flex-col justify-between gap-3 border-t border-white/10 pt-5 text-[10px] uppercase tracking-[.14em] text-[#81776c] sm:flex-row"><span>© {new Date().getFullYear()} {copyright}</span><span>Made with care. Built for brands.</span></div>
      </div>
    </footer>
  );
}
