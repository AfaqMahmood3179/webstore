export type HangerStyle = 'jacket' | 'pants' | 'accessory' | 'display';

export interface RackCollectionItem {
  id: string;
  indexLabel: string;
  name: string;
  categorySlug: string;
  tagline: string;
  description: string;
  materialInfo: string;
  customizationOptions: string[];
  colorNote: string;
  imageUrl: string;
  imageAlt: string;
  hangerStyle: HangerStyle;
  /** Offset ratio for natural vertical hang below the hanger hook */
  hangDropPx: number;
  /** Relative display sizing multiplier for realistic scale on the rack */
  widthFactor: number;
  heightFactor: number;
  /** Available in the virtual /try-on lens (strictly jackets, caps, shirts, hoodies) */
  tryOnEligible: boolean;
  /** Optional quick link to /customize studio */
  customizableStudioKind?: 'jacket' | 'uniform';
  /** Swatch labels shown only as finish direction / inquiry guide (not claiming live inventory) */
  finishOptions: Array<{ label: string; hex: string }>;
  /** Populated strictly from live database products when present */
  liveProductCount?: number;
  sampleLiveSlug?: string;
}

/**
 * Grounded presentation of Hide&Wear's product categories.
 * Does NOT invent SKUs, pricing, stock availability, MOQs, or certifications.
 * Material descriptions align strictly with existing repository CMS copy (lib/cms.ts).
 */
