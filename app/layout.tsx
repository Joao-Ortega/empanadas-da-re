import type { Metadata } from "next";
import { Playfair_Display, Plus_Jakarta_Sans } from "next/font/google";
import { CartProvider } from "@/components/CartProvider";
import { CartDrawer } from "@/components/CartDrawer";
import "./globals.css";

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-display",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Empanadas da Rê | Empanadas Argentinas Artesanais em Brasília",
  description:
    "Empanadas argentinas artesanais feitas à mão pela Rê, em Brasília (DF). Massa leve, recheio generoso e sabores salgados e doces entregues congelados para assar em casa.",
  openGraph: {
    title: "Empanadas da Rê | Empanadas Argentinas Artesanais",
    description:
      "Receita de família com massa leve e recheio generoso. Entregamos congeladas em todo o DF e Entorno, com frete grátis no Paranoá e Itapoã.",
    locale: "pt_BR",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="pt-BR"
      className={`${jakarta.variable} ${playfair.variable} scroll-smooth antialiased`}
    >
      <body className="min-h-screen bg-[#FAF6F0] text-[#1F1916] font-sans selection:bg-[#9E4735]/20 selection:text-[#1F1916]">
        <CartProvider>
          {children}
          <CartDrawer />
        </CartProvider>
      </body>
    </html>
  );
}
