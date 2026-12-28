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
                src="/images/logo.jpg"
                alt={`${STORE_CONFIG.name} logo`}
                width={52}
                height={34}
                className="h-9 w-14 rounded-lg border border-[#CC9E4A]/30 object-cover"
              />
              <p className="font-serif text-2xl font-bold text-[#F7EBE0]">
                {footerCms?.title || STORE_CONFIG.name}
              </p>
            </div>
            <p className="mt-2 text-sm text-[#C7BCB0]">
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
                    className="glass-pill px-2.5 py-1 text-[11px] font-semibold text-[#CC9E4A] hover:bg-[#CC9E4A]/15"
                  >
                    {s.label}
                  </a>
                ))}
              </div>
            )}
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#CC9E4A]">
              Shop
            </p>
            <ul className="mt-3 space-y-2 text-sm text-[#C7BCB0]">
              <li>
                <Link href="/shop" className="transition hover:text-[#F7EBE0]">
                  All Products
                </Link>
              </li>
              <li>
                <Link
                  href="/category/leather-jackets"
                  className="transition hover:text-[#F7EBE0]"
                >
                  Leather Jackets
                </Link>
              </li>
              <li>
                <Link
                  href="/category/hand-bags"
                  className="transition hover:text-[#F7EBE0]"
                >
                  Hand &amp; Women Bags
                </Link>
              </li>
              <li>
                <Link href="/try-on" className="transition hover:text-[#F7EBE0]">
                  Photo Try-On Studio
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#CC9E4A]">
              B2B &amp; Trade
            </p>
            <ul className="mt-3 space-y-2 text-sm text-[#C7BCB0]">
              <li>
                <Link href="/inquiry" className="transition hover:text-[#F7EBE0]">
                  Submit B2B Inquiry
                </Link>
              </li>
              <li>
                <Link href="/rfq" className="transition hover:text-[#F7EBE0]">
                  Request for Quotation (RFQ)
                </Link>
              </li>
              <li>
                <Link href="/services" className="transition hover:text-[#F7EBE0]">
                  OEM &amp; Services
                </Link>
              </li>
              <li>
                <Link href="/about" className="transition hover:text-[#F7EBE0]">
                  About &amp; Manufacturing
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#CC9E4A]">
              Customer Care
            </p>
            <ul className="mt-3 space-y-2 text-sm text-[#C7BCB0]">
              <li>
                <Link href="/contact" className="transition hover:text-[#F7EBE0]">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link href="/account" className="transition hover:text-[#F7EBE0]">
                  My Orders
                </Link>
              </li>
              <li>
                <Link href="/cart" className="transition hover:text-[#F7EBE0]">
                  Shopping Bag
                </Link>
              </li>
              {contactData.email && (
                <li className="break-all text-xs">
                  <a
                    href={`mailto:${contactData.email}`}
                    className="font-medium text-[#CC9E4A] transition hover:text-[#F7EBE0]"
                  >
                    {contactData.email}
                  </a>
                </li>
              )}
              {contactData.phone && (
                <li className="text-xs">
                  <a
                    href={`tel:${contactData.phone.replace(/[^\d+]/g, '')}`}
                    className="text-[#C7BCB0] transition hover:text-[#F7EBE0]"
                  >
                    {contactData.phone}
                  </a>
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="border-t border-white/[0.08] py-4 text-center text-xs text-[#C7BCB0]">
          &copy; {new Date().getFullYear()} {copyright}
        </div>
      </div>
    </footer>
  );
}
