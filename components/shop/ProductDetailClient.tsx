'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import {
  Check,
  Images,
  Move3d,
  Palette,
  ShoppingBag,
  Sparkles,
  Truck,
} from 'lucide-react';
import { formatPrice } from '@/lib/config';
import type { ProductWithRelations } from '@/lib/supabase/types';
import { useCartStore } from '@/store/cart';
import { Product3DShowcase } from '@/components/shop/Product3DShowcase';

export function ProductDetailClient({ product }: { product: ProductWithRelations }) {
  const images = useMemo(
    () => [...(product.images ?? [])].sort((a, b) => a.sort_order - b.sort_order),
    [product.images]
  );
  const variants = useMemo(() => product.variants ?? [], [product.variants]);

  const [viewMode, setViewMode] = useState<'3d' | 'gallery'>('3d');
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  const uniqueSizes = useMemo(
    () => Array.from(new Set(variants.map((v) => v.size).filter(Boolean))) as string[],
    [variants]
  );
  const uniqueColors = useMemo(
    () => Array.from(new Set(variants.map((v) => v.color).filter(Boolean))) as string[],
    [variants]
  );

  const firstAvailable = variants.find((v) => v.stock > 0) ?? variants[0] ?? null;

  const [selectedSize, setSelectedSize] = useState<string | null>(
    firstAvailable?.size ?? uniqueSizes[0] ?? null
  );
  const [selectedColor, setSelectedColor] = useState<string | null>(
    firstAvailable?.color ?? uniqueColors[0] ?? null
  );
  const [quantity, setQuantity] = useState(1);
  const [addedFeedback, setAddedFeedback] = useState(false);

  const addItem = useCartStore((s) => s.addItem);

  const selectedVariant = useMemo(() => {
    if (variants.length === 0) return null;
    return (
      variants.find(
        (v) =>
          (selectedSize === null || v.size === selectedSize) &&
          (selectedColor === null || v.color === selectedColor)
      ) ?? null
    );
  }, [variants, selectedSize, selectedColor]);

  const activePrice =
    selectedVariant?.price_override !== null &&
    selectedVariant?.price_override !== undefined
      ? Number(selectedVariant.price_override)
      : Number(product.base_price);

  const hasVariants = variants.length > 0;
  const availableStock = hasVariants ? (selectedVariant?.stock ?? 0) : 99;
  const isInStock = availableStock > 0;

  const activeImageUrl = images[activeImageIndex]?.url || '/images/products/bag.svg';

  function handleAddToCart() {
    if (!isInStock) return;
    if (hasVariants && !selectedVariant) return;

    addItem({
      productId: product.id,
      variantId: selectedVariant?.id ?? null,
      name: product.name,
      slug: product.slug,
      imageUrl: activeImageUrl,
      size: selectedVariant?.size ?? null,
      color: selectedVariant?.color ?? null,
      unitPrice: activePrice,
      quantity,
      maxStock: availableStock,
    });

    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 2000);
  }

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      {/* Left: 3D Rotate Stage / Gallery Toggle */}
      <div className="space-y-4 lg:col-span-6">
        <div className="flex items-center justify-between">
          <div className="glass-pill inline-flex p-1">
            <button
              type="button"
              onClick={() => setViewMode('3d')}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                viewMode === '3d'
                  ? 'bg-brand-cognac text-white'
                  : 'text-[#475569] hover:text-[#1D4ED8]'
              }`}
            >
              <Move3d className="h-3.5 w-3.5" />
              3D Spatial
            </button>
            <button
              type="button"
              onClick={() => setViewMode('gallery')}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                viewMode === 'gallery'
                  ? 'bg-brand-cognac text-white'
                  : 'text-[#475569] hover:text-[#1D4ED8]'
              }`}
            >
              <Images className="h-3.5 w-3.5" />
              Photos ({Math.max(1, images.length)})
            </button>
          </div>
        </div>

        {viewMode === '3d' ? (
          <Product3DShowcase
            showInfoChip={false}
            items={[
              {
                id: product.id,
                name: product.name,
                slug: product.slug,
                price: activePrice,
                imageUrl: activeImageUrl,
              },
            ]}
          />
        ) : (
          <div className="glass-panel relative aspect-square w-full overflow-hidden">
            <Image
              src={activeImageUrl}
              alt={product.name}
              fill
              priority
              sizes="(max-width: 768px) 100vw, 50vw"
              className="object-contain p-6"
            />
          </div>
        )}

        {images.length > 1 && (
          <div className="grid grid-cols-5 gap-2">
            {images.map((img, idx) => (
              <button
                key={img.id}
                type="button"
                onClick={() => setActiveImageIndex(idx)}
                className={`glass-card relative aspect-square overflow-hidden border-2 transition ${
                  idx === activeImageIndex
                    ? 'border-brand-cognac'
                    : 'border-[#0F172A]/[0.08] hover:border-white/30'
                }`}
              >
                <Image
                  src={img.url}
                  alt={`${product.name} view ${idx + 1}`}
                  fill
                  sizes="100px"
                  className="object-cover"
                />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Right: Spatial Product Info Card */}
      <div className="glass-panel p-6 sm:p-8 lg:col-span-6">
        {product.category && (
          <p className="text-xs font-semibold uppercase tracking-widest text-brand-tan">
            {product.category.name}
          </p>
        )}

        <h1 className="mt-1 font-serif text-2xl font-bold text-[#0F172A] sm:text-4xl">
          {product.name}
        </h1>

        <p className="mt-3 text-2xl font-bold text-brand-amber">
          {formatPrice(activePrice)}
        </p>

        {product.description && (
          <p className="mt-4 text-sm leading-relaxed text-[#475569]">
            {product.description}
          </p>
        )}

        {/* Size picker */}
        {uniqueSizes.length > 0 && (
          <div className="mt-6">
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#475569]">
              Select Size
            </label>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {uniqueSizes.map((size) => {
                const active = selectedSize === size;
                return (
                  <button
                    key={size}
                    type="button"
                    onClick={() => {
                      setSelectedSize(size);
                      setQuantity(1);
                    }}
                    className={`rounded-xl border px-4 py-2 text-sm font-semibold transition ${
                      active
                        ? 'border-brand-cognac bg-brand-cognac text-white shadow-[0_8px_20px_rgba(217,119,54,0.35)]'
                        : 'border-[#0F172A]/[0.08] bg-[#F1F5F9]/80 text-[#0F172A] hover:border-white/35'
                    }`}
                  >
                    {size}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Color picker */}
        {uniqueColors.length > 0 && (
          <div className="mt-5">
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#475569]">
              Colorway
            </label>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {uniqueColors.map((color) => {
                const active = selectedColor === color;
                return (
                  <button
                    key={color}
                    type="button"
                    onClick={() => {
                      setSelectedColor(color);
                      setQuantity(1);
                    }}
                    className={`rounded-xl border px-4 py-2 text-sm font-semibold transition ${
                      active
                        ? 'border-brand-tan bg-white text-brand-obsidian shadow'
                        : 'border-[#0F172A]/[0.08] bg-[#F1F5F9]/80 text-[#0F172A] hover:border-white/35'
                    }`}
                  >
                    {color}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Stock & SKU */}
        <div className="mt-5 flex flex-wrap items-center gap-3 text-sm">
          {hasVariants && !selectedVariant ? (
            <span className="font-medium text-amber-300">
              This size &amp; color combination is unavailable.
            </span>
          ) : isInStock ? (
            <span className="inline-flex items-center gap-1.5 font-medium text-emerald-300">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              In stock ({hasVariants ? `${availableStock} available` : 'Ready'})
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 font-medium text-red-400">
              <span className="h-2 w-2 rounded-full bg-red-400" />
              Out of stock
            </span>
          )}
          {selectedVariant?.sku && (
            <span className="font-mono text-xs text-[#475569]">
              SKU: {selectedVariant.sku}
            </span>
          )}
        </div>

        {/* Quantity + Add to Cart */}
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <div className="glass-pill inline-flex items-center justify-between px-2">
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              className="px-3.5 py-2.5 text-base font-semibold text-[#0F172A] hover:text-[#1D4ED8]"
              aria-label="Decrease quantity"
            >
              -
            </button>
            <span className="min-w-8 text-center text-sm font-bold text-[#0F172A]">
              {quantity}
            </span>
            <button
              type="button"
              onClick={() =>
                setQuantity((q) => Math.min(Math.max(1, availableStock), q + 1))
              }
              className="px-3.5 py-2.5 text-base font-semibold text-[#0F172A] hover:text-[#1D4ED8]"
              aria-label="Increase quantity"
            >
              +
            </button>
          </div>

          <button
            type="button"
            onClick={handleAddToCart}
            disabled={!isInStock || (hasVariants && !selectedVariant)}
            className="flex flex-1 items-center justify-center gap-2 rounded-full bg-brand-cognac px-6 py-3.5 text-sm font-semibold text-white shadow-[0_12px_30px_rgba(217,119,54,0.4)] transition hover:bg-brand-amber disabled:cursor-not-allowed disabled:opacity-45"
          >
            {addedFeedback ? (
              <>
                <Check className="h-4 w-4" />
                Added to Cart
              </>
            ) : (
              <>
                <ShoppingBag className="h-4 w-4" />
                Add to Cart
              </>
            )}
          </button>
        </div>

        {/* Photo Try-On & B2B Quote */}
        <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
          <Link
            href={`/try-on?product=${product.slug}`}
            className="glass-pill inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold text-[#0F172A] transition hover:bg-[#F1F5F9]/80"
          >
            <Sparkles className="h-4 w-4 text-brand-amber" />
            Try On Photo
          </Link>
          <Link
            href={`/inquiry?product=${product.id}`}
            className="glass-pill inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold text-brand-tan transition hover:bg-[#F1F5F9]/80"
          >
            Request B2B Quote
          </Link>
        </div>

        {/* Phase 2 Customize placeholder */}
        {product.product_type === 'customizable' && (
          <div className="glass-card mt-5 p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-[#0F172A]">
                  Custom Design Studio
                </p>
                <p className="text-xs text-[#475569]">
                  Interactive color, material, logo &amp; text customization
                </p>
              </div>
              <button
                type="button"
                disabled
                className="glass-pill inline-flex cursor-not-allowed items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#475569] opacity-75"
              >
                <Palette className="h-3.5 w-3.5" />
                Customize (Coming soon)
              </button>
            </div>
          </div>
        )}

        <div className="glass-card mt-5 flex items-center gap-3 p-4 text-xs text-[#475569]">
          <Truck className="h-4 w-4 shrink-0 text-brand-amber" />
          <div>
            <p className="font-semibold text-[#0F172A]">Cash on Delivery (COD)</p>
            <p className="text-[#475569]">
              Nationwide shipping across Pakistan &middot; Pay on arrival.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}