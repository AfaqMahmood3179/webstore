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
              <p className="font-serif text-2xl font-bold text-[#F5F3EF]">
                {footerCms?.title || STORE_CONFIG.name}
              </p>
            </div>
            <p className="mt-2 text-sm text-[#A19D96]">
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
                    className="glass-pill px-2.5 py-1 text-[11px] font-semibold text-[#E2C792] hover:bg-[#C9A46C]/15"
                  >
                    {s.label}
                  </a>
                ))}
              </div>
            )}
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#E2C792]">
              Shop
            </p>
            <ul className="mt-3 space-y-2 text-sm text-[#A19D96]">
              <li>
                <Link href="/shop" className="transition hover:text-[#F5F3EF]">
                  All Products
                </Link>
              </li>
              <li>
                <Link
                  href="/category/leather-jackets"
                  className="transition hover:text-[#F5F3EF]"
                >
                  Leather Jackets
                </Link>
              </li>
              <li>
                <Link
                  href="/category/hand-bags"
                  className="transition hover:text-[#F5F3EF]"
                >
                  Hand &amp; Women Bags
                </Link>
              </li>
              <li>
                <Link href="/try-on" className="transition hover:text-[#F5F3EF]">
                  Photo Try-On Studio
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#E2C792]">
              B2B &amp; Trade
            </p>
            <ul className="mt-3 space-y-2 text-sm text-[#A19D96]">
              <li>
                <Link href="/inquiry" className="transition hover:text-[#F5F3EF]">
                  Submit B2B Inquiry
                </Link>
              </li>
              <li>
                <Link href="/rfq" className="transition hover:text-[#F5F3EF]">
                  Request for Quotation (RFQ)
                </Link>
              </li>
              <li>
                <Link href="/services" className="transition hover:text-[#F5F3EF]">
                  OEM &amp; Services
                </Link>
              </li>
              <li>
                <Link href="/about" className="transition hover:text-[#F5F3EF]">
                  About &amp; Manufacturing
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#E2C792]">
              Customer Care
            </p>
            <ul className="mt-3 space-y-2 text-sm text-[#A19D96]">
              <li>
                <Link href="/contact" className="transition hover:text-[#F5F3EF]">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link href="/account" className="transition hover:text-[#F5F3EF]">
                  My Orders
                </Link>
              </li>
              <li>
                <Link href="/cart" className="transition hover:text-[#F5F3EF]">
                  Shopping Bag
                </Link>
              </li>
              {contactData.email && (
                <li className="break-all text-xs">
                  <a
                    href={`mailto:${contactData.email}`}
                    className="font-medium text-[#E2C792] transition hover:text-[#F5F3EF]"
                  >
                    {contactData.email}
                  </a>
                </li>
              )}
              {contactData.phone && (
                <li className="text-xs">
                  <a
                    href={`tel:${contactData.phone.replace(/[^\d+]/g, '')}`}
                    className="text-[#A19D96] transition hover:text-[#F5F3EF]"
                  >
                    {contactData.phone}
                  </a>
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="border-t border-white/[0.08] py-4 text-center text-xs text-[#A19D96]">
          &copy; {new Date().getFullYear()} {copyright}
        </div>
      </div>
    </footer>
  );
}
