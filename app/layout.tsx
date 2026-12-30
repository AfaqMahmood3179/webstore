import type { Metadata } from 'next';
import { Cormorant_Garamond, Inter } from 'next/font/google';
import './globals.css';
import { STORE_CONFIG, STORE_CONTACT } from '@/lib/config';
import { getWebsiteContentMap } from '@/lib/cms';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
});

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-serif',
});

export async function generateMetadata(): Promise<Metadata> {
  const cms = await getWebsiteContentMap();
  const seo = cms.seo;
  const keywords =
    typeof seo?.data?.keywords === 'string'
      ? seo.data.keywords
      : 'leather goods manufacturer Pakistan, custom leather jackets OEM, private label leather apparel, B2B leather supplier, leather bags, leather belts, wallets, hoodies, sports uniforms, caps';

  const title =
    seo?.title || 'Hide&Wear — Leather Goods & Custom Apparel Manufacturer';
  const description =
    seo?.body ||
    'Premium leather goods and apparel, developed in Pakistan for brands, retailers, and global B2B buyers. Explore our interactive 3D showroom.';

  return {
    metadataBase: new URL('https://hideandwear.com'),
    title: {
      default: title,
      template: `%s | ${STORE_CONFIG.name}`,
    },
    description,
    keywords,
    openGraph: {
      type: 'website',
      url: 'https://hideandwear.com',
      siteName: STORE_CONFIG.name,
      title,
      description,
      images: [
        {
          url: '/images/logo.jpg',
          width: 1200,
          height: 675,
          alt: 'Hide&Wear — Leather, Fashion, Lifestyle',
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: ['/images/logo.jpg'],
    },
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const organizationJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: STORE_CONFIG.name,
    url: 'https://hideandwear.com',
    logo: 'https://hideandwear.com/images/logo.jpg',
    email: STORE_CONTACT.email,
    telephone: STORE_CONTACT.phone,
    description:
      'Pakistan-based B2B leather goods and custom apparel manufacturer serving fashion brands, retailers, wholesalers, and private-label buyers.',
    address: {
      '@type': 'PostalAddress',
      addressCountry: 'PK',
    },
  };

  return (
    <html lang="en" className={`${inter.variable} ${cormorant.variable}`}>
      <body className="min-h-screen font-sans spatial-canvas-bg text-[#F7EBE0]">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(organizationJsonLd),
          }}
        />
        {children}
      </body>
    </html>
  );
}
