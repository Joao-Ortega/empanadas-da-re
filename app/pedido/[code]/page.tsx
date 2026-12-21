import type { Metadata } from "next";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { OrderStatusClient } from "@/components/OrderStatusClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Acompanhar Pedido | Empanadas da Rê",
  robots: { index: false, follow: false },
};

export default async function OrderStatusPage({
  params,
  searchParams,
}: {
  params: Promise<{ code: string }>;
  searchParams: Promise<{ t?: string }>;
}) {
  const { code } = await params;
  const { t } = await searchParams;

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF6F0] text-[#1F1916]">
      <Navbar />
      <main className="flex-1">
        <OrderStatusClient code={code} token={t ?? ""} />
      </main>
      <Footer />
    </div>
  );
}
