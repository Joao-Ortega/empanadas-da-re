import type { Metadata } from "next";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { CheckoutClient } from "@/components/CheckoutClient";

export const metadata: Metadata = {
  title: "Finalizar Pedido | Empanadas da Rê",
  description:
    "Revise seu carrinho, escolha a região de entrega no Distrito Federal e envie seu pedido de empanadas artesanais congeladas pelo WhatsApp.",
};

export default function CheckoutPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#FAF6F0] text-[#1F1916]">
      <Navbar />
      <main className="flex-1">
        <CheckoutClient />
      </main>
      <Footer />
    </div>
  );
}
