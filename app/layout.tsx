import type { Metadata } from 'next';
import { Inter, Playfair_Display } from 'next/font/google';
import './globals.css';
import { STORE_CONFIG } from '@/lib/config';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
});

const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-serif',
});

export const metadata: Metadata = {
  title: {
    default: `${STORE_CONFIG.name} — ${STORE_CONFIG.tagline}`,
    template: `%s | ${STORE_CONFIG.name}`,
  },
  description:
    'Shop handcrafted leather jackets, wallets, belts, bags, pants, and customizable uniforms, caps, shirts, and hoodies with Cash on Delivery across Pakistan.',
};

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
