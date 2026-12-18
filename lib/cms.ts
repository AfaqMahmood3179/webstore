import { createClient } from '@/lib/supabase/server';
import { STORE_CONFIG, STORE_CONTACT, isSupabaseConfigured } from '@/lib/config';
import type { WebsiteContent } from '@/lib/supabase/types';

export interface CmsMap {
  [key: string]: {
    title: string;
    subtitle: string;
    body: string;
    data: Record<string, unknown>;
    is_published: boolean;
  };
}

const DEFAULT_CMS: CmsMap = {
  hero: {
    title: 'Crafted in Full-Grain Depth.',
    subtitle: 'Spatial Leather & Apparel Atelier',
    body: 'Inspect handcrafted leather jackets, wallets, belts, and bags in interactive 3D, or request private-label OEM manufacturing for global retail and corporate teams.',
    data: {
      primaryCtaLabel: 'Explore Drops',
      primaryCtaHref: '/shop',
      secondaryCtaLabel: 'Request B2B Quote',
      secondaryCtaHref: '/inquiry',
      bannerImageUrl: '',
    },
    is_published: true,
  },
  about: {
    title: 'Heritage Leather Craft Meets Export-Grade Apparel Manufacturing',
    subtitle: 'About Hide and Wear',
    body: 'Hide and Wear combines full-grain leather tanning and artisanal stitching with modern private-label apparel production.',
    data: {
      highlights: [
        'Full-grain cowhide, lambskin & vegetable-tanned hides',
        'Private-label OEM & custom branding support',
        'End-to-end sampling, bulk production & export logistics',
      ],
    },
    is_published: true,
  },
  services: {
    title: 'Retail & B2B Manufacturing Services',
    subtitle: 'From Sampling to Worldwide Fulfillment',
    body: 'Whether you are ordering one handcrafted jacket or launching a private-label outerwear line, our studio supports every stage.',
    data: {
      items: [
        {
          title: 'Private Label & OEM',
          description:
            'Custom patterns, hardware branding, woven labels, and bespoke leather finishes tailored to your brand.',
        },
        {
          title: 'Corporate & Team Uniforms',
          description:
            'Custom embroidered polos, hoodies, shirts, caps, and bags built for schools, clubs, and enterprises.',
        },
      ],
    },
    is_published: true,
  },
  manufacturing: {
    title: 'Manufacturing Capabilities',
    subtitle: 'Built for Quality & Scale',
    body: 'In-house pattern cutting, skiving, heavy-duty lockstitch assembly, embroidery, and final AQL quality audits.',
    data: {
      metrics: [
        { label: 'Quality Control', value: 'Multi-Stage AQL' },
        { label: 'Customization', value: 'OEM / Private Label' },
        { label: 'Product Lines', value: 'Leather & Apparel' },
        { label: 'Global Buyers', value: 'Export Ready' },
      ],
    },
    is_published: true,
  },
  faqs: {
    title: 'Frequently Asked Questions',
    subtitle: 'Retail & Wholesale',
    body: '',
    data: { items: [] },
    is_published: true,
  },
  testimonials: {
    title: 'Trusted by Retail Customers & Global Buyers',
    subtitle: 'Client Feedback',
    body: '',
    data: { items: [] },
    is_published: true,
  },
  contact: {
    title: 'Get in Touch',
    subtitle: 'Retail Support & B2B Trade Desk',
    body: 'Reach our sales and production team for retail order assistance, custom uniform projects, or wholesale partnerships.',
    data: {
      email: STORE_CONTACT.email,
      phone: STORE_CONTACT.phone,
      whatsapp: STORE_CONTACT.phone,
      address: 'Leather & Apparel Industrial Zone, Pakistan',
      hours: 'Mon - Sat, 9:00 AM - 6:00 PM PKT',
    },
    is_published: true,
  },
  footer: {
    title: STORE_CONFIG.name,
    subtitle: STORE_CONFIG.tagline,
    body: 'Spatial 3D shopping, photo try-on, nationwide COD, and global B2B private-label manufacturing.',
    data: { copyright: `${STORE_CONFIG.name}. All rights reserved.` },
    is_published: true,
  },
  social: {
    title: 'Social Links',
    subtitle: '',
    body: '',
    data: { instagram: '', facebook: '', linkedin: '', whatsapp: '' },
    is_published: true,
  },
  seo: {
    title: `${STORE_CONFIG.name} — ${STORE_CONFIG.tagline}`,
    subtitle: '',
    body: 'Shop handcrafted leather jackets, wallets, belts, bags, pants, and request B2B custom OEM leather and apparel manufacturing.',
    data: {
      keywords:
        'leather jackets, custom apparel, OEM leather manufacturer, B2B uniforms',
    },
    is_published: true,
  },
};

export async function getWebsiteContentMap(): Promise<CmsMap> {
  const result: CmsMap = { ...DEFAULT_CMS };

  if (!isSupabaseConfigured()) {
    return result;
  }

  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from('website_content')
      .select('*')
      .eq('is_published', true);

    for (const row of (data ?? []) as WebsiteContent[]) {
      result[row.key] = {
        title: row.title ?? '',
        subtitle: row.subtitle ?? '',
        body: row.body ?? '',
        data: (row.data as Record<string, unknown>) ?? {},
        is_published: row.is_published,
      };
    }
  } catch {
    // Fallback cleanly to defaults if table hasn't been migrated yet
  }

  // Keep the public contact details consistent even when CMS data exists in Supabase.
  result.contact = {
    ...result.contact,
    data: {
      ...result.contact.data,
      email: STORE_CONTACT.email,
      phone: STORE_CONTACT.phone,
      whatsapp: STORE_CONTACT.phone,
    },
  };

  return result;
}
