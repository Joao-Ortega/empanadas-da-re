import type { StaticImageData } from "next/image";

import Logo1 from "@/public/images/Logo1.jpeg";
import Logo2 from "@/public/images/Logo2.jpeg";
import Logo4 from "@/public/images/Logo4.jpeg";
import Logo5 from "@/public/images/Logo5.jpeg";
import Logo6 from "@/public/images/Logo6.jpeg";
import Logo7 from "@/public/images/Logo7.jpeg";
import Logo8 from "@/public/images/Logo8.jpeg";
import Logo10 from "@/public/images/Logo10.jpeg";
import Logo11 from "@/public/images/Logo11.jpeg";
import Logo12 from "@/public/images/lOGO12.jpeg";

export type EmpanadaCategory = "salgada" | "doce";

export interface EmpanadaItem {
  id: number;
  name: string;
  desc: string;
  category: EmpanadaCategory;
  price: number;
  priceFormatted: string;
  badge: string;
  isVegetarian?: boolean;
  isWholeWheat?: boolean;
}

export interface DeliveryRegion {
  id: string;
  name: string;
  price: string;
  isFree?: boolean;
  isCustom?: boolean;
}

export interface GalleryPhoto {
  id: string;
  src: StaticImageData;
  alt: string;
  caption: string;
  tag: "Assada" | "Processo" | "Ingredientes" | "Artesanal";
  aspect: "landscape" | "portrait";
  colSpan?: "md:col-span-2";
}

export const DEFAULT_WHATSAPP_MESSAGE =
  "Olá Rê! Vim pelo site e gostaria de encomendar as empanadas congeladas.";

export function buildWhatsAppUrl(message: string = DEFAULT_WHATSAPP_MESSAGE): string {
  const rawNumber = process.env.NEXT_PUBLIC_WPP_NUMBER ?? "";
  const sanitized = rawNumber.replace(/\D/g, "");
  return `https://wa.me/${sanitized}?text=${encodeURIComponent(message)}`;
}

export const HERO_IMAGES = {
  primary: {
    src: Logo10,
    alt: "Empanada argentina assada e dourada da Rê, aberta ao meio mostrando recheio suculento com azeitona, ovo e temperos",
  },
  secondary: {
    src: Logo12,
    alt: "Ingredientes frescos separados em tigelas — carne temperada, azeitonas e ovos cozidos — ao lado da massa aberta e de uma empanada fechada à mão",
  },
};

export const CRAFT_STEPS = [
  {
    number: "01",
    title: "Massa Leve no Rolo",
    desc: "Aberta artesanalmente na bancada, com farinha selecionada para ficar macia e dourar com perfeição — incluindo opção com massa integral.",
    image: Logo7,
    alt: "Peneirando farinha sobre a massa artesanal esticada ao lado do rolo de madeira",
  },
  {
    number: "02",
    title: "Recheio sem Economia",
    desc: "Carne bem temperada, azeitonas selecionadas, fatias de ovo e ingredientes frescos preparados com cuidado em cada fornada.",
    image: Logo5,
    alt: "Massa aberta recebendo recheio generoso de carne temperada, ovo cozido e azeitona verde",
  },
  {
    number: "03",
    title: "Fechadas uma a uma",
    desc: "Cada empanada recebe acabamento manual cuidadoso, preservando o charme e a tradição de uma verdadeira receita de família.",
    image: Logo6,
    alt: "Mão segurando uma empanada artesanal recém-fechada sobre a assadeira",
  },
];

export const PREPARE_IMAGES = {
  frozen: {
    src: Logo11,
    alt: "Empanadas artesanais embaladas individualmente e congeladas, prontas para armazenar no freezer",
  },
  baked: {
    src: Logo8,
    alt: "Três empanadas assadas e douradas servidas em prato branco",
  },
};

