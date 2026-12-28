'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight, Plus } from 'lucide-react';
import { formatPrice } from '@/lib/config';
import type { ProductWithRelations } from '@/lib/supabase/types';
import { Spatial3DCard } from '@/components/ui/Spatial3DCard';
import { useCartStore } from '@/store/cart';

export function ProductCard({ product }: { product: ProductWithRelations }) {
  const addItem = useCartStore((s) => s.addItem);
  const openDrawer = useCartStore((s) => s.openDrawer);

  const sortedImages = [...(product.images ?? [])].sort(
    (a, b) => a.sort_order - b.sort_order
  );
  const primaryImage = sortedImages[0]?.url || '/images/products/moto-jacket.jpg';
  const defaultVariant =
    (product.variants ?? []).find((v) => v.stock > 0) ??
    product.variants?.[0] ??
    null;

  function handleQuickAdd(e: React.MouseEvent<HTMLButtonElement>) {
    e.preventDefault();
    e.stopPropagation();
    addItem({
      productId: product.id,
      variantId: defaultVariant?.id ?? null,
      name: product.name,
      slug: product.slug,
      imageUrl: primaryImage,
      size: defaultVariant?.size ?? null,
      color: defaultVariant?.color ?? null,
      unitPrice: Number(defaultVariant?.price_override ?? product.base_price),
      quantity: 1,
      maxStock: Math.max(1, defaultVariant?.stock ?? 10),
    });
    openDrawer();
  }

  return (
    <Spatial3DCard>
      <div className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[#CC9E4A]/15 bg-[#121215] transition duration-300 hover:border-[#CC9E4A]/45">
        <Link
          href={`/product/${product.slug}`}
          className="relative aspect-[4/5] w-full overflow-hidden bg-[#18181C]"
        >
          <Image
            src={primaryImage}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover object-center transition duration-700 group-hover:scale-105"
          />

          <div className="absolute inset-0 bg-gradient-to-t from-[#0B0B0D]/65 via-transparent to-transparent opacity-60" />

          <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
            {product.product_type === 'customizable' && (
              <span className="rounded-full border border-[#CC9E4A]/40 bg-[#0A1D4B]/90 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-widest text-[#CC9E4A]">
                Custom OEM
              </span>
            )}
          </div>

          <span className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-[#0B0B0D]/80 text-[#F7EBE0] opacity-0 backdrop-blur-md transition group-hover:opacity-100">
            <ArrowUpRight className="h-3.5 w-3.5" />
          </span>
        </Link>

        <div className="flex flex-1 flex-col justify-between p-4">
          <Link href={`/product/${product.slug}`}>
            {product.category?.name && (
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#CC9E4A]">
                {product.category.name}
              </p>
            )}
            <h3 className="mt-1 line-clamp-2 font-serif text-lg font-semibold leading-snug text-[#F7EBE0] transition group-hover:text-[#CC9E4A]">
              {product.name}
            </h3>
          </Link>

          <div className="mt-4 flex items-center justify-between gap-2 border-t border-white/[0.06] pt-3">
            <p className="text-sm font-bold tracking-wide text-[#F7EBE0]">
              {formatPrice(product.base_price)}
            </p>
            <button
              type="button"
              onClick={handleQuickAdd}
              className="inline-flex items-center gap-1 rounded-full bg-[#CC9E4A] px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#0B0B0D] transition hover:bg-[#DFB66A]"
            >
              <Plus className="h-3 w-3" />
              Add
            </button>
          </div>
        </div>
      </div>
    </Spatial3DCard>
  );
}
