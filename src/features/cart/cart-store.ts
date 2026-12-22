import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

type CartItems = Record<string, number>;

interface CartState {
  items: CartItems;
  carts: Record<string, CartItems>;
  activeAccountId: string | null;
  switchAccount: (accountId: string | null) => void;
  addItem: (id: string) => void;
  removeItem: (id: string) => void;
  setQuantity: (id: string, quantity: number) => void;
  clearCart: () => void;
}

const isValidProductId = (id: string) => /^[a-f\d]{24}$/i.test(id);

const cleanCartItems = (items: unknown): CartItems => {
  if (!items || typeof items !== "object" || Array.isArray(items)) return {};

  return Object.fromEntries(
    Object.entries(items).filter(
      ([id, quantity]) =>
        isValidProductId(id) &&
        typeof quantity === "number" &&
        Number.isInteger(quantity) &&
        quantity > 0,
    ),
  );
};

const cleanCarts = (carts: unknown): Record<string, CartItems> => {
  if (!carts || typeof carts !== "object" || Array.isArray(carts)) return {};

  return Object.fromEntries(
    Object.entries(carts).map(([accountId, items]) => [
      accountId,
      cleanCartItems(items),
    ]),
  );
};

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: {},
      carts: {},
      activeAccountId: null,

      switchAccount: (accountId) =>
        set((state) => ({
          activeAccountId: accountId,
          items: accountId ? cleanCartItems(state.carts[accountId]) : {},
        })),

      addItem: (id) =>
        set((state) => {
          if (!state.activeAccountId || !isValidProductId(id)) return state;

          const items = {
            ...state.items,
            [id]: (state.items[id] ?? 0) + 1,
          };

          return {
            items,
            carts: { ...state.carts, [state.activeAccountId]: items },
          };
        }),

      removeItem: (id) =>
        set((state) => {
          if (!state.activeAccountId) return state;

          const items = { ...state.items };
          delete items[id];

          return {
            items,
            carts: { ...state.carts, [state.activeAccountId]: items },
          };
        }),

      setQuantity: (id, quantity) =>
        set((state) => {
          if (!state.activeAccountId || !isValidProductId(id)) return state;

          const items = { ...state.items };

          if (quantity <= 0) delete items[id];
          else if (Number.isInteger(quantity)) items[id] = quantity;
          else return state;

          return {
            items,
            carts: { ...state.carts, [state.activeAccountId]: items },
          };
        }),

      clearCart: () =>
        set((state) => {
          if (!state.activeAccountId) return { items: {} };

          return {
            items: {},
            carts: { ...state.carts, [state.activeAccountId]: {} },
          };
        }),
    }),
    {
      name: "greenbasket-cart",
      storage: createJSONStorage(() => ({
        getItem: (name) =>
          typeof window === "undefined" ? null : window.localStorage.getItem(name),
        setItem: (name, value) => {
          if (typeof window !== "undefined") window.localStorage.setItem(name, value);
        },
        removeItem: (name) => {
          if (typeof window !== "undefined") window.localStorage.removeItem(name);
        },
      })),
      skipHydration: true,
      version: 2,
      migrate: (persistedState, version) => {
        if (version < 2) {
          return {
            items: {},
            carts: {},
            activeAccountId: null,
          } as CartState;
        }

        const previous = persistedState as {
          carts?: unknown;
          activeAccountId?: unknown;
        };

        const carts = cleanCarts(previous?.carts);
        const activeAccountId =
          typeof previous?.activeAccountId === "string"
            ? previous.activeAccountId
            : null;

        return {
          items: activeAccountId ? cleanCartItems(carts[activeAccountId]) : {},
          carts,
          activeAccountId,
        } as CartState;
      },
      partialize: (state) => ({
        carts: state.carts,
        activeAccountId: state.activeAccountId,
      }),
    },
  ),
);