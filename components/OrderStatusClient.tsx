"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Loader2,
  PackageCheck,
  Send,
  Truck,
  UtensilsCrossed,
} from "lucide-react";
import { buildWhatsAppUrl, formatBRL } from "@/data/empanadas";
import {
  ORDER_STATUS_META,
  type OrderStatus,
  type PublicOrderDTO,
} from "@/lib/order-types";
import { useCart } from "./CartProvider";
import { WhatsAppIcon } from "./WhatsAppIcon";

interface OrderStatusClientProps {
  code: string;
  token: string;
}

const TIMELINE_STEPS: {
  id: string;
  label: string;
  icon: typeof Clock;
  reachedStatuses: OrderStatus[];
}[] = [
  {
    id: "created",
    label: "Recebido",
    icon: Clock,
    reachedStatuses: [
      "awaiting_pix",
      "pix_notified",
      "paid",
      "preparing",
      "out_for_delivery",
      "delivered",
    ],
  },
  {
    id: "paid",
    label: "Pago",
    icon: CheckCircle2,
    reachedStatuses: ["paid", "preparing", "out_for_delivery", "delivered"],
  },
  {
    id: "preparing",
    label: "Em preparo",
    icon: UtensilsCrossed,
    reachedStatuses: ["preparing", "out_for_delivery", "delivered"],
  },
  {
    id: "delivery",
    label: "Em entrega",
    icon: Truck,
    reachedStatuses: ["out_for_delivery", "delivered"],
  },
  {
    id: "delivered",
    label: "Entregue",
    icon: PackageCheck,
    reachedStatuses: ["delivered"],
  },
];

export function OrderStatusClient({ code, token }: OrderStatusClientProps) {
  const { rememberOrder } = useCart();
  const [order, setOrder] = useState<PublicOrderDTO | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [notifying, setNotifying] = useState(false);
  const [notifyError, setNotifyError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    let intervalId: ReturnType<typeof setInterval> | null = null;

    const loadOrder = async (isInitial: boolean) => {
      if (!code || !token) {
        if (active) {
          setError("Link de acompanhamento incompleto ou inválido.");
          setLoading(false);
        }
        return;
      }

      try {
        const res = await fetch(
          `/api/orders/${encodeURIComponent(code)}?t=${encodeURIComponent(token)}`,
          { cache: "no-store" }
        );
        const data = (await res.json().catch(() => ({}))) as PublicOrderDTO & {
          error?: string;
        };

        if (!active) return;

        if (!res.ok) {
          if (isInitial) {
            setError(data.error || "Pedido não encontrado.");
            setLoading(false);
          }
          return;
        }

        setOrder(data);
        setError(null);
        setLoading(false);

        if (isInitial) {
          rememberOrder({
            code: data.code,
            accessToken: token,
            total: data.total,
            createdAt: data.createdAt,
          });
        }

        if (
          (data.status === "delivered" || data.status === "cancelled") &&
          intervalId
        ) {
          clearInterval(intervalId);
          intervalId = null;
        }
      } catch {
        if (active && isInitial) {
          setError("Não foi possível carregar o pedido. Tente recarregar.");
          setLoading(false);
        }
      }
    };

    void loadOrder(true);
    intervalId = setInterval(() => {
      void loadOrder(false);
    }, 10000);

    return () => {
      active = false;
      if (intervalId) clearInterval(intervalId);
    };
  }, [code, token, rememberOrder]);

  const handleCopyPix = async () => {
    if (!order) return;
    try {
      await navigator.clipboard.writeText(order.pixPayload);
      setCopied(true);
      setTimeout(() => setCopied(false), 2600);
    } catch {
      setCopied(false);
    }
  };

  const handleNotifyPix = async () => {
    if (!order || notifying) return;
    setNotifying(true);
    setNotifyError(null);

    try {
      const res = await fetch(
        `/api/orders/${encodeURIComponent(order.code)}/notify-pix`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ token }),
        }
      );

      const data = (await res.json().catch(() => ({}))) as {
        status?: OrderStatus;
        error?: string;
      };

      if (!res.ok) {
        setNotifyError(data.error || "Não foi possível enviar o aviso agora.");
        return;
      }

      setOrder((prev) =>
        prev
          ? {
              ...prev,
              status: data.status ?? "pix_notified",
              pixNotifiedAt: prev.pixNotifiedAt ?? new Date().toISOString(),
            }
          : prev
      );
    } catch {
      setNotifyError("Erro de conexão ao avisar pagamento.");
    } finally {
      setNotifying(false);
    }
  };

  if (loading) {
    return (
      <section className="mx-auto flex max-w-3xl flex-col items-center justify-center px-4 py-24 text-center">
        <Loader2 className="h-9 w-9 animate-spin text-[#9E4735]" />
        <p className="mt-4 text-sm font-medium text-[#5E534A]">
          Carregando seu pedido...
        </p>
      </section>
    );
  }

  if (error || !order) {
    return (
      <section className="mx-auto max-w-2xl px-4 py-20 text-center sm:px-6">
        <div className="rounded-3xl border border-[#E8DFD3] bg-white p-10 shadow-sm">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#9E4735]/10 text-[#9E4735]">
            <AlertCircle className="h-7 w-7" />
          </div>
          <h1 className="mt-5 font-display text-2xl font-bold text-[#1F1916]">
            {error || "Pedido não encontrado"}
          </h1>
          <p className="mt-2 text-sm text-[#5E534A]">
            Verifique se você abriu o link completo ou fale com a Rê pelo
            WhatsApp.
          </p>
          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              href="/#cardapio"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[#9E4735] px-6 py-3 text-sm font-semibold text-white hover:bg-[#823626]"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Voltar ao cardápio</span>
            </Link>
            <a
              href={buildWhatsAppUrl(
                `Olá Rê! Preciso de ajuda com o pedido #${code.toUpperCase()}.`
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[#1F8A4C] px-6 py-3 text-sm font-semibold text-white hover:bg-[#18713D]"
            >
              <WhatsAppIcon className="h-4 w-4" />
              <span>Falar no WhatsApp</span>
            </a>
          </div>
        </div>
      </section>
    );
  }

  const meta = ORDER_STATUS_META[order.status];
  const isPixPhase =
    order.status === "awaiting_pix" || order.status === "pix_notified";

  const whatsappReceiptUrl = buildWhatsAppUrl(
    `Olá Rê! Fiz o pagamento via Pix do pedido *#${order.code}* no valor de *${formatBRL(order.total)}*. Segue meu contato para confirmação!`
  );

  return (
    <section className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <Link
        href="/#inicio"
        className="inline-flex items-center gap-2 text-sm font-semibold text-[#5E534A] transition-colors hover:text-[#9E4735]"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Voltar para a vitrine</span>
      </Link>

      <div className="mt-5 flex flex-col justify-between gap-4 rounded-3xl border border-[#E8DFD3] bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:p-8">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#9E4735]">
            Pedido #{order.code}
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-[#1F1916] sm:text-3xl">
            Olá, {order.firstName}!
          </h1>
          <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-[#5E534A]">
            {meta.customerDescription}
          </p>
        </div>

        <span
          className={`inline-flex shrink-0 self-start rounded-full border px-4 py-1.5 text-xs font-bold sm:self-center ${meta.badgeClass}`}
        >
          {meta.label}
        </span>
      </div>

      {order.status !== "cancelled" && (
        <div className="mt-6 rounded-3xl border border-[#E8DFD3] bg-white p-6 shadow-xs sm:px-8">
          <ol className="grid grid-cols-5 gap-2">
            {TIMELINE_STEPS.map((step) => {
              const Icon = step.icon;
              const reached = step.reachedStatuses.includes(order.status);
              return (
                <li key={step.id} className="flex flex-col items-center text-center">
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-full border transition-colors ${
                      reached
                        ? "border-[#1F8A4C] bg-[#1F8A4C] text-white"
                        : "border-[#E8DFD3] bg-[#FAF6F0] text-[#9E9184]"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                  <span
                    className={`mt-2 text-[11px] font-semibold leading-tight sm:text-xs ${
                      reached ? "text-[#1F1916]" : "text-[#9E9184]"
                    }`}
                  >
                    {step.label}
                  </span>
                </li>
              );
            })}
          </ol>
        </div>
      )}

      <div className="mt-7 grid items-start gap-7 lg:grid-cols-12">
        <div className="lg:col-span-7">
          {isPixPhase ? (
            <div className="rounded-3xl border border-[#E8DFD3] bg-white p-6 shadow-[0_12px_36px_rgba(31,25,22,0.08)] sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-2xl font-bold text-[#1F1916]">
                  Pague com Pix
                </h2>
                <span className="font-display text-2xl font-bold tabular-nums text-[#9E4735]">
                  {formatBRL(order.total)}
                </span>
              </div>

              <p className="mt-2 text-sm text-[#5E534A]">
                Abra o app do seu banco, escaneie o QR Code ou use o{" "}
                <strong>Pix Copia e Cola</strong>.
                {order.pixBankLabel
                  ? ` O pagamento cai direto na conta ${order.pixBankLabel} da Rê, sem taxas.`
                  : " O pagamento cai direto na conta da Rê, sem taxas."}
              </p>

              <div className="mt-6 flex flex-col items-center rounded-2xl border border-[#E8DFD3] bg-[#FAF6F0] p-6">
                <div className="overflow-hidden rounded-2xl border border-[#E8DFD3] bg-white p-3 shadow-xs">
                  <Image
                    src={order.pixQrDataUrl}
                    alt={`QR Code Pix do pedido ${order.code}`}
                    width={224}
                    height={224}
                    unoptimized
                    className="h-56 w-56"
                  />
                </div>
                <p className="mt-3 text-xs font-medium text-[#5E534A]">
                  Identificador: <strong>{order.code}</strong> · Valor exato:{" "}
                  <strong>{formatBRL(order.total)}</strong>
                </p>
              </div>

              <div className="mt-5">
                <label
                  htmlFor="pix-copy-paste"
                  className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#5E534A]"
                >
                  Pix Copia e Cola
                </label>
                <div className="flex flex-col gap-2.5 sm:flex-row">
                  <input
                    id="pix-copy-paste"
                    type="text"
                    readOnly
                    value={order.pixPayload}
                    onFocus={(event) => event.currentTarget.select()}
                    className="min-w-0 flex-1 rounded-xl border border-[#E8DFD3] bg-[#FAF6F0] px-3.5 py-3 font-mono text-xs text-[#1F1916]"
                  />
                  <button
                    type="button"
                    onClick={handleCopyPix}
                    className={`inline-flex shrink-0 items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-white transition-all cursor-pointer ${
                      copied
                        ? "bg-[#4E6748]"
                        : "bg-[#9E4735] hover:bg-[#823626]"
                    }`}
                  >
                    {copied ? (
                      <>
                        <Check className="h-4 w-4" />
                        <span>Copiado!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4" />
                        <span>Copiar código</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {notifyError && (
                <p className="mt-3 flex items-center gap-1.5 text-xs font-medium text-[#9E4735]">
                  <AlertCircle className="h-4 w-4" />
                  {notifyError}
                </p>
              )}

              <div className="mt-6 flex flex-col gap-3">
                {order.status === "awaiting_pix" ? (
                  <button
                    type="button"
                    disabled={notifying}
                    onClick={handleNotifyPix}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#1F1916] px-6 py-4 text-sm font-semibold text-[#FAF6F0] transition-all hover:bg-[#332A25] disabled:opacity-70 cursor-pointer"
                  >
                    {notifying ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Send className="h-4 w-4" />
                    )}
                    <span>Já fiz o Pix — Avisar a Rê</span>
                  </button>
                ) : (
                  <div className="rounded-2xl border border-[#D97706]/30 bg-[#D97706]/10 p-4 text-center text-sm font-medium text-[#92400E]">
                    Aviso enviado! A Rê vai conferir o recebimento e atualizar
                    esta tela automaticamente.
                  </div>
                )}

                <a
                  href={whatsappReceiptUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#1F8A4C] px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#18713D]"
                >
                  <WhatsAppIcon className="h-4 w-4" />
                  <span>Enviar comprovante no WhatsApp</span>
                </a>
              </div>
            </div>
          ) : (
            <div className="rounded-3xl border border-[#E8DFD3] bg-white p-8 text-center shadow-sm">
              <div
                className={`mx-auto flex h-16 w-16 items-center justify-center rounded-full ${
                  order.status === "cancelled"
                    ? "bg-[#5E534A]/12 text-[#5E534A]"
                    : "bg-[#1F8A4C]/12 text-[#1F8A4C]"
                }`}
              >
                <CheckCircle2 className="h-9 w-9" />
              </div>
              <h2 className="mt-5 font-display text-2xl font-bold text-[#1F1916]">
                {meta.label}
              </h2>
              <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#5E534A]">
                {meta.customerDescription}
              </p>

              <a
                href={buildWhatsAppUrl(
                  `Olá Rê! Gostaria de falar sobre o pedido #${order.code}.`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 inline-flex items-center justify-center gap-2 rounded-full bg-[#1F8A4C] px-6 py-3.5 text-sm font-semibold text-white hover:bg-[#18713D]"
              >
                <WhatsAppIcon className="h-4 w-4" />
                <span>Falar com a Rê no WhatsApp</span>
              </a>
            </div>
          )}
        </div>

        <aside className="rounded-3xl border border-[#E8DFD3] bg-white p-6 shadow-sm lg:col-span-5">
          <h2 className="border-b border-[#F3ECE1] pb-3 font-display text-xl font-bold text-[#1F1916]">
            Resumo do Pedido
          </h2>

          <ul className="mt-4 space-y-2.5 text-sm">
            {order.items.map((item) => (
              <li
                key={item.itemId}
                className="flex items-start justify-between gap-3"
              >
                <span className="text-[#1F1916]">
                  <strong>{item.quantity}x</strong> {item.name}
                </span>
                <span className="shrink-0 font-semibold tabular-nums text-[#5E534A]">
                  {formatBRL(item.lineTotal)}
                </span>
              </li>
            ))}
          </ul>

          <dl className="mt-5 space-y-2 border-t border-[#E8DFD3] pt-4 text-sm">
            <div className="flex justify-between text-[#5E534A]">
              <dt>Subtotal</dt>
              <dd className="font-semibold tabular-nums text-[#1F1916]">
                {formatBRL(order.subtotal)}
              </dd>
            </div>
            <div className="flex justify-between text-[#5E534A]">
              <dt>Entrega ({order.regionName})</dt>
              <dd
                className={`font-semibold tabular-nums ${
                  order.deliveryFee === 0 ? "text-[#3F563A]" : "text-[#1F1916]"
                }`}
              >
                {order.deliveryFee === 0
                  ? "Grátis"
                  : formatBRL(order.deliveryFee)}
              </dd>
            </div>
            <div className="flex items-baseline justify-between border-t border-[#F3ECE1] pt-3">
              <dt className="font-display text-base font-bold text-[#1F1916]">
                Total
              </dt>
              <dd className="font-display text-2xl font-bold tabular-nums text-[#9E4735]">
                {formatBRL(order.total)}
              </dd>
            </div>
          </dl>

          <p className="mt-5 rounded-xl bg-[#FAF6F0] p-3 text-xs leading-relaxed text-[#5E534A]">
            <strong>Dica:</strong> salve o link desta página nos favoritos para
            acompanhar o andamento do seu pedido.
          </p>
        </aside>
      </div>
    </section>
  );
}
