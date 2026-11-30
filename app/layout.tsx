import type { Metadata, Viewport } from "next";
import { Archivo, Manrope } from "next/font/google";
import type { ReactNode } from "react";
import { Notifications } from "@/components/feedback/notifications";

import "react-toastify/ReactToastify.css";
import "./globals.css";

const archivo = Archivo({
  subsets: ["latin"],
  variable: "--font-archivo",
  display: "swap",
});

const heading = Manrope({
  subsets: ["latin"],
  variable: "--font-heading",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Beco Suplementos | Catálogo",
  description:
    "Catálogo da Beco Suplementos: whey, creatina, pré-treino, vitaminas e aminoácidos. Monte o carrinho e envie o pedido pelo WhatsApp.",
};

export const viewport: Viewport = {
  themeColor: "#fccc00",
  colorScheme: "light",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR" className={`${archivo.variable} ${heading.variable}`}>
      <body className="flex min-h-dvh flex-col">{children}<Notifications /></body>
    </html>
  );
}
