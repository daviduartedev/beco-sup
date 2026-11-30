/** Quantidades do carrinho por id de produto, persistidas no navegador. */
export type CartState = Readonly<Record<string, number>>;

export const CART_STORAGE_KEY = "beco-carrinho-v2";
export const MAX_QUANTITY = 99;

const EMPTY: CartState = Object.freeze({});

/** Mantém só entradas válidas: produto conhecido, disponível e quantidade inteira. */
export function sanitizeCart(
  raw: unknown,
  isPurchasable: (id: string) => boolean,
): CartState {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return EMPTY;
  const clean: Record<string, number> = {};
  for (const [id, quantity] of Object.entries(raw)) {
    if (Number.isSafeInteger(quantity) && (quantity as number) > 0 && isPurchasable(id)) {
      clean[id] = Math.min(quantity as number, MAX_QUANTITY);
    }
  }
  return Object.keys(clean).length ? clean : EMPTY;
}

export function setQuantity(state: CartState, id: string, quantity: number): CartState {
  if (!Number.isFinite(quantity)) return state;
  const next = { ...state };
  const clamped = Math.min(Math.max(Math.trunc(quantity), 0), MAX_QUANTITY);
  if (clamped === 0) delete next[id];
  else next[id] = clamped;
  return Object.keys(next).length ? next : EMPTY;
}

export function createCartStore(isPurchasable: (id: string) => boolean) {
  let state: CartState = EMPTY;
  let loaded = false;
  const listeners = new Set<() => void>();

  function read() {
    try {
      const saved = window.localStorage.getItem(CART_STORAGE_KEY);
      return sanitizeCart(saved ? JSON.parse(saved) : null, isPurchasable);
    } catch {
      return EMPTY;
    }
  }

  function emit() {
    listeners.forEach((listener) => listener());
  }

  function onStorage(event: StorageEvent) {
    if (event.key !== CART_STORAGE_KEY && event.key !== null) return;
    state = read();
    emit();
  }

  return {
    subscribe(listener: () => void) {
      if (!loaded) {
        state = read();
        loaded = true;
      }
      if (listeners.size === 0) window.addEventListener("storage", onStorage);
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
        if (listeners.size === 0) window.removeEventListener("storage", onStorage);
      };
    },
    getSnapshot: () => state,
    getServerSnapshot: () => EMPTY,
    update(change: (current: CartState) => CartState) {
      state = sanitizeCart(change(state), isPurchasable);
      try {
        window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(state));
      } catch {
        // Armazenamento indisponível (modo privado ou cota): o carrinho segue em memória.
      }
      emit();
    },
  };
}
