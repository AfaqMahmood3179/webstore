export const STORE_CONTACT = {
  email: 'hideandwear1@gmail.com',
  phone: '03079575055',
} as const;

export const STORE_CONFIG = {
  name: 'Hide and Wear',
  tagline: 'Handcrafted Leather Goods & Custom Apparel',
  currency: {
    code: 'PKR',
    symbol: 'Rs.',
    locale: 'en-PK',
  },
  // Ready to expand when adding local payment gateways (e.g., JazzCash, Easypaisa, PayFast)
  paymentMethods: [
    {
      id: 'cod',
      label: 'Cash on Delivery (COD)',
      description: 'Pay in cash when your order arrives at your doorstep.',
      enabled: true,
    },
  ] as const,
  productImagesBucket: 'product-images',
  userUploadsBucket: 'user-uploads',
} as const;

export type PaymentMethodId = (typeof STORE_CONFIG.paymentMethods)[number]['id'];

export function isSupabaseConfigured(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  return Boolean(
    url &&
      key &&
      !url.includes('your-project-id') &&
      !key.includes('your-anon-public-key')
  );
}

export function formatPrice(amount: number | string): string {
  const num = typeof amount === 'string' ? Number(amount) : amount;
  if (!Number.isFinite(num)) return `${STORE_CONFIG.currency.symbol} 0`;
  return `${STORE_CONFIG.currency.symbol} ${new Intl.NumberFormat(
    STORE_CONFIG.currency.locale,
    { maximumFractionDigits: 0 }
  ).format(num)}`;
}
