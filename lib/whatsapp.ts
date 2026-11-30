import { formatPrice, versionLabel, type Product } from "./catalog.ts";

export type CartLine = { product: Product; quantity: number };

export function lineTotalCents(line: CartLine) {
  return line.product.priceCents === null
    ? null
    : line.product.priceCents * line.quantity;
}

export function cartTotals(lines: CartLine[]) {
  let subtotalCents = 0;
  let itemCount = 0;
  let unpricedLines = 0;
  for (const line of lines) {
    itemCount += line.quantity;
    const total = lineTotalCents(line);
    if (total === null) unpricedLines += 1;
    else subtotalCents += total;
  }
  return { subtotalCents, itemCount, unpricedLines };
}

function productLabel(product: Product) {
  return `${product.name} ${product.brand} (${versionLabel(product)})`;
}

export function buildCartMessage(lines: CartLine[]) {
  const { subtotalCents, unpricedLines } = cartTotals(lines);
  const items = lines.map((line) => {
    const total = lineTotalCents(line);
    const price = total === null ? "preço a consultar" : formatPrice(total);
    return `• ${line.quantity} x ${productLabel(line.product)}: ${price}`;
  });

  return [
    "Olá, Beco! Gostaria de fazer este pedido:",
    "",
    ...items,
    "",
    `Subtotal estimado: ${formatPrice(subtotalCents)}`,
    ...(unpricedLines
      ? ["Itens com preço a consultar não entram no subtotal."]
      : []),
    "",
    "Podem confirmar os valores e a disponibilidade?",
  ].join("\n");
}

export function buildRestockMessage(product: Product) {
  return [
    "Olá, Beco! Este produto aparece como indisponível no catálogo:",
    "",
    `• ${productLabel(product)}`,
    "",
    "Têm previsão de reposição?",
  ].join("\n");
}

export function whatsappUrl(number: string, message: string) {
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}
