import type { Metadata } from 'next';
import { Inter, Playfair_Display } from 'next/font/google';
import './globals.css';
import { STORE_CONFIG } from '@/lib/config';
import { getWebsiteContentMap } from '@/lib/cms';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
});

const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-serif',
});

export async function generateMetadata(): Promise<Metadata> {
  const cms = await getWebsiteContentMap();
  const seo = cms.seo;
  const keywords =
    typeof seo?.data?.keywords === 'string' ? seo.data.keywords : undefined;

  return {
    title: {
      default: seo?.title || `${STORE_CONFIG.name} — ${STORE_CONFIG.tagline}`,
      template: `%s | ${STORE_CONFIG.name}`,
    },
    description:
      seo?.body ||
      'Shop handcrafted leather jackets, wallets, belts, bags, pants, and request B2B custom OEM leather and apparel manufacturing.',
    keywords,
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${playfair.variable}`}>
      <body className="min-h-screen font-sans spatial-canvas-bg text-slate-100">
        {children}
      </body>
    </html>
  );
}
