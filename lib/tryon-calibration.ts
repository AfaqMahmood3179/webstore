export interface GarmentCalibration {
  shoulderAnchorRatio: number; // 0..1 vertical position of shoulder line inside garment asset
  scaleMultiplier: number; // Multiplier relative to tracked shoulder width
  yOffsetRatio: number; // Vertical offset ratio relative to garment height
  zLayer: number; // Draw order
  silhouette: 'moto' | 'cafe-racer' | 'bomber' | 'cap' | 'shirt' | 'hoodie' | 'apparel';
  leatherGrade: string;
}

const ALLOWED_TRYON_KEYWORDS = ['jacket', 'cap', 'shirt', 'hoodie'];

export function isTryOnAllowedProduct(product: {
  name?: string | null;
  slug?: string | null;
  category?: { name?: string | null; slug?: string | null } | null;
}): boolean {
  const haystack = [
    product.category?.slug,
    product.category?.name,
    product.slug,
    product.name,
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();

  return ALLOWED_TRYON_KEYWORDS.some((kw) => haystack.includes(kw));
}

const DEFAULT_CALIBRATION: GarmentCalibration = {
  shoulderAnchorRatio: 0.14,
  scaleMultiplier: 2.35,
  yOffsetRatio: 0.02,
  zLayer: 10,
  silhouette: 'apparel',
  leatherGrade: 'Full-Grain Leather',
};

export function getGarmentCalibration(
  slug: string,
  categorySlug?: string | null
): GarmentCalibration {
  const s = slug.toLowerCase();
  const c = (categorySlug ?? '').toLowerCase();

  if (s.includes('moto')) {
    return {
      shoulderAnchorRatio: 0.13,
      scaleMultiplier: 2.42,
      yOffsetRatio: 0.0,
      zLayer: 12,
      silhouette: 'moto',
      leatherGrade: 'Grade A+ Cowhide',
    };
  }
  if (s.includes('cafe')) {
    return {
      shoulderAnchorRatio: 0.14,
      scaleMultiplier: 2.32,
      yOffsetRatio: 0.01,
      zLayer: 12,
      silhouette: 'cafe-racer',
      leatherGrade: 'Full-Grain Calfskin',
    };
  }
  if (s.includes('bomber')) {
    return {
      shoulderAnchorRatio: 0.15,
      scaleMultiplier: 2.52,
      yOffsetRatio: -0.02,
      zLayer: 12,
      silhouette: 'bomber',
      leatherGrade: 'Full-Grain Lambskin',
    };
  }
  if (c.includes('cap') || s.includes('cap')) {
    return {
      shoulderAnchorRatio: 0.72,
      scaleMultiplier: 1.05,
      yOffsetRatio: -0.35,
      zLayer: 16,
      silhouette: 'cap',
      leatherGrade: 'Structured Twill / Leather',
    };
  }
  if (c.includes('hoodie') || s.includes('hoodie')) {
    return {
      shoulderAnchorRatio: 0.16,
      scaleMultiplier: 2.45,
      yOffsetRatio: 0.0,
      zLayer: 12,
      silhouette: 'hoodie',
      leatherGrade: 'Heavyweight Cotton Fleece',
    };
  }
  if (c.includes('shirt') || s.includes('shirt')) {
    return {
      shoulderAnchorRatio: 0.14,
      scaleMultiplier: 2.25,
      yOffsetRatio: 0.0,
      zLayer: 12,
      silhouette: 'shirt',
      leatherGrade: 'Tailored Apparel',
    };
  }

  return DEFAULT_CALIBRATION;
}

export function getTryOnOverlayUrl(imageUrl: string, slug: string): string {
  const s = slug.toLowerCase();
  if (imageUrl.endsWith('.jpg') || imageUrl.endsWith('.png') || imageUrl.endsWith('.webp')) {
    return imageUrl;
  }
  if (imageUrl.startsWith('/images/products/')) {
    return imageUrl.replace('/images/products/', '/images/tryon/');
  }
  if (s.includes('moto')) return '/images/products/moto-jacket.jpg';
  if (s.includes('cafe')) return '/images/products/cafe-racer-jacket.jpg';
  if (s.includes('bomber')) return '/images/products/bomber-jacket.jpg';
  return imageUrl || '/images/tryon/jacket.svg';
}

export function getColorSwatchHex(color: string): string {
  const c = color.toLowerCase();
  if (c.includes('black') || c.includes('slate')) return '#17171A';
  if (c.includes('espresso') || c.includes('brown') || c.includes('chestnut')) return '#4A2E1B';
  if (c.includes('cognac') || c.includes('tan') || c.includes('sand')) return '#B87333';
  if (c.includes('navy')) return '#172554';
  if (c.includes('khaki')) return '#A39274';
  if (c.includes('charcoal')) return '#374151';
  return '#CC9E4A';
}
