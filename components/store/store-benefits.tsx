import { HeadphonesIcon, ListChecksIcon, MessageCircleIcon, ShoppingBagIcon } from "lucide-react";

const benefits = [
  { icon: ShoppingBagIcon, label: "Monte seu carrinho" },
  { icon: ListChecksIcon, label: "Confira preço e disponibilidade" },
  { icon: MessageCircleIcon, label: "Pedido pelo WhatsApp" },
  { icon: HeadphonesIcon, label: "Atendimento direto da loja" },
];

export function StoreBenefits() {
  return (
    <div className="bg-background">
      <ul aria-label="Como comprar na Beco" className="mx-auto grid max-w-shop grid-cols-2 gap-2 px-gutter py-4 md:gap-4 lg:grid-cols-4">
        {benefits.map(({ icon: Icon, label }) => (
          <li key={label} className="flex min-h-18 items-center gap-2 rounded-md bg-ink px-3 py-3 text-xs font-medium text-ink-foreground sm:gap-3 sm:px-5 sm:text-sm lg:min-h-16">
            <Icon aria-hidden className="size-5 shrink-0 text-primary sm:size-6" />
            <span>{label}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
