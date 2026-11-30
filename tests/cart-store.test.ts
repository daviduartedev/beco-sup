import assert from "node:assert/strict";
import { test } from "node:test";
import { CART_STORAGE_KEY, createCartStore, MAX_QUANTITY, sanitizeCart, setQuantity } from "../lib/cart-store.ts";

test("quantidades não finitas não corrompem um carrinho válido", () => {
  const state = { whey: 2 };
  for (const value of [NaN, Infinity, -Infinity]) {
    assert.deepEqual(setQuantity(state, "whey", value), state);
  }
});

test("limites, frações e remoção preservam os demais produtos", () => {
  assert.deepEqual(setQuantity({ whey: 2 }, "creatina", 500), { whey: 2, creatina: MAX_QUANTITY });
  assert.deepEqual(setQuantity({ whey: 2 }, "whey", 1.9), { whey: 1 });
  assert.deepEqual(setQuantity({ whey: 2, creatina: 3 }, "whey", -2), { creatina: 3 });
});

test("dados salvos inválidos nunca entram no pedido", () => {
  for (const raw of [null, [], "{}", { whey: "3" }, { whey: NaN }, { whey: -1 }]) {
    assert.deepEqual(sanitizeCart(raw, () => true), {});
  }
  assert.deepEqual(sanitizeCart({ whey: 2, oculto: 3 }, (id) => id === "whey"), { whey: 2 });
});

function browserStorage(initial: string | null) {
  const events = new EventTarget();
  let saved = initial;
  const fakeWindow = {
    localStorage: { getItem: () => saved, setItem: (_key: string, value: string) => { saved = value; } },
    addEventListener: events.addEventListener.bind(events),
    removeEventListener: events.removeEventListener.bind(events),
  };
  Object.defineProperty(globalThis, "window", { configurable: true, value: fakeWindow });
  return {
    fakeWindow,
    change(value: string | null, key: string | null = CART_STORAGE_KEY) {
      saved = value;
      events.dispatchEvent(Object.assign(new Event("storage"), { key }));
    },
    cleanup: () => Reflect.deleteProperty(globalThis, "window"),
  };
}

test("limpar o armazenamento em outra aba esvazia o carrinho aberto", (t) => {
  const browser = browserStorage('{"whey":2}');
  const store = createCartStore(() => true);
  const unsubscribe = store.subscribe(() => {});
  t.after(() => { unsubscribe(); browser.cleanup(); });
  assert.deepEqual(store.getSnapshot(), { whey: 2 });
  browser.change(null, null);
  assert.deepEqual(store.getSnapshot(), {});
});

test("alterações entre abas são filtradas pela disponibilidade atual", (t) => {
  const browser = browserStorage(null);
  const store = createCartStore((id) => id === "whey");
  const unsubscribe = store.subscribe(() => {});
  t.after(() => { unsubscribe(); browser.cleanup(); });
  browser.change('{"whey":3,"oculto":4}');
  assert.deepEqual(store.getSnapshot(), { whey: 3 });
  browser.change("conteúdo corrompido");
  assert.deepEqual(store.getSnapshot(), {});
});

test("o carrinho continua em memória quando o navegador bloqueia armazenamento", (t) => {
  const browser = browserStorage(null);
  browser.fakeWindow.localStorage.setItem = () => { throw new Error("QuotaExceededError"); };
  const store = createCartStore(() => true);
  const unsubscribe = store.subscribe(() => {});
  t.after(() => { unsubscribe(); browser.cleanup(); });
  assert.doesNotThrow(() => store.update((state) => setQuantity(state, "whey", 2)));
  assert.deepEqual(store.getSnapshot(), { whey: 2 });
});

test("uma alteração no carrinho recusa produtos indisponíveis", (t) => {
  const browser = browserStorage(null);
  const store = createCartStore((id) => id === "whey");
  const unsubscribe = store.subscribe(() => {});
  t.after(() => { unsubscribe(); browser.cleanup(); });
  store.update(() => ({ whey: 2, oculto: 1 }));
  assert.deepEqual(store.getSnapshot(), { whey: 2 });
});
