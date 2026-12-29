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
    <footer className="mt-24 border-t border-[#CC9E4A]/20 bg-[#070709] px-4 pb-24 pt-14 md:pb-10">
      <div className="mx-auto max-w-7xl">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <div className="flex items-center gap-3">
              <Image
                src="/images/logo.jpg"
                alt={`${STORE_CONFIG.name} logo`}
                width={64}
                height={42}
                className="h-11 w-16 rounded-md border border-[#CC9E4A]/30 object-cover"
              />
              <div>
                <p className="font-serif text-2xl font-semibold tracking-wide text-[#F7EBE0]">
                  {footerCms?.title || STORE_CONFIG.name}
                </p>
                <p className="text-[10px] uppercase tracking-[0.24em] text-[#CC9E4A]">
                  Leather &middot; Fashion &middot; Lifestyle
                </p>
              </div>
            </div>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#C7BCB0]">
              {footerCms?.body ||
                'Full-grain leather outerwear, artisanal small leather goods, and private-label apparel crafted for discerning wardrobes and global retail houses.'}
            </p>
            {socialLinks.length > 0 && (
              <div className="mt-5 flex flex-wrap gap-2">
                {socialLinks.map((s) => (
                  <a
                    key={s.label}
                    href={s.href}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-full border border-[#CC9E4A]/25 bg-[#18181C]/90 px-3 py-1 text-[11px] font-medium text-[#CC9E4A] transition hover:bg-[#CC9E4A] hover:text-[#0B0B0D]"
                  >
                    {s.label}
                  </a>
                ))}
              </div>
            )}
          </div>

          <div className="md:col-span-2">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#CC9E4A]">
              Collections
            </p>
            <ul className="mt-4 space-y-2.5 text-sm text-[#C7BCB0]">
              <li>
                <Link href="/shop" className="transition hover:text-[#F7EBE0]">
                  All Pieces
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
                  Bags &amp; Totes
                </Link>
              </li>
              <li>
                <Link
                  href="/category/wallets"
                  className="transition hover:text-[#F7EBE0]"
                >
                  Wallets &amp; Belts
                </Link>
              </li>
              <li>
                <Link href="/try-on" className="transition hover:text-[#F7EBE0]">
                  Virtual Try-On
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#CC9E4A]">
              Bespoke &amp; Trade
            </p>
            <ul className="mt-4 space-y-2.5 text-sm text-[#C7BCB0]">
              <li>
                <Link href="/inquiry" className="transition hover:text-[#F7EBE0]">
                  Wholesale &amp; B2B Inquiry
                </Link>
              </li>
              <li>
                <Link href="/rfq" className="transition hover:text-[#F7EBE0]">
                  Request for Quotation
                </Link>
              </li>
              <li>
                <Link href="/services" className="transition hover:text-[#F7EBE0]">
                  Private Label &amp; OEM
                </Link>
              </li>
              <li>
                <Link href="/about" className="transition hover:text-[#F7EBE0]">
                  Our Tannery &amp; Craft
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#CC9E4A]">
              Client Care
            </p>
            <ul className="mt-4 space-y-2.5 text-sm text-[#C7BCB0]">
              <li>
                <Link href="/contact" className="transition hover:text-[#F7EBE0]">
                  Contact Concierge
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
                <li className="break-all pt-1 text-xs">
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

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-white/[0.08] pt-6 text-[11px] uppercase tracking-[0.16em] text-[#C7BCB0]/70 sm:flex-row">
          <span>
            &copy; {new Date().getFullYear()} {copyright}
          </span>
          <span className="text-[#CC9E4A]/80">
            Handcrafted Full-Grain Leather &middot; Worldwide Dispatch
          </span>
        </div>
      </div>
    </footer>
  );
}
