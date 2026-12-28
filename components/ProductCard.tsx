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
      <div className="glass-card group flex h-full flex-col overflow-hidden hover:border-[#CC9E4A]/25">
        <Link
          href={`/product/${product.slug}`}
          className="relative aspect-square w-full overflow-hidden bg-[#1D1D29]"
        >
          <Image
            src={primaryImage}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-contain p-4 transition duration-500 group-hover:scale-105"
          />

          <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
            {product.product_type === 'customizable' && (
              <span className="rounded-full border border-[#CC9E4A]/35 bg-[#9E0E18]/85 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#F7EBE0]">
                Custom OEM
              </span>
            )}
          </div>

          <span className="glass-pill absolute right-3 top-3 flex h-7 w-7 items-center justify-center text-[#F7EBE0] opacity-0 transition group-hover:opacity-100">
            <ArrowUpRight className="h-3.5 w-3.5" />
          </span>
        </Link>

        <div className="flex flex-1 flex-col justify-between p-4">
          <Link href={`/product/${product.slug}`}>
            {product.category?.name && (
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#CC9E4A]">
                {product.category.name}
              </p>
            )}
            <h3 className="mt-1 line-clamp-2 text-sm font-semibold text-[#F7EBE0] transition group-hover:text-[#CC9E4A] sm:text-base">
              {product.name}
            </h3>
          </Link>

          <div className="mt-3 flex items-center justify-between gap-2">
            <p className="text-base font-bold text-[#F7EBE0]">
              {formatPrice(product.base_price)}
            </p>
            <button
              type="button"
              onClick={handleQuickAdd}
              className="inline-flex items-center gap-1 rounded-full bg-[#CC9E4A] px-3 py-1.5 text-[11px] font-semibold text-[#171721] transition hover:bg-[#CC9E4A]"
            >
              <Plus className="h-3 w-3" />
              Quick Add
            </button>
          </div>
        </div>
      </div>
    </Spatial3DCard>
  );
}