export const MENU_ITEMS: EmpanadaItem[] = [
  {
    id: 1,
    name: "Tradicional (Carne)",
    desc: "Carne moída, fatia de ovo e azeitona.",
    category: "salgada",
    price: 14,
    priceFormatted: "R$ 14,00",
    badge: "Clássica Argentina",
  },
  {
    id: 2,
    name: "Carne com Passas",
    desc: "Carne moída, uva passa, azeitona e fatia de ovo.",
    category: "salgada",
    price: 14,
    priceFormatted: "R$ 14,00",
    badge: "Toque Agridoce",
  },
  {
    id: 3,
    name: "Carne com Queijo",
    desc: "Carne moída, queijo mussarela, fatia de ovo e azeitona.",
    category: "salgada",
    price: 14,
    priceFormatted: "R$ 14,00",
    badge: "Bem Cremosa",
  },
  {
    id: 4,
    name: "Frango",
    desc: "Frango desfiado, azeitona e fatia de ovo.",
    category: "salgada",
    price: 14,
    priceFormatted: "R$ 14,00",
    badge: "Suave & Suculenta",
  },
  {
    id: 5,
    name: "Caprese",
    desc: "Queijo mussarela, tomate e manjericão fresco.",
    category: "salgada",
    price: 14,
    priceFormatted: "R$ 14,00",
    badge: "Vegetariana",
    isVegetarian: true,
  },
  {
    id: 6,
    name: "Grão de Bico (Massa Integral)",
    desc: "Grão de bico, cenoura e cebola.",
    category: "salgada",
    price: 14,
    priceFormatted: "R$ 14,00",
    badge: "Massa Integral · Veg",
    isVegetarian: true,
    isWholeWheat: true,
  },
  {
    id: 7,
    name: "Strudel",
    desc: "Maçã, uva passa, canela e açúcar.",
    category: "doce",
    price: 7,
    priceFormatted: "R$ 7,00",
    badge: "Aromática",
  },
  {
    id: 8,
    name: "Doce de Leite",
    desc: "O clássico e irresistível doce de leite argentino.",
    category: "doce",
    price: 7,
    priceFormatted: "R$ 7,00",
    badge: "Favorita",
  },
];

export const DELIVERY_REGIONS: DeliveryRegion[] = [
  { id: "paranoa-itapoa", name: "Paranoá / Itapoã", price: "Grátis", isFree: true },
  { id: "lago-norte-taquari", name: "Lago Norte / Taquari", price: "R$ 10,00" },
  { id: "lago-sul-jb", name: "Lago Sul / Jardim Botânico", price: "R$ 15,00" },
  { id: "plano-piloto", name: "Plano Piloto (Asa Norte/Sul)", price: "R$ 20,00" },
  { id: "sudoeste-cruzeiro", name: "Sudoeste / Cruzeiro / Octogonal", price: "R$ 25,00" },
  { id: "guara-aguas-claras", name: "Guará / Águas Claras / Vicente Pires", price: "R$ 35,00" },
  { id: "taguatinga-ceilandia", name: "Taguatinga / Ceilândia / Samambaia", price: "R$ 45,00" },
  { id: "outra-regiao", name: "Outra Região", price: "A consultar no WhatsApp", isCustom: true },
];

export const GALLERY_PHOTOS: GalleryPhoto[] = [
  {
    id: "assada-aberta",
    src: Logo10,
    alt: "Empanada argentina assada aberta ao meio revelando recheio úmido e dourado",
    caption: "Recheio suculento e massa crocante recém-saída do forno",
    tag: "Assada",
    aspect: "portrait",
  },
  {
    id: "assadeira-close",
    src: Logo1,
    alt: "Close das empanadas artesanais enfarinhadas dispostas na assadeira escura",
    caption: "Fornadas frescas, modeladas uma a uma na cozinha da Rê",
    tag: "Artesanal",
    aspect: "landscape",
    colSpan: "md:col-span-2",
  },
  {
    id: "mesa-ingredientes",
    src: Logo12,
    alt: "Tigelas com carne temperada, azeitonas verdes e ovos cozidos ao lado da massa aberta",
    caption: "Mise en place com ingredientes selecionados e tempero caseiro",
    tag: "Ingredientes",
    aspect: "portrait",
  },
  {
    id: "massa-rolo",
    src: Logo7,
    alt: "Massa artesanal aberta na bancada recebendo farinha peneirada",
    caption: "Massa leve aberta no rolo para uma textura inconfundível",
    tag: "Processo",
    aspect: "portrait",
  },
  {
    id: "recheio-generoso",
    src: Logo5,
    alt: "Empanada sendo recheada com carne temperada, ovo e azeitona",
    caption: "Cada unidade recebe recheio generoso e bem equilibrado",
    tag: "Ingredientes",
    aspect: "portrait",
  },
  {
    id: "fechamento-manual",
    src: Logo6,
    alt: "Empanada artesanal recém-fechada na palma da mão",
    caption: "Acabamento cuidadoso com bordas seladas artesanalmente",
    tag: "Artesanal",
    aspect: "portrait",
  },
  {
    id: "assadeira-completa",
    src: Logo2,
    alt: "Assadeira repleta de empanadas artesanais alinhadas e prontas para embalar",
    caption: "Lote artesanal pronto para embalar e congelar com frescor",
    tag: "Artesanal",
    aspect: "landscape",
    colSpan: "md:col-span-2",
  },
  {
    id: "prato-assadas",
    src: Logo8,
    alt: "Três empanadas douradas recém-assadas em prato branco",
    caption: "Douradas por fora, macias e quentinhas por dentro",
    tag: "Assada",
    aspect: "portrait",
  },
  {
    id: "fileiras-assadeira",
    src: Logo4,
    alt: "Fileiras de empanadas artesanais organizadas na assadeira escura",
    caption: "Padronização e carinho em cada detalhe da produção",
    tag: "Processo",
    aspect: "portrait",
  },
];
