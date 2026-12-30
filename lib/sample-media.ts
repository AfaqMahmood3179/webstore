export interface SampleMediaItem {
  id: string;
  label: string;
  category: string;
  url: string;
  transparent?: boolean;
}

/**
 * Sample product images provided by the store owner and prepared studio cutouts.
 * Available directly inside /atelier-console so admins can attach them to real
 * products without dummy records being hardcoded in the storefront.
 */
export const SAMPLE_MEDIA_LIBRARY: SampleMediaItem[] = [
  {
    id: 'sample-suede-racer',
    label: 'Suede & Black Leather Racer (Cutout)',
    category: 'Leather Jackets',
    url: '/images/rack/suede-racer-jacket.png',
    transparent: true,
  },
  {
    id: 'sample-croc-bomber',
    label: 'Croc-Embossed Shearling Bomber (Cutout)',
    category: 'Leather Jackets',
    url: '/images/rack/shearling-croc-bomber.png',
    transparent: true,
  },
  {
    id: 'sample-brown-jacket-dark',
    label: 'Brown Full-Grain Jacket (Dark Studio)',
    category: 'Leather Jackets',
    url: '/images/samples/brown-leather-jacket-dark.jpg',
  },
  {
    id: 'sample-paneled-moto-dark',
    label: 'Brown & Black Paneled Moto (Dark Studio)',
    category: 'Leather Jackets',
    url: '/images/samples/paneled-moto-jacket-dark.jpg',
  },
  {
    id: 'sample-moto-cutout',
    label: 'Black Classic Moto Jacket (Cutout)',
    category: 'Leather Jackets',
    url: '/images/rack/moto-jacket.png',
    transparent: true,
  },
  {
    id: 'sample-cafe-racer-cutout',
    label: 'Espresso Cafe Racer Jacket (Cutout)',
    category: 'Leather Jackets',
    url: '/images/rack/cafe-racer-jacket.png',
    transparent: true,
  },
  {
    id: 'sample-bomber-cutout',
    label: 'Slate Shearling Bomber (Cutout)',
    category: 'Leather Jackets',
    url: '/images/rack/bomber-jacket.png',
    transparent: true,
  },
  {
    id: 'sample-leather-pants',
    label: 'Matte Black Leather Pants (Cutout)',
    category: 'Leather Pants',
    url: '/images/rack/leather-pants.png',
    transparent: true,
  },
  {
    id: 'sample-womens-handbag-black',
    label: 'Black Marbled Women Handbag (Sample)',
    category: "Women's Handbags",
    url: '/images/samples/womens-black-handbag.jpg',
  },
  {
    id: 'sample-womens-handbag-cutout',
    label: 'Espresso & Cognac Handbag (Cutout)',
    category: "Women's Handbags",
    url: '/images/rack/womens-handbag.png',
    transparent: true,
  },
  {
    id: 'sample-duffel-cognac',
    label: 'Cognac Leather Duffel Bag (Cutout)',
    category: 'Bags',
    url: '/images/rack/cognac-duffel-bag.png',
    transparent: true,
  },
  {
    id: 'sample-duffel-black',
    label: 'Black & Saddle Duffel Bag (Cutout)',
    category: 'Bags',
    url: '/images/rack/duffel-bag.png',
    transparent: true,
  },
  {
    id: 'sample-belt-hanging',
    label: 'Dark Brown Hanging Leather Belt (Cutout)',
    category: 'Leather Belts',
    url: '/images/rack/leather-belt-hanging.png',
    transparent: true,
  },
  {
    id: 'sample-wallet-brown',
    label: 'Espresso Leather Bifold Wallet (Cutout)',
    category: 'Leather Wallets',
    url: '/images/rack/leather-wallet.png',
    transparent: true,
  },
  {
    id: 'sample-hoodie',
    label: 'Charcoal Heavyweight Hoodie (Cutout)',
    category: 'Hoodies',
    url: '/images/rack/hoodie.png',
    transparent: true,
  },
  {
    id: 'sample-sports-uniform',
    label: 'Black & Gold Athletic Jersey (Cutout)',
    category: 'Sports Uniforms',
    url: '/images/rack/sports-uniform.png',
    transparent: true,
  },
  {
    id: 'sample-cap-dark',
    label: 'Matte Black Cap (Dark Studio)',
    category: 'Caps',
    url: '/images/samples/matte-black-cap.png',
  },
];

export const ALLOWED_SAMPLE_URLS = new Set(SAMPLE_MEDIA_LIBRARY.map((m) => m.url));
