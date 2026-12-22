export type OrderStatus =
  | "awaiting_pix"
  | "pix_notified"
  | "paid"
  | "preparing"
  | "out_for_delivery"
  | "delivered"
  | "cancelled";

export const ORDER_STATUS_LIST: OrderStatus[] = [
  "awaiting_pix",
  "pix_notified",
  "paid",
  "preparing",
  "out_for_delivery",
  "delivered",
  "cancelled",
];

export interface OrderStatusMeta {
  label: string;
  shortLabel: string;
  customerDescription: string;
  badgeClass: string;
}

export const ORDER_STATUS_META: Record<OrderStatus, OrderStatusMeta> = {
  awaiting_pix: {
    label: "Aguardando Pix",
    shortLabel: "Aguardando Pix",
    customerDescription:
      "Escaneie o QR Code ou copie o código Pix abaixo para concluir. Nossa produção é sob encomenda: após a confirmação, a Rê combina o dia e horário da entrega pelo WhatsApp.",
    badgeClass: "bg-[#C98A3A]/16 text-[#8C5B19] border-[#C98A3A]/30",
  },
  pix_notified: {
    label: "Pix em conferência",
    shortLabel: "Conferência",
    customerDescription:
      "Recebemos seu aviso! Assim que a Rê confirmar o Pix no app do banco, o status atualiza aqui e ela entra em contato pelo WhatsApp para combinar o dia e horário da entrega.",
    badgeClass: "bg-[#D97706]/14 text-[#92400E] border-[#D97706]/30",
  },
  paid: {
    label: "Pagamento confirmado",
    shortLabel: "Confirmado",
    customerDescription:
      "Pix confirmado! Como nossas empanadas são feitas sob encomenda, a Rê entrará em contato pelo WhatsApp para combinar o melhor dia e horário da entrega.",
    badgeClass: "bg-[#1F8A4C]/14 text-[#18713D] border-[#1F8A4C]/30",
  },
  preparing: {
    label: "Em preparo",
    shortLabel: "Em preparo",
    customerDescription:
      "Sua encomenda está sendo separada e embalada com todo carinho pela Rê.",
    badgeClass: "bg-[#9E4735]/12 text-[#823626] border-[#9E4735]/30",
  },
  out_for_delivery: {
    label: "Saiu para entrega",
    shortLabel: "Em entrega",
    customerDescription:
      "Suas empanadas congeladas já estão a caminho do endereço informado!",
    badgeClass: "bg-[#3B6B8A]/14 text-[#2B5068] border-[#3B6B8A]/30",
  },
  delivered: {
    label: "Entregue",
    shortLabel: "Entregue",
    customerDescription:
      "Pedido entregue! Bom apetite e obrigada por apoiar o trabalho artesanal da Rê.",
    badgeClass: "bg-[#4E6748]/16 text-[#354930] border-[#4E6748]/30",
  },
  cancelled: {
    label: "Cancelado",
    shortLabel: "Cancelado",
    customerDescription:
      "Este pedido foi cancelado. Se foi um engano ou quiser refazer, chame a Rê pelo WhatsApp.",
    badgeClass: "bg-[#5E534A]/14 text-[#4A4038] border-[#5E534A]/25",
  },
};

export interface OrderLineItem {
  itemId: number;
  name: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

export interface PublicOrderDTO {
  code: string;
  status: OrderStatus;
  firstName: string;
  regionName: string;
  items: OrderLineItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  pixPayload: string;
  pixQrDataUrl: string;
  pixBankLabel: string | null;
  createdAt: string;
  updatedAt: string;
  paidAt: string | null;
  pixNotifiedAt: string | null;
}

export interface AdminOrderDTO {
  code: string;
  status: OrderStatus;
  customerName: string;
  phone: string;
  email: string;
  regionName: string;
  address: string;
  complement: string;
  notes: string;
  items: OrderLineItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  pixPayload: string;
  createdAt: string;
  updatedAt: string;
  paidAt: string | null;
  pixNotifiedAt: string | null;
}
