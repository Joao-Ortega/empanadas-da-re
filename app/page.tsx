import { Navbar } from "@/components/Navbar";
import { Hero } from "@/components/Hero";
import { StoryCraft } from "@/components/StoryCraft";
import { MenuShowcase } from "@/components/MenuShowcase";
import { PhotoGallery } from "@/components/PhotoGallery";
import { HowToPrepare } from "@/components/HowToPrepare";
import { DeliverySection } from "@/components/DeliverySection";
import { Footer } from "@/components/Footer";
import { FloatingWhatsApp } from "@/components/FloatingWhatsApp";

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col bg-[#FAF6F0] text-[#1F1916]">
      <Navbar />
      <main className="flex-1">
        <Hero />
        <StoryCraft />
        <MenuShowcase />
        <PhotoGallery />
        <HowToPrepare />
        <DeliverySection />
      </main>
      <Footer />
      <FloatingWhatsApp />
    </div>
  );
}
