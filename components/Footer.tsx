import Image from 'next/image';
import Link from 'next/link';
import { STORE_CONFIG } from '@/lib/config';
import { getWebsiteContentMap } from '@/lib/cms';

export async function Footer() {
  const cms = await getWebsiteContentMap();
  const footerCms = cms.footer;
  const socialData = (cms.social?.data ?? {}) as Record<string, string>;
  const contactData = (cms.contact?.data ?? {}) as Record<string, string>;
  const copyright =
    typeof footerCms?.data?.copyright === 'string' && footerCms.data.copyright
      ? footerCms.data.copyright
      : `${STORE_CONFIG.name}. All rights reserved.`;

  const socialLinks = [
    { label: 'Instagram', href: socialData.instagram },
    { label: 'Facebook', href: socialData.facebook },
    { label: 'LinkedIn', href: socialData.linkedin },
    { label: 'WhatsApp', href: socialData.whatsapp },
  ].filter((s) => Boolean(s.href));

  return (
    <footer className="mt-20 px-4 pb-24 md:pb-8">
      <div className="glass-panel mx-auto max-w-6xl overflow-hidden">
        <div className="grid gap-8 px-6 py-10 sm:grid-cols-4 sm:px-8">
          <div>
            <div className="flex items-center gap-2.5">
              <Image
                src="/images/logo.png"
                alt={`${STORE_CONFIG.name} logo`}
                width={38}
                height={38}
                className="h-9 w-9 object-contain"
              />
              <p className="font-serif text-xl font-bold text-white">
                {footerCms?.title || STORE_CONFIG.name}
              </p>
            </div>
            <p className="mt-2 text-sm text-slate-300/80">
              {footerCms?.body || STORE_CONFIG.tagline}
            </p>
            {socialLinks.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {socialLinks.map((s) => (
                  <a
                    key={s.label}
                    href={s.href}
                    target="_blank"
                    rel="noreferrer"
                    className="glass-pill px-2.5 py-1 text-[11px] font-medium text-brand-tan hover:text-white"
                  >
                    {s.label}
                  </a>
                ))}
              </div>
            )}
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-brand-tan">
              Shop
            </p>
            <ul className="mt-3 space-y-2 text-sm text-slate-300">
              <li>
                <Link href="/shop" className="hover:text-white">
                  All Products
                </Link>
              </li>
              <li>
                <Link href="/category/leather-jackets" className="hover:text-white">
                  Leather Jackets
                </Link>
              </li>
              <li>
                <Link href="/category/hand-bags" className="hover:text-white">
                  Hand &amp; Women Bags
                </Link>
              </li>
              <li>
                <Link href="/try-on" className="hover:text-white">
                  Photo Try-On Studio
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-brand-tan">
              B2B &amp; Trade
            </p>
            <ul className="mt-3 space-y-2 text-sm text-slate-300">
              <li>
                <Link href="/inquiry" className="hover:text-white">
                  Submit B2B Inquiry
                </Link>
              </li>
              <li>
                <Link href="/rfq" className="hover:text-white">
                  Request for Quotation (RFQ)
                </Link>
              </li>
              <li>
                <Link href="/services" className="hover:text-white">
                  OEM &amp; Services
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-white">
                  About &amp; Manufacturing
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-brand-tan">
              Customer Care
            </p>
            <ul className="mt-3 space-y-2 text-sm text-slate-300">
              <li>
                <Link href="/contact" className="hover:text-white">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link href="/account" className="hover:text-white">
                  My Orders
                </Link>
              </li>
              <li>
                <Link href="/cart" className="hover:text-white">
                  Shopping Cart
                </Link>
              </li>
              {contactData.email && (
                <li className="text-xs text-slate-400">{contactData.email}</li>
              )}
            </ul>
          </div>
        </div>

        <div className="border-t border-white/10 py-4 text-center text-xs text-slate-400">
          &copy; {new Date().getFullYear()} {copyright}
        </div>
      </div>
    </footer>
  );
}
