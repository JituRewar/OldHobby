'use client';

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { CartItem } from '@/types';
import { broadcastSyncEvent, subscribeToSyncEvents } from './sync-store';

interface CartState {
  items: CartItem[];
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  toggleCart: () => void;
  addItem: (item: Omit<CartItem, 'quantity'>, quantity?: number) => void;
  removeItem: (productId: string) => void;
  changeQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  subtotal: () => number;
  itemCount: () => number;
  syncFromRemote: (items: CartItem[]) => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      isOpen: false,

      openCart: () => set({ isOpen: true }),
      closeCart: () => set({ isOpen: false }),
      toggleCart: () => set((state) => ({ isOpen: !state.isOpen })),

      syncFromRemote: (newItems: CartItem[]) => {
        set({ items: newItems });
      },

      addItem: (item, quantity = 1) => {
        set((state) => {
          const existing = state.items.find((i) => i.productId === item.productId);
          let newItems: CartItem[];

          if (existing) {
            const nextQty = Math.min(existing.quantity + quantity, existing.maxStock);
            newItems = state.items.map((i) =>
              i.productId === item.productId ? { ...i, quantity: nextQty } : i
            );
          } else {
            newItems = [...state.items, { ...item, quantity: Math.min(quantity, item.maxStock) }];
          }

          broadcastSyncEvent('CART_UPDATED', { items: newItems, action: `Added ${item.title}` });
          return { items: newItems, isOpen: true };
        });
      },

      removeItem: (productId) => {
        set((state) => {
          const newItems = state.items.filter((i) => i.productId !== productId);
          broadcastSyncEvent('CART_UPDATED', { items: newItems, action: 'Removed Item' });
          return { items: newItems };
        });
      },

      changeQuantity: (productId, quantity) => {
        set((state) => {
          const newItems = state.items
            .map((i) =>
              i.productId === productId
                ? { ...i, quantity: Math.max(1, Math.min(quantity, i.maxStock)) }
                : i
            )
            .filter((i) => i.quantity > 0);

          broadcastSyncEvent('CART_UPDATED', { items: newItems, action: 'Updated Quantity' });
          return { items: newItems };
        });
      },

      clearCart: () => {
        broadcastSyncEvent('CART_UPDATED', { items: [], action: 'Cleared Cart' });
        set({ items: [] });
      },

      subtotal: () =>
        get().items.reduce((sum, i) => sum + i.price * i.quantity, 0),

      itemCount: () => get().items.reduce((sum, i) => sum + i.quantity, 0),
    }),
    {
      name: 'oldhobby-cart',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ items: state.items }),
    }
  )
);

// Initialize cross-tab sync listener
if (typeof window !== 'undefined') {
  subscribeToSyncEvents((type, payload) => {
    if (type === 'CART_UPDATED' && payload?.items) {
      useCartStore.getState().syncFromRemote(payload.items);
    }
  });
}