export const RACK_COLLECTIONS: RackCollectionItem[] = [
  {
    id: 'cat-leather-jackets',
    indexLabel: '01',
    name: 'Leather Jackets',
    categorySlug: 'leather-jackets',
    tagline: 'Outerwear & Bespoke Silhouettes',
    description:
      'Tailored moto, cafe racer, and bomber outerwear developed for retail collections and private-label brand launches.',
    materialInfo:
      'Available in full-grain cowhide and lambskin hides with custom lining, zip, and hardware options.',
    customizationOptions: [
      'Pattern & fit grading',
      'Private-label woven labels & tags',
      'Custom zippers & metal hardware',
      'Custom linings & embroidery',
    ],
    colorNote: 'Custom hide dyeing available upon project specification.',
    imageUrl: '/images/rack/moto-jacket.png',
    imageAlt: 'Black full-grain leather moto jacket hanging on studio hanger',
    hangerStyle: 'jacket',
    hangDropPx: 2,
    widthFactor: 1.0,
    heightFactor: 1.04,
    tryOnEligible: true,
    customizableStudioKind: 'jacket',
    finishOptions: [
      { label: 'Matte Black', hex: '#141416' },
      { label: 'Espresso', hex: '#3B281E' },
      { label: 'Cognac', hex: '#8C5A2B' },
    ],
  },
  {
    id: 'cat-cafe-racer',
    indexLabel: '02',
    name: 'Leather Pants',
    categorySlug: 'pants',
    tagline: 'Tailored Trousers & Bottoms',
    description:
      'Structured leather trousers engineered with clean paneling, balanced drape, and durable lockstitch seam construction.',
    materialInfo:
      'Developed with hide weight and lining tailored to your target market and season.',
    customizationOptions: [
      'Custom rise, leg & waist grading',
      'Pocket & knee-panel styling',
      'Custom waistband hardware',
      'Private-label branding',
    ],
    colorNote: 'Produced to approved color swatches and sample specs.',
    imageUrl: '/images/rack/leather-pants.png',
    imageAlt: 'Tailored black leather pants suspended from brushed brass clip hanger',
    hangerStyle: 'pants',
    hangDropPx: 6,
    widthFactor: 0.78,
    heightFactor: 1.14,
    tryOnEligible: false,
    finishOptions: [
      { label: 'Onyx Black', hex: '#141416' },
      { label: 'Dark Brown', hex: '#3B261B' },
    ],
  },
  {
    id: 'cat-womens-handbags',
    indexLabel: '03',
    name: "Women's Leather Handbags",
    categorySlug: 'women-bags',
    tagline: 'Structured Carry & Editorial Forms',
    description:
      'Refined top-handle and everyday leather handbags crafted with clean edge finishing, interior organization, and durable straps.',
    materialInfo:
      'Available in smooth, pebbled, or vegetable-tanned hides paired with tailored hardware.',
    customizationOptions: [
      'Custom bag silhouette & dimensions',
      'Logo debossing & metallic plaques',
      'Interior lining & pocket layout',
      'Dust bags & gift packaging',
    ],
    colorNote: 'Colorway matching available during sampling stage.',
    imageUrl: '/images/rack/womens-handbag.png',
    imageAlt: "Structured dark espresso women's leather handbag",
    hangerStyle: 'accessory',
    hangDropPx: 22,
    widthFactor: 0.86,
    heightFactor: 0.9,
    tryOnEligible: false,
    finishOptions: [
      { label: 'Espresso', hex: '#3D261A' },
      { label: 'Cognac', hex: '#8F592C' },
      { label: 'Black', hex: '#151517' },
    ],
  },
  {
    id: 'cat-hoodies',
    indexLabel: '04',
    name: 'Hoodies',
    categorySlug: 'custom-hoodies',
    tagline: 'Cut-and-Sew Heavyweight Apparel',
    description:
      'Private-label pullover and zip hoodies developed for streetwear labels, corporate merchandise, and team collections.',
    materialInfo:
      'Sourced and milled to buyer fabric weight, hand-feel, and finishing specifications.',
    customizationOptions: [
      'Custom GSM & brushed fleece options',
      'Embroidery, puff print & appliqué',
      'Custom neck tape & woven labels',
      'Pantone-matched dyeing',
    ],
    colorNote: 'Color specifications confirmed during prototype sampling.',
    imageUrl: '/images/rack/hoodie.png',
    imageAlt: 'Matte charcoal cotton fleece hoodie hanging on studio hanger',
    hangerStyle: 'jacket',
    hangDropPx: 2,
    widthFactor: 0.98,
    heightFactor: 1.0,
    tryOnEligible: true,
    finishOptions: [
      { label: 'Charcoal', hex: '#2B2B30' },
      { label: 'Obsidian', hex: '#111113' },
      { label: 'Sand Cream', hex: '#CFC3B4' },
    ],
  },
  {
    id: 'cat-bags',
    indexLabel: '05',
    name: 'Bags',
    categorySlug: 'hand-bags',
    tagline: 'Travel, Everyday & Custom Bags',
    description:
      'Weekender duffels, executive totes, and custom carry bags constructed for daily durability and export-ready presentation.',
    materialInfo:
      'Developed in full-grain leather or custom-specified textiles with reinforced handles and seams.',
    customizationOptions: [
      'Custom compartments & strap drops',
      'Embossed or woven brand crests',
      'Heavy-duty zippers & rivets',
      'Export-ready individual packaging',
    ],
    colorNote: 'Two-tone and solid leather combinations supported.',
    imageUrl: '/images/rack/duffel-bag.png',
    imageAlt: 'Black and warm brown leather weekender duffel bag',
    hangerStyle: 'accessory',
    hangDropPx: 26,
    widthFactor: 0.98,
    heightFactor: 0.84,
    tryOnEligible: false,
    finishOptions: [
      { label: 'Black / Saddle', hex: '#5A3A20' },
      { label: 'Deep Onyx', hex: '#141416' },
    ],
  },
  {
    id: 'cat-sports-uniforms',
    indexLabel: '06',
    name: 'Sports Uniforms',
    categorySlug: 'custom-uniforms',
    tagline: 'Teamwear, Clubs & Corporate Apparel',
    description:
      'Custom-developed athletic jerseys and team uniforms engineered for clubs, schools, leagues, and enterprise programs.',
    materialInfo:
      'Technical performance textiles selected to match breathability, print, and durability requirements.',
    customizationOptions: [
      'Sublimation, embroidery & heat-transfer',
      'Custom collars, trims & piping',
      'Player names, numbers & size runs',
      'Matched warm-up sets & bags',
    ],
    colorNote: 'Full custom team colorways developed from tech packs.',
    imageUrl: '/images/rack/sports-uniform.png',
    imageAlt: 'Matte black athletic sports uniform jersey with warm gold piping',
    hangerStyle: 'jacket',
    hangDropPx: 4,
    widthFactor: 0.92,
    heightFactor: 0.98,
    tryOnEligible: true,
    customizableStudioKind: 'uniform',
    finishOptions: [
      { label: 'Black / Gold', hex: '#1B1A18' },
      { label: 'Charcoal', hex: '#313236' },
    ],
  },
  {
    id: 'cat-leather-wallets',
    indexLabel: '07',
    name: 'Leather Wallets',
    categorySlug: 'wallets',
    tagline: 'Small Leather Goods',
    description:
      'Cleanly skived and stitched leather wallets developed for heritage retail programs, corporate gifting, and private labels.',
    materialInfo:
      'Available in vegetable-tanned and full-grain hides with custom interior slot layouts.',
    customizationOptions: [
      'Debossed or foil-stamped logo marks',
      'Custom card & currency compartments',
      'Contrast or tonal edge stitching',
      'Branded presentation boxes',
    ],
    colorNote: 'Tonal and pull-up leather finishes available.',
    imageUrl: '/images/rack/leather-wallet.png',
    imageAlt: 'Espresso brown full-grain leather bifold wallet',
    hangerStyle: 'display',
    hangDropPx: 54,
    widthFactor: 0.72,
    heightFactor: 0.64,
    tryOnEligible: false,
    finishOptions: [
      { label: 'Cognac', hex: '#8A542A' },
      { label: 'Espresso', hex: '#3B261B' },
      { label: 'Black', hex: '#141416' },
    ],
  },
  {
    id: 'cat-leather-belts',
    indexLabel: '08',
    name: 'Leather Belts',
    categorySlug: 'belts',
    tagline: 'Cut-Edge & Stitched Straps',
    description:
      'Classic and contemporary leather belts finished with burnished edges and solid hardware for retail and uniform supply.',
    materialInfo:
      'Vegetable-tanned and full-grain leather straps paired with buyer-selected buckle styles.',
    customizationOptions: [
      'Custom buckle shapes & finishes',
      'Blind-debossed inner/outer branding',
      'Custom width & length runs',
      'Retail hangcards & gift boxes',
    ],
    colorNote: 'Finished to match outerwear, bags, or footwear lines.',
    imageUrl: '/images/rack/leather-belt-hanging.png',
    imageAlt: 'Dark brown full-grain leather belt with brushed brass buckle hanging vertically',
    hangerStyle: 'accessory',
    hangDropPx: -6,
    widthFactor: 0.42,
    heightFactor: 1.15,
    tryOnEligible: false,
    finishOptions: [
      { label: 'Dark Chestnut', hex: '#4A2E1A' },
      { label: 'Matte Black', hex: '#141416' },
    ],
  },
  {
    id: 'cat-caps',
    indexLabel: '09',
    name: 'Caps',
    categorySlug: 'custom-caps',
    tagline: 'Structured Headwear & Embroidery',
    description:
      'Custom caps produced for brand drops, events, hospitality teams, and retail accessories programs.',
    materialInfo:
      'Structured twill and custom-specified materials with clean visor stitching and adjustable closures.',
    customizationOptions: [
      '3D puff or flat front embroidery',
      'Woven patches & metal clasps',
      'Custom inner sweatband branding',
      'Matched retail packaging',
    ],
    colorNote: 'Custom panel and brim colorways supported.',
    imageUrl: '/images/rack/cap.svg',
    imageAlt: 'Structured matte black 6-panel cotton twill cap',
    hangerStyle: 'display',
    hangDropPx: 50,
    widthFactor: 0.78,
    heightFactor: 0.68,
    tryOnEligible: true,
    finishOptions: [
      { label: 'Matte Black', hex: '#151517' },
      { label: 'Warm Tan', hex: '#A67C52' },
    ],
  },
];

/** Extra curated jacket silhouettes used inside the Hero preview & Lookbook */
export const HERO_RACK_JACKETS = [
  {
    id: 'hero-suede-racer',
    name: 'Suede & Leather Racer',
    imageUrl: '/images/rack/suede-racer-jacket.png',
    alt: 'Brown suede and black leather cafe racer jacket cutout',
    categorySlug: 'leather-jackets',
  },
  {
    id: 'hero-moto',
    name: 'Classic Moto',
    imageUrl: '/images/rack/moto-jacket.png',
    alt: 'Black full-grain moto leather jacket cutout',
    categorySlug: 'leather-jackets',
  },
  {
    id: 'hero-croc-bomber',
    name: 'Shearling Bomber',
    imageUrl: '/images/rack/shearling-croc-bomber.png',
    alt: 'Oxblood croc-embossed shearling leather bomber jacket cutout',
    categorySlug: 'leather-jackets',
  },
];
