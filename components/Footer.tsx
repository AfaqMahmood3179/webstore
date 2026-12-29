import Image from 'next/image';
import Link from 'next/link';
import { Banknote, MapPin, ShieldCheck, Truck } from 'lucide-react';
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
  const displayEmail = contactData.email || 'hello@hideandwear.com';
  const locationText =
    contactData.address || 'Leather & Apparel Industrial Zone, Sialkot, Pakistan';

  const socialLinks = [
    { label: 'Instagram', href: socialData.instagram || 'https://instagram.com' },
    { label: 'Facebook', href: socialData.facebook || 'https://facebook.com' },
    { label: 'LinkedIn', href: socialData.linkedin || 'https://linkedin.com' },
    { label: 'WhatsApp', href: socialData.whatsapp || 'https://wa.me/923079575055' },
  ];

  return (
    <footer className="mt-24 border-t border-[#CC9E4A]/20 bg-[#070709] px-4 pb-28 pt-14 md:pb-10">
      <div className="mx-auto max-w-7xl">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-4">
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
                <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-[#E0B866]">
                  Leather &middot; Fashion &middot; Lifestyle
                </p>
              </div>
            </div>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#D6CFC5]">
              {footerCms?.body ||
                'Full-grain leather outerwear, artisanal small leather goods, and private-label apparel crafted for discerning wardrobes and global retail houses.'}
            </p>
            <p className="mt-4 flex items-start gap-2 text-xs text-[#D6CFC5]">
              <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#E0B866]" />
              <span>{locationText}</span>
            </p>

            {/* Social Links */}
            <div className="mt-5 flex flex-wrap gap-2">
              {socialLinks.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-full border border-[#CC9E4A]/30 bg-[#18181C] px-3 py-1 text-[11px] font-semibold text-[#E0B866] transition hover:bg-[#CC9E4A] hover:text-[#0B0B0D]"
                >
                  {s.label}
                </a>
              ))}
            </div>
          </div>

          <div className="md:col-span-2">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#E0B866]">
              Collections
            </p>
            <ul className="mt-4 space-y-2.5 text-sm text-[#D6CFC5]">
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
                  Live AR Try-On
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#E0B866]">
              Policies
            </p>
            <ul className="mt-4 space-y-2.5 text-sm text-[#D6CFC5]">
              <li>
                <Link href="/shipping" className="transition hover:text-[#F7EBE0]">
                  Shipping Policy
                </Link>
              </li>
              <li>
                <Link href="/returns" className="transition hover:text-[#F7EBE0]">
                  Returns &amp; Exchanges
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="transition hover:text-[#F7EBE0]">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="transition hover:text-[#F7EBE0]">
                  Terms of Service
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#E0B866]">
              Bespoke &amp; B2B
            </p>
            <ul className="mt-4 space-y-2.5 text-sm text-[#D6CFC5]">
              <li>
                <Link href="/inquiry" className="transition hover:text-[#F7EBE0]">
                  Wholesale Inquiry
                </Link>
              </li>
              <li>
                <Link href="/rfq" className="transition hover:text-[#F7EBE0]">
                  Request Quotation
                </Link>
              </li>
              <li>
                <Link href="/services" className="transition hover:text-[#F7EBE0]">
                  Private Label OEM
                </Link>
              </li>
              <li>
                <Link href="/about" className="transition hover:text-[#F7EBE0]">
                  Tannery &amp; Craft
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#E0B866]">
              Client Care
            </p>
            <ul className="mt-4 space-y-2.5 text-sm text-[#D6CFC5]">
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
              <li className="break-all pt-1 text-xs">
                <a
                  href={`mailto:${displayEmail}`}
                  className="font-semibold text-[#E0B866] transition hover:text-[#F7EBE0]"
                >
                  {displayEmail}
                </a>
              </li>
              <li className="text-xs">
                <a
                  href="mailto:hello@hideandwear.com"
                  className="text-[#D6CFC5] transition hover:text-[#F7EBE0]"
                >
                  hello@hideandwear.com
                </a>
              </li>
              {contactData.phone && (
                <li className="text-xs">
                  <a
                    href={`tel:${contactData.phone.replace(/[^\d+]/g, '')}`}
                    className="text-[#D6CFC5] transition hover:text-[#F7EBE0]"
                  >
                    {contactData.phone}
                  </a>
                </li>
              )}
            </ul>
          </div>
        </div>

        {/* Trust & Payment/COD Badges */}
        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.08] pt-6">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#CC9E4A]/25 bg-[#121215] px-3 py-1 text-[11px] font-medium text-[#F7EBE0]">
              <Banknote className="h-3.5 w-3.5 text-[#E0B866]" />
              Cash on Delivery (COD)
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#CC9E4A]/25 bg-[#121215] px-3 py-1 text-[11px] font-medium text-[#F7EBE0]">
              <ShieldCheck className="h-3.5 w-3.5 text-[#E0B866]" />
              Bank Transfer &amp; B2B Invoice
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#CC9E4A]/25 bg-[#121215] px-3 py-1 text-[11px] font-medium text-[#F7EBE0]">
              <Truck className="h-3.5 w-3.5 text-[#E0B866]" />
              Worldwide Export Dispatch
            </span>
          </div>

          <div className="text-[11px] uppercase tracking-[0.14em] text-[#D6CFC5]">
            &copy; {new Date().getFullYear()} {copyright}
          </div>
        </div>
      </div>
    </footer>
  );
}
