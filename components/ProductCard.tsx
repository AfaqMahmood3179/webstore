import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { formatPrice } from '@/lib/config';
import type { ProductWithRelations } from '@/lib/supabase/types';
import { Spatial3DCard } from '@/components/ui/Spatial3DCard';

export function ProductCard({ product }: { product: ProductWithRelations }) {
  const sortedImages = [...(product.images ?? [])].sort(
    (a, b) => a.sort_order - b.sort_order
  );
  const primaryImage = sortedImages[0]?.url || '/images/products/bag.svg';
  const floatingImage = primaryImage.startsWith('/images/products/')
    ? primaryImage.replace('/images/products/', '/images/tryon/')
    : primaryImage;

  return (
    <Spatial3DCard>
      <Link
        href={`/product/${product.slug}`}
        className="glass-card group flex h-full flex-col overflow-hidden hover:border-white/25 hover:bg-white/[0.08]"
      >
        <div className="relative aspect-square w-full overflow-hidden bg-[radial-gradient(circle_at_50%_45%,rgba(217,119,54,0.18),rgba(17,19,27,0.85))]">
          <Image
            src={floatingImage}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-contain p-5 transition duration-500 group-hover:scale-110 group-hover:-translate-y-1 drop-shadow-[0_18px_22px_rgba(0,0,0,0.6)]"
          />

          <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
            {product.product_type === 'customizable' && (
              <span className="glass-pill px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-brand-tan">
                Custom
              </span>
            )}
          </div>

          <span className="glass-pill absolute right-3 top-3 flex h-7 w-7 items-center justify-center text-slate-200 opacity-0 transition group-hover:opacity-100">
            <ArrowUpRight className="h-3.5 w-3.5" />
          </span>
        </div>

        <div className="flex flex-1 flex-col justify-between p-4">
          <div>
            {product.category?.name && (
              <p className="text-[11px] font-semibold uppercase tracking-wider text-brand-tan">
                {product.category.name}
              </p>
            )}
            <h3 className="mt-1 line-clamp-2 text-sm font-semibold text-white sm:text-base">
              {product.name}
            </h3>
          </div>

          <div className="mt-3 flex items-center justify-between gap-2">
            <p className="text-base font-bold text-brand-amber">
              {formatPrice(product.base_price)}
            </p>
            <span className="text-[11px] font-medium text-slate-400 group-hover:text-white">
              3D View &rarr;
            </span>
          </div>
        </div>
      </Link>
    </Spatial3DCard>
  );
}
