"use client";

import { useState } from "react";
import { ArrowLeftIcon, CheckIcon, MinusIcon, PlusIcon, ShoppingCartIcon } from "lucide-react";

import { CartProvider, useCart } from "@/components/store/cart-provider";
import { CartSheet } from "@/components/store/cart-sheet";
import { CatalogProvider } from "@/components/store/catalog-context";
import { SiteFooter } from "@/components/store/site-footer";
import { SiteHeader } from "@/components/store/site-header";
import { WhatsappLogo } from "@/components/store/whatsapp-logo";
import { Button, LinkButton } from "@/components/ui/button";
import { MAX_QUANTITY } from "@/lib/cart-store";
import { formatPrice, versionLabel, type Category, type Product } from "@/lib/catalog";
import { storeConfig } from "@/lib/store-config";
import { buildCartMessage, buildRestockMessage, whatsappUrl } from "@/lib/whatsapp";
import { ToastNotice } from "@/components/feedback/toast-notice";

type Props = { product: Product; products: Product[]; categories: Category[] };

export function ProductDetails({ product, products, categories }: Props) {
  return (
    <CatalogProvider categories={categories} products={products}>
      <CartProvider>
        <SiteHeader activeCategory={product.category} />
        <main className="mx-auto w-full max-w-shop flex-1 px-gutter py-6 md:py-10">
          <ProductContent product={product} />
        </main>
        <SiteFooter onCategoryLink={(category) => { window.location.href = `/?categoria=${encodeURIComponent(category)}#catalogo`; }} />
        <CartSheet />
      </CartProvider>
    </CatalogProvider>
  );
}

function ProductContent({ product }: { product: Product }) {
  const images = [...new Set([product.image, ...product.images])];
  const [activeImage, setActiveImage] = useState(product.image);
  const [quantity, setQuantity] = useState(1);
  const { quantityOf, change, setOpen } = useCart();
  const alreadyInCart = quantityOf(product.id);
  const atLimit = alreadyInCart + quantity > MAX_QUANTITY;
  const version = versionLabel(product);
  const price = product.priceCents === null ? "Consulte o preço" : formatPrice(product.priceCents);
  const message = product.available
    ? buildCartMessage([{ product, quantity }])
    : buildRestockMessage(product);

  function addToCart() {
    if (!product.available || atLimit) return;
    change(product.id, alreadyInCart + quantity);
    setOpen(true);
  }

  return (
    <div className="flex flex-col gap-6">
      {atLimit && <ToastNotice kind="warning" message={`O carrinho aceita até ${MAX_QUANTITY} unidades por produto. Ajuste a quantidade.`} id="limite-carrinho" />}
      <LinkButton href="/#catalogo" variant="link" className="h-control-sm self-start px-0">
        <ArrowLeftIcon aria-hidden className="size-4" />
        Voltar ao catálogo
      </LinkButton>
      <div className="grid items-start gap-6 lg:grid-cols-2 lg:gap-12">
        <section aria-label="Fotos do produto" className="flex min-w-0 flex-col gap-3">
          <div className="overflow-hidden rounded-lg bg-media">
            <img src={activeImage} alt={`${product.name}${version ? `, ${version}` : ""}`} width={640} height={640} className="aspect-square w-full object-contain" />
          </div>
          {images.length > 1 && (
            <div className="flex flex-wrap gap-2">
              {images.map((image, index) => (
                <Button
                  key={image}
                  variant="outline"
                  className={`size-20 overflow-hidden p-0 ${activeImage === image ? "border-primary ring-2 ring-primary" : "border-border"}`}
                  aria-label={`Ver foto ${index + 1} de ${images.length}`}
                  aria-pressed={activeImage === image}
                  onPress={() => setActiveImage(image)}
                >
                  <img src={image} alt="" className="size-full object-cover" />
                </Button>
              ))}
            </div>
          )}
        </section>
        <div className="flex min-w-0 flex-col gap-6 lg:sticky lg:top-48">
          <div>
            <p className="text-sm font-semibold text-muted-foreground">{product.brand}</p>
            <h1 className="mt-2 font-headline text-3xl leading-tight md:text-4xl">{product.name}</h1>
            {version && <p className="mt-2 text-muted-foreground">{version}</p>}
          </div>
          <div className="flex flex-col gap-2">
            <p className="font-headline text-3xl tabular-nums">{price}</p>
            <p className="flex items-center gap-2 text-sm font-semibold">
              {product.available && <CheckIcon aria-hidden className="size-4 text-success" />}
              {product.available ? "Disponível" : "Indisponível"}
            </p>
          </div>
          <div className="flex flex-col gap-3 rounded-lg border border-border bg-card p-4">
            {product.available && (
              <>
                <div className="flex items-center justify-between gap-4">
                  <span id="quantity-label" className="text-sm font-semibold">Quantidade</span>
                  <div role="group" aria-labelledby="quantity-label" className="flex items-center gap-2">
                    <Button variant="outline" size="icon-lg" aria-label="Diminuir quantidade" isDisabled={quantity <= 1} onPress={() => setQuantity(quantity - 1)}>
                      <MinusIcon aria-hidden className="size-4" />
                    </Button>
                    <output className="min-w-6 text-center font-semibold tabular-nums">{quantity}</output>
                    <Button variant="outline" size="icon-lg" aria-label="Aumentar quantidade" isDisabled={quantity >= MAX_QUANTITY} onPress={() => setQuantity(quantity + 1)}>
                      <PlusIcon aria-hidden className="size-4" />
                    </Button>
                  </div>
                </div>
                <Button size="lg" className="w-full" isDisabled={atLimit} onPress={addToCart}>
                  <ShoppingCartIcon aria-hidden className="size-4" />
                  Adicionar ao carrinho
                </Button>
                {atLimit && <p role="status" className="text-sm text-muted-foreground">O carrinho aceita até {MAX_QUANTITY} unidades por produto. Ajuste a quantidade.</p>}
              </>
            )}
            <LinkButton
              href={whatsappUrl(storeConfig.whatsappNumber, message)}
              target="_blank"
              rel="noopener noreferrer"
              size="lg"
              variant={product.available ? "outline" : "default"}
              className="w-full whitespace-normal text-center"
            >
              <WhatsappLogo className="size-4 shrink-0" />
              {product.available ? "Consultar no WhatsApp" : "Perguntar sobre reposição"}
            </LinkButton>
          </div>
          {product.description && (
            <section aria-labelledby="product-description">
              <h2 id="product-description" className="font-headline text-xl">Sobre o produto</h2>
              <p className="mt-2 whitespace-pre-line text-muted-foreground">{product.description}</p>
            </section>
          )}
          <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-6 gap-y-3 border-t border-border pt-5 text-sm">
            <dt className="text-muted-foreground">Marca</dt><dd>{product.brand}</dd>
            <dt className="text-muted-foreground">Categoria</dt><dd>{product.categoryName}</dd>
            {product.size && <><dt className="text-muted-foreground">Tamanho</dt><dd>{product.size}</dd></>}
            {product.flavor && <><dt className="text-muted-foreground">Sabor</dt><dd>{product.flavor}</dd></>}
          </dl>
        </div>
      </div>
    </div>
  );
}
