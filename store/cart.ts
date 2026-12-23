'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface CartItem {
  key: string; // `${productId}:${variantId ?? 'default'}`
  productId: string;
  variantId: string | null;
  name: string;
  slug: string;
  imageUrl: string | null;
  size: string | null;
  color: string | null;
  unitPrice: number; // Display only; server recalculates real prices from DB
  quantity: number;
  maxStock: number;
}

interface CartState {
  items: CartItem[];
  isDrawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  addItem: (item: Omit<CartItem, 'key'>) => void;
  updateQuantity: (key: string, quantity: number) => void;
  removeItem: (key: string) => void;
  clearCart: () => void;
}

export function buildCartKey(productId: string, variantId: string | null) {
  return `${productId}:${variantId ?? 'default'}`;
}

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      isDrawerOpen: false,
      openDrawer: () => set({ isDrawerOpen: true }),
      closeDrawer: () => set({ isDrawerOpen: false }),
      addItem: (incoming) =>
        set((state) => {
          const key = buildCartKey(incoming.productId, incoming.variantId);
          const existing = state.items.find((i) => i.key === key);
          if (existing) {
            const nextQty = Math.min(
              existing.quantity + incoming.quantity,
              incoming.maxStock
            );
            return {
              items: state.items.map((i) =>
                i.key === key
                  ? {
                      ...i,
                      quantity: Math.max(1, nextQty),
                      maxStock: incoming.maxStock,
                      unitPrice: incoming.unitPrice,
                    }
                  : i
              ),
            };
          }
          return {
            items: [
              ...state.items,
              {
                ...incoming,
                key,
                quantity: Math.min(Math.max(1, incoming.quantity), incoming.maxStock),
              },
            ],
          };
        }),
      updateQuantity: (key, quantity) =>
        set((state) => {
          if (quantity <= 0) {
            return { items: state.items.filter((i) => i.key !== key) };
          }
          return {
            items: state.items.map((i) =>
              i.key === key
                ? { ...i, quantity: Math.min(quantity, i.maxStock) }
                : i
            ),
          };
        }),
      removeItem: (key) =>
        set((state) => ({
          items: state.items.filter((i) => i.key !== key),
        })),
      clearCart: () => set({ items: [] }),
    }),
    {
      name: 'hide-and-wear-cart',
      partialize: (state) => ({ items: state.items }),
    }
  )
);
