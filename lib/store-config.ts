/** WhatsApp da Beco (só dígitos, com DDI e DDD). */
export const STORE_WHATSAPP_NUMBER = "5548996270734";

function digitsOnly(value: string | undefined) {
  const digits = value?.replace(/\D/g, "") ?? "";
  return digits.length >= 10 ? digits : undefined;
}

export const storeConfig = {
  name: "Beco Suplementos",
  /** `NEXT_PUBLIC_WHATSAPP_NUMBER` no build substitui o número da loja (ex.: em testes). */
  whatsappNumber: digitsOnly(process.env.NEXT_PUBLIC_WHATSAPP_NUMBER) ?? STORE_WHATSAPP_NUMBER,
  instagramUrl: "https://www.instagram.com/becosuplementos/",
  /** Endereço e horário ainda pendentes de confirmação pela Beco. */
  address: null as string | null,
  openingHours: null as string | null,
};
