import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

interface CartState {
  items: Record<string, number>;
  addItem: (id: string) => void;
  removeItem: (id: string) => void;
  setQuantity: (id: string, quantity: number) => void;
  clearCart: () => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: {},
      addItem: (id) =>
        set((state) => ({
          items: {
            ...state.items,
            [id]: (state.items[id] ?? 0) + 1,
          },
        })),
      removeItem: (id) =>
        set((state) => {
          const items = { ...state.items };
          delete items[id];
          return { items };
        }),
      setQuantity: (id, quantity) =>
        set((state) => {
          if (quantity <= 0) {
            const items = { ...state.items };
            delete items[id];
            return { items };
          }
          return { items: { ...state.items, [id]: quantity } };
        }),
      clearCart: () => set({ items: {} }),
    }),
    {
      name: "greenbasket-cart",
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      partialize: (state) => ({ items: state.items }),
    },
  ),
);