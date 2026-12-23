import type { Metadata } from 'next';
import { Clock, Mail, MapPin, Phone } from 'lucide-react';
import { getWebsiteContentMap } from '@/lib/cms';
import { ContactForm } from '@/components/shop/ContactForm';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Contact Us',
  description: 'Contact Hide and Wear for retail support or B2B trade inquiries.',
};

export default async function ContactPage() {
  const cms = await getWebsiteContentMap();
  const contact = cms.contact;
  const info = contact.data as {
    email?: string;
    phone?: string;
    whatsapp?: string;
    address?: string;
    hours?: string;
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="mb-8">
        <span className="glass-pill inline-block px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-brand-tan">
          {contact.subtitle || 'Support & Trade Desk'}
        </span>
        <h1 className="mt-2 font-serif text-3xl font-bold text-[#0F172A] sm:text-4xl">
          {contact.title || 'Get in Touch'}
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-[#475569]">{contact.body}</p>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-4">
          <div className="glass-panel space-y-4 p-6 text-sm">
            {info.email && (
              <div className="flex items-start gap-3">
                <Mail className="mt-0.5 h-4 w-4 text-brand-amber" />
                <div>
                  <p className="text-xs font-semibold uppercase text-[#475569]">
                    Email
                  </p>
                  <a
                    href={`mailto:${info.email}`}
                    className="text-[#0F172A] transition hover:text-[#1D4ED8]"
                  >
                    {info.email}
                  </a>
                </div>
              </div>
            )}
            {info.phone && (
              <div className="flex items-start gap-3">
                <Phone className="mt-0.5 h-4 w-4 text-brand-amber" />
                <div>
                  <p className="text-xs font-semibold uppercase text-[#475569]">
                    Phone / WhatsApp
                  </p>
                  <a
                    href={`tel:${info.phone.replace(/[^\d+]/g, '')}`}
                    className="text-[#0F172A] transition hover:text-[#1D4ED8]"
                  >
                    {info.phone}
                  </a>
                </div>
              </div>
            )}
            {info.address && (
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 text-brand-amber" />
                <div>
                  <p className="text-xs font-semibold uppercase text-[#475569]">
                    Address
                  </p>
                  <p className="text-[#0F172A]">{info.address}</p>
                </div>
              </div>
            )}
            {info.hours && (
              <div className="flex items-start gap-3">
                <Clock className="mt-0.5 h-4 w-4 text-brand-amber" />
                <div>
                  <p className="text-xs font-semibold uppercase text-[#475569]">
                    Working Hours
                  </p>
                  <p className="text-[#0F172A]">{info.hours}</p>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-8">
          <ContactForm />
        </div>
      </div>
    </div>
  );
}