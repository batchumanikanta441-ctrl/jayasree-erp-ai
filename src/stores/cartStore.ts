import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { CartItem, Product } from '@/types';

interface CartStore {
  items: CartItem[];
  addItem: (product: Product, quantity?: number) => void;
  removeItem: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  getSubtotal: () => number;
  getGstAmount: () => number;
  getShippingCharges: () => number;
  getTotalAmount: () => number;
  getItemCount: () => number;
}

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],

      addItem: (product: Product, quantity = 1) => {
        set((state) => {
          const existing = state.items.find(item => item.productId === product.id);
          if (existing) {
            return {
              items: state.items.map(item =>
                item.productId === product.id
                  ? { ...item, quantity: Math.min(item.quantity + quantity, product.maxOrderQty) }
                  : item
              ),
            };
          }
          return {
            items: [...state.items, { productId: product.id, product, quantity: Math.max(quantity, product.minOrderQty) }],
          };
        });
      },

      removeItem: (productId: string) => {
        set((state) => ({
          items: state.items.filter(item => item.productId !== productId),
        }));
      },

      updateQuantity: (productId: string, quantity: number) => {
        set((state) => ({
          items: state.items.map(item =>
            item.productId === productId
              ? { ...item, quantity: Math.max(1, quantity) }
              : item
          ),
        }));
      },

      clearCart: () => set({ items: [] }),

      getSubtotal: () => {
        return get().items.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
      },

      getGstAmount: () => {
        return get().items.reduce((sum, item) => {
          const lineTotal = item.product.price * item.quantity;
          return sum + (lineTotal * item.product.gstRate / 100);
        }, 0);
      },

      getShippingCharges: () => {
        const subtotal = get().getSubtotal();
        if (subtotal >= 100000) return 0; // Free shipping over 1L
        if (subtotal >= 50000) return 2000;
        return 3500;
      },

      getTotalAmount: () => {
        return get().getSubtotal() + get().getGstAmount() + get().getShippingCharges();
      },

      getItemCount: () => {
        return get().items.reduce((sum, item) => sum + item.quantity, 0);
      },
    }),
    {
      name: 'jayasree-cart',
    }
  )
);
