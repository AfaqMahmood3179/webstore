import Image from 'next/image';
import Link from 'next/link';
import { formatPrice } from '@/lib/config';
import type { ProductWithRelations } from '@/lib/supabase/types';

export function ProductCard({ product }: { product: ProductWithRelations }) {
  const sortedImages = [...(product.images ?? [])].sort(
    (a, b) => a.sort_order - b.sort_order
  );
  const primaryImage = sortedImages[0]?.url || '/images/products/bag.svg';

  return (
    <Link
      href={`/product/${product.slug}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-brand-sand bg-white transition hover:-translate-y-0.5 hover:border-brand-tan hover:shadow-md"
    >
      <div className="relative aspect-square w-full overflow-hidden bg-brand-sand/40">
        <Image
          src={primaryImage}
          alt={product.name}
          fill
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          className="object-cover transition duration-300 group-hover:scale-105"
        />
        {product.product_type === 'customizable' && (
          <span className="absolute left-3 top-3 rounded-full bg-brand-espresso/90 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-white">
            Customizable
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col justify-between p-4">
        <div>
          {product.category?.name && (
            <p className="text-xs font-medium uppercase tracking-wider text-brand-cognac">
              {product.category.name}
            </p>
          )}
          <h3 className="mt-1 line-clamp-2 text-sm font-semibold text-brand-espresso sm:text-base">
            {product.name}
          </h3>
        </div>

        <p className="mt-3 text-base font-bold text-brand-charcoal">
          {formatPrice(product.base_price)}
        </p>
      </div>
    </Link>
  );
}
