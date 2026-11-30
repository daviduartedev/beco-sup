"use client";

import {
  createContext,
  use,
  useCallback,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";

import { useCatalog } from "@/components/store/catalog-context";
import { createCartStore, MAX_QUANTITY, setQuantity } from "@/lib/cart-store";
import { cartTotals, type CartLine } from "@/lib/whatsapp";
import { notify } from "@/lib/notifications";

type Removed = { id: string; quantity: number };

type CartContextValue = {
  lines: CartLine[];
  itemCount: number;
  subtotalCents: number;
  unpricedLines: number;
  quantityOf: (id: string) => number;
  add: (id: string) => void;
  change: (id: string, quantity: number) => void;
  remove: (id: string) => void;
  lastRemoved: Removed | null;
  undoRemove: () => void;
  isOpen: boolean;
  setOpen: (open: boolean) => void;
};

const CartContext = createContext<CartContextValue | null>(null);

function itemsText(count: number) {
  return `${count} ${count === 1 ? "item" : "itens"}`;
}

export function CartProvider({ children }: { children: ReactNode }) {
  const { findProduct } = useCatalog();
  const store = useMemo(() => createCartStore((id) => findProduct(id)?.available === true), [findProduct]);
  const state = useSyncExternalStore(
    store.subscribe,
    store.getSnapshot,
    store.getServerSnapshot,
  );
  const [isOpen, setOpen] = useState(false);
  const [lastRemoved, setLastRemoved] = useState<Removed | null>(null);

  const lines = useMemo(
    () =>
      Object.entries(state).flatMap(([id, quantity]) => {
        const product = findProduct(id);
        return product?.available ? [{ product, quantity }] : [];
      }),
    [state, findProduct],
  );
  const totals = useMemo(() => cartTotals(lines), [lines]);

  const change = useCallback((id: string, quantity: number) => {
    store.update((current) => {
      const next = setQuantity(current, id, quantity);
      const name = findProduct(id)?.name ?? "Produto";
      if (quantity <= 0) {
        setLastRemoved({ id, quantity: current[id] ?? 0 });
        notify.info(`${name} removido do carrinho.`, "carrinho");
      } else {
        setLastRemoved((removed) => (removed?.id === id ? null : removed));
        if (quantity > (current[id] ?? 0)) notify.success(`${name}: ${next[id]} no carrinho.`, "carrinho");
        else notify.info(`Quantidade de ${name} atualizada para ${next[id]}.`, "carrinho");
      }
      return next;
    });
  }, [findProduct, store]);

  const value = useMemo<CartContextValue>(
    () => ({
      lines,
      ...totals,
      quantityOf: (id) => state[id] ?? 0,
      add: (id) => {
        const product = findProduct(id);
        if (!product?.available) return;
        change(id, Math.min((state[id] ?? 0) + 1, MAX_QUANTITY));
      },
      change,
      remove: (id) => change(id, 0),
      lastRemoved,
      undoRemove: () => {
        if (lastRemoved) change(lastRemoved.id, lastRemoved.quantity);
      },
      isOpen,
      setOpen,
    }),
    [lines, totals, state, change, lastRemoved, isOpen, findProduct],
  );

  return (
    <CartContext value={value}>
      {children}
    </CartContext>
  );
}

export function useCart() {
  const context = use(CartContext);
  if (!context) throw new Error("useCart precisa estar dentro de CartProvider");
  return context;
}

export { itemsText };
