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
              <p className="font-serif text-2xl font-bold text-[#0F172A]">
                {footerCms?.title || STORE_CONFIG.name}
              </p>
            </div>
            <p className="mt-2 text-sm text-[#475569]">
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
                    className="glass-pill px-2.5 py-1 text-[11px] font-semibold text-[#1D4ED8] hover:bg-[#DBEAFE]"
                  >
                    {s.label}
                  </a>
                ))}
              </div>
            )}
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#1D4ED8]">
              Shop
            </p>
            <ul className="mt-3 space-y-2 text-sm text-[#475569]">
              <li>
                <Link href="/shop" className="transition hover:text-[#0F172A]">
                  All Products
                </Link>
              </li>
              <li>
                <Link
                  href="/category/leather-jackets"
                  className="transition hover:text-[#0F172A]"
                >
                  Leather Jackets
                </Link>
              </li>
              <li>
                <Link
                  href="/category/hand-bags"
                  className="transition hover:text-[#0F172A]"
                >
                  Hand &amp; Women Bags
                </Link>
              </li>
              <li>
                <Link href="/try-on" className="transition hover:text-[#0F172A]">
                  Photo Try-On Studio
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#1D4ED8]">
              B2B &amp; Trade
            </p>
            <ul className="mt-3 space-y-2 text-sm text-[#475569]">
              <li>
                <Link href="/inquiry" className="transition hover:text-[#0F172A]">
                  Submit B2B Inquiry
                </Link>
              </li>
              <li>
                <Link href="/rfq" className="transition hover:text-[#0F172A]">
                  Request for Quotation (RFQ)
                </Link>
              </li>
              <li>
                <Link href="/services" className="transition hover:text-[#0F172A]">
                  OEM &amp; Services
                </Link>
              </li>
              <li>
                <Link href="/about" className="transition hover:text-[#0F172A]">
                  About &amp; Manufacturing
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#1D4ED8]">
              Customer Care
            </p>
            <ul className="mt-3 space-y-2 text-sm text-[#475569]">
              <li>
                <Link href="/contact" className="transition hover:text-[#0F172A]">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link href="/account" className="transition hover:text-[#0F172A]">
                  My Orders
                </Link>
              </li>
              <li>
                <Link href="/cart" className="transition hover:text-[#0F172A]">
                  Shopping Bag
                </Link>
              </li>
              {contactData.email && (
                <li className="break-all text-xs">
                  <a
                    href={`mailto:${contactData.email}`}
                    className="font-medium text-[#1D4ED8] transition hover:text-[#0F172A]"
                  >
                    {contactData.email}
                  </a>
                </li>
              )}
              {contactData.phone && (
                <li className="text-xs">
                  <a
                    href={`tel:${contactData.phone.replace(/[^\d+]/g, '')}`}
                    className="text-[#475569] transition hover:text-[#0F172A]"
                  >
                    {contactData.phone}
                  </a>
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="border-t border-[#0F172A]/[0.08] py-4 text-center text-xs text-[#475569]">
          &copy; {new Date().getFullYear()} {copyright}
        </div>
      </div>
    </footer>
  );
}
