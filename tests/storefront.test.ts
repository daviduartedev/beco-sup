import assert from "node:assert/strict";
import { test } from "node:test";

import { parsePrice, queryCatalog, slugify, type Product } from "../lib/catalog.ts";
import { MAX_QUANTITY, sanitizeCart, setQuantity } from "../lib/cart-store.ts";
import { buildCartMessage, buildRestockMessage, cartTotals, whatsappUrl } from "../lib/whatsapp.ts";

function product(fields: Partial<Product> & Pick<Product, "id" | "name" | "brand" | "category">): Product {
  return {
    slug: fields.id,
    categoryName: fields.category,
    size: null,
    flavor: null,
    description: null,
    priceCents: null,
    available: true,
    image: "/midia/x/capa.jpg",
    images: [],
    ...fields,
  };
}

const products: Product[] = [
  product({ id: "whey-choc", name: "Whey concentrado", brand: "Beco Lab", category: "whey", categoryName: "Whey", size: "900 g", flavor: "Chocolate", priceCents: 12990 }),
  product({ id: "creatina-300", name: "Creatina monohidratada", brand: "Ponto Forte", category: "creatina", categoryName: "Creatina", size: "300 g", flavor: "Sem sabor", priceCents: 7990 }),
  product({ id: "creatina-sabor", name: "Creatina com sabor", brand: "Beco Lab", category: "creatina", categoryName: "Creatina", size: "250 g", flavor: "Frutas vermelhas", priceCents: 8490, available: false }),
  product({ id: "pre-tropical", name: "Pré-treino tropical", brand: "Ponto Forte", category: "pre-treino", categoryName: "Pré-treino", size: "300 g", flavor: "Maracujá", priceCents: 9990 }),
  product({ id: "omega", name: "Ômega 3", brand: "Vita Diária", category: "vitaminas", categoryName: "Vitaminas", size: "120 cápsulas" }),
  product({ id: "bcaa", name: "BCAA 2:1:1", brand: "Ponto Forte", category: "aminoacidos", categoryName: "Aminoácidos", size: "120 cápsulas", priceCents: 6990 }),
];
const byId = (id: string) => products.find((p) => p.id === id) as Product;

test("busca ignora acentos e combina nome, marca e sabor", () => {
  const ids = queryCatalog(products, { search: "pre treino maracuja", category: "todos", sort: "destaques" }).map((p) => p.id);
  assert.deepEqual(ids, ["pre-tropical"]);
  const byCategoryName = queryCatalog(products, { search: "aminoacidos", category: "todos", sort: "destaques" });
  assert.deepEqual(byCategoryName.map((p) => p.id), ["bcaa"]);
});

test("filtro por categoria e busca sem resultado", () => {
  const creatinas = queryCatalog(products, { search: "", category: "creatina", sort: "destaques" });
  assert.equal(creatinas.length, 2);
  assert.equal(queryCatalog(products, { search: "whey", category: "creatina", sort: "destaques" }).length, 0);
});

test("ordenação por preço deixa itens sem preço no fim", () => {
  for (const sort of ["menor-preco", "maior-preco"] as const) {
    const prices = queryCatalog(products, { search: "", category: "todos", sort }).map((p) => p.priceCents);
    const firstNull = prices.indexOf(null);
    assert.ok(prices.slice(firstNull).every((value) => value === null));
    const priced = prices.slice(0, firstNull) as number[];
    assert.deepEqual(priced, [...priced].sort((a, b) => (sort === "menor-preco" ? a - b : b - a)));
  }
});

test("carrinho salvo descarta itens inválidos e indisponíveis", () => {
  const cart = sanitizeCart(
    { "whey-choc": 2, "creatina-sabor": 1, inexistente: 3, "creatina-300": 1.5, bcaa: 500 },
    (id) => products.find((p) => p.id === id)?.available === true,
  );
  assert.deepEqual(cart, { "whey-choc": 2, bcaa: MAX_QUANTITY });
  assert.deepEqual(sanitizeCart("lixo", () => true), {});
});

test("ajuste de quantidade remove o item ao chegar a zero", () => {
  let cart = setQuantity({}, "a", 2);
  cart = setQuantity(cart, "b", 1);
  cart = setQuantity(cart, "a", 0);
  assert.deepEqual(cart, { b: 1 });
});

test("mensagem do WhatsApp lista produto, versão, quantidade e subtotal", () => {
  const lines = [
    { product: byId("whey-choc"), quantity: 2 },
    { product: byId("creatina-300"), quantity: 1 },
    { product: byId("omega"), quantity: 1 },
  ];
  assert.deepEqual(cartTotals(lines), { subtotalCents: 33970, itemCount: 4, unpricedLines: 1 });

  const message = buildCartMessage(lines);
  assert.match(message, /• 2 x Whey concentrado Beco Lab \(900 g · Chocolate\): R\$\s259,80/);
  assert.match(message, /• 1 x Creatina monohidratada Ponto Forte \(300 g · Sem sabor\): R\$\s79,90/);
  assert.match(message, /• 1 x Ômega 3 Vita Diária \(120 cápsulas\): preço a consultar/);
  assert.match(message, /Subtotal estimado: R\$\s339,70/);
  assert.ok(!message.includes("—"));

  const url = new URL(whatsappUrl("5500000000000", message));
  assert.equal(url.origin + url.pathname, "https://wa.me/5500000000000");
  assert.equal(url.searchParams.get("text"), message);
});

test("mensagem de reposição identifica a versão indisponível", () => {
  const message = buildRestockMessage(byId("creatina-sabor"));
  assert.match(message, /Creatina com sabor Beco Lab \(250 g · Frutas vermelhas\)/);
  assert.match(message, /reposição/);
});

test("preço digitado no painel vira centavos", () => {
  assert.equal(parsePrice("129,90"), 12990);
  assert.equal(parsePrice("R$ 1.299,90"), 129990);
  assert.equal(parsePrice("49.9"), 4990);
  assert.equal(parsePrice("  "), null);
  assert.equal(parsePrice("abc"), "invalido");
  assert.equal(parsePrice("12,345"), "invalido");
});

test("slug sem acentos e sem espaços", () => {
  assert.equal(slugify("Pré-treino Tropical 300 g Maracujá"), "pre-treino-tropical-300-g-maracuja");
});
