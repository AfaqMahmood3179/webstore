'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { Check, Palette, ShoppingBag, Sparkles } from 'lucide-react';
import { formatPrice } from '@/lib/config';
import type { ProductWithRelations } from '@/lib/supabase/types';
import { useCartStore } from '@/store/cart';

export function ProductDetailClient({ product }: { product: ProductWithRelations }) {
  const images = useMemo(
    () => [...(product.images ?? [])].sort((a, b) => a.sort_order - b.sort_order),
    [product.images]
  );
  const variants = useMemo(() => product.variants ?? [], [product.variants]);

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

  // Find exact matching variant for chosen size + color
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
    <div className="grid gap-8 md:grid-cols-2">
      {/* Gallery */}
      <div>
        <div className="relative aspect-square w-full overflow-hidden rounded-2xl border border-brand-sand bg-white">
          <Image
            src={activeImageUrl}
            alt={product.name}
            fill
            priority
            sizes="(max-width: 768px) 100vw, 50vw"
            className="object-cover"
          />
        </div>

        {images.length > 1 && (
          <div className="mt-3 grid grid-cols-5 gap-2">
            {images.map((img, idx) => (
              <button
                key={img.id}
                type="button"
                onClick={() => setActiveImageIndex(idx)}
                className={`relative aspect-square overflow-hidden rounded-xl border-2 transition ${
                  idx === activeImageIndex
                    ? 'border-brand-cognac'
                    : 'border-brand-sand hover:border-brand-tan'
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

      {/* Product Info */}
      <div>
        {product.category && (
          <p className="text-xs font-semibold uppercase tracking-wider text-brand-cognac">
            {product.category.name}
          </p>
        )}

        <h1 className="mt-1 font-serif text-2xl font-bold text-brand-espresso sm:text-3xl">
          {product.name}
        </h1>

        <p className="mt-3 text-2xl font-bold text-brand-charcoal">
          {formatPrice(activePrice)}
        </p>

        {product.description && (
          <p className="mt-4 text-sm leading-relaxed text-neutral-700">
            {product.description}
          </p>
        )}

        {/* Size picker */}
        {uniqueSizes.length > 0 && (
          <div className="mt-6">
            <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-600">
              Size
            </label>
            <div className="mt-2 flex flex-wrap gap-2">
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
                    className={`rounded-lg border px-3.5 py-2 text-sm font-medium transition ${
                      active
                        ? 'border-brand-espresso bg-brand-espresso text-white'
                        : 'border-neutral-300 bg-white text-brand-charcoal hover:border-brand-cognac'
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
            <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-600">
              Color
            </label>
            <div className="mt-2 flex flex-wrap gap-2">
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
                    className={`rounded-lg border px-3.5 py-2 text-sm font-medium transition ${
                      active
                        ? 'border-brand-espresso bg-brand-espresso text-white'
                        : 'border-neutral-300 bg-white text-brand-charcoal hover:border-brand-cognac'
                    }`}
                  >
                    {color}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Stock & SKU status */}
        <div className="mt-5 flex items-center gap-3 text-sm">
          {hasVariants && !selectedVariant ? (
            <span className="font-medium text-amber-700">
              This size &amp; color combination is unavailable.
            </span>
          ) : isInStock ? (
            <span className="inline-flex items-center gap-1.5 font-medium text-emerald-700">
              <span className="h-2 w-2 rounded-full bg-emerald-600" />
              In stock ({hasVariants ? `${availableStock} available` : 'Ready'})
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 font-medium text-red-600">
              <span className="h-2 w-2 rounded-full bg-red-600" />
              Out of stock
            </span>
          )}
          {selectedVariant?.sku && (
            <span className="text-xs text-neutral-400">
              SKU: {selectedVariant.sku}
            </span>
          )}
        </div>

        {/* Quantity + Add to Cart */}
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <div className="inline-flex items-center rounded-xl border border-neutral-300 bg-white">
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              className="px-3.5 py-2.5 text-base font-semibold text-neutral-700 hover:text-brand-espresso"
              aria-label="Decrease quantity"
            >
              -
            </button>
            <span className="min-w-10 text-center text-sm font-semibold">{quantity}</span>
            <button
              type="button"
              onClick={() =>
                setQuantity((q) => Math.min(Math.max(1, availableStock), q + 1))
              }
              className="px-3.5 py-2.5 text-base font-semibold text-neutral-700 hover:text-brand-espresso"
              aria-label="Increase quantity"
            >
              +
            </button>
          </div>

          <button
            type="button"
            onClick={handleAddToCart}
            disabled={!isInStock || (hasVariants && !selectedVariant)}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-brand-espresso px-6 py-3 text-sm font-semibold text-white transition hover:bg-brand-cognac disabled:cursor-not-allowed disabled:opacity-50"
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

        {/* Photo Try-On */}
        <div className="mt-4">
          <Link
            href={`/try-on?product=${product.slug}`}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-brand-cognac/40 bg-brand-cream px-5 py-2.5 text-sm font-semibold text-brand-espresso transition hover:border-brand-cognac hover:bg-brand-sand/60"
          >
            <Sparkles className="h-4 w-4 text-brand-cognac" />
            Try On With Your Photo
          </Link>
        </div>

        {/* Phase 2 Customize placeholder */}
        {product.product_type === 'customizable' && (
          <div className="mt-4 rounded-xl border border-brand-tan/70 bg-brand-sand/40 p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-brand-espresso">
                  Custom Design Studio
                </p>
                <p className="text-xs text-neutral-600">
                  Interactive color, material, logo &amp; text customization
                </p>
              </div>
              <button
                type="button"
                disabled
                className="inline-flex cursor-not-allowed items-center gap-1.5 rounded-lg border border-neutral-300 bg-neutral-100 px-4 py-2 text-xs font-semibold text-neutral-500"
              >
                <Palette className="h-3.5 w-3.5" />
                Customize (Coming soon)
              </button>
            </div>
          </div>
        )}

        <div className="mt-6 rounded-xl border border-brand-sand bg-white p-4 text-xs text-neutral-600 space-y-1">
          <p className="font-semibold text-brand-espresso">Payment &amp; Delivery</p>
          <p>Cash on Delivery (COD) available across Pakistan.</p>
        </div>
      </div>
    </div>
  );
}
