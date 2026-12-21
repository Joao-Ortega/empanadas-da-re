"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Loader2,
  MapPin,
  Minus,
  Plus,
  QrCode,
  ShieldCheck,
  ShoppingBag,
  Trash2,
} from "lucide-react";
import {
  DELIVERY_REGIONS,
  buildWhatsAppOrderMessage,
  buildWhatsAppUrl,
  calculateCartTotals,
  formatBRL,
  type CheckoutCustomerData,
} from "@/data/empanadas";
import { useCart } from "./CartProvider";
import { WhatsAppIcon } from "./WhatsAppIcon";

type FormErrors = Partial<
  Record<"name" | "phone" | "email" | "regionId" | "address", string>
>;

type PaymentMethod = "pix" | "whatsapp";

function formatPhoneBR(value: string): string {
  const digits = value.replace(/\D/g, "").slice(0, 11);
  if (digits.length === 0) return "";
  if (digits.length <= 2) return `(${digits}`;
  if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  if (digits.length <= 10) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  }
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
}

export function CheckoutClient() {
  const router = useRouter();
  const {
    entries,
    items,
    itemCount,
    selectedRegionId,
    setSelectedRegionId,
    updateQuantity,
    removeItem,
    clearCart,
    rememberOrder,
  } = useCart();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [complement, setComplement] = useState("");
  const [notes, setNotes] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("pix");
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedOrder, setSubmittedOrder] = useState<{
    message: string;
    whatsappUrl: string;
  } | null>(null);

  const totals = calculateCartTotals(entries, selectedRegionId);
  const selectedRegion = totals.region;
  const isCustomRegion = Boolean(selectedRegion?.isCustom);
  const effectivePaymentMethod: PaymentMethod = isCustomRegion
    ? "whatsapp"
    : paymentMethod;

  const validate = (): FormErrors => {
    const nextErrors: FormErrors = {};
    if (name.trim().length < 2) {
      nextErrors.name = "Informe seu nome completo.";
    }
    const phoneDigits = phone.replace(/\D/g, "");
    if (phoneDigits.length < 10) {
      nextErrors.phone = "Informe um WhatsApp válido com DDD.";
    }
    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = "Informe um e-mail válido ou deixe em branco.";
    }
    if (!selectedRegionId) {
      nextErrors.regionId = "Selecione sua região de entrega.";
    }
    if (address.trim().length < 6) {
      nextErrors.address = "Informe seu endereço completo (quadra/rua e casa/apto).";
    }
    return nextErrors;
  };

  const buildCurrentWhatsAppOrder = () => {
    const customer: CheckoutCustomerData = {
      name,
      phone,
      email,
      regionId: selectedRegionId,
      address,
      complement,
      notes,
    };
    const message = buildWhatsAppOrderMessage(customer, totals);
    return { message, whatsappUrl: buildWhatsAppUrl(message) };
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitError(null);

    const validationErrors = validate();
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    if (effectivePaymentMethod === "whatsapp") {
      const order = buildCurrentWhatsAppOrder();
      setSubmittedOrder(order);

      if (typeof window !== "undefined") {
        window.open(order.whatsappUrl, "_blank", "noopener,noreferrer");
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: entries,
          customer: {
            name: name.trim(),
            phone: phone.trim(),
            email: email.trim(),
            regionId: selectedRegionId,
            address: address.trim(),
            complement: complement.trim(),
            notes: notes.trim(),
          },
        }),
      });

      const data = (await response.json().catch(() => ({}))) as {
        code?: string;
        accessToken?: string;
        error?: string;
      };

      if (!response.ok || !data.code || !data.accessToken) {
        setSubmitError(
          data.error ||
            "Não foi possível gerar o Pix agora. Tente novamente ou finalize pelo WhatsApp."
        );
        return;
      }

      rememberOrder({
        code: data.code,
        accessToken: data.accessToken,
        total: totals.total,
        createdAt: new Date().toISOString(),
      });
      clearCart();
      router.push(
        `/pedido/${encodeURIComponent(data.code)}?t=${encodeURIComponent(data.accessToken)}`
      );
    } catch {
      setSubmitError(
        "Erro de conexão ao gerar o Pix. Verifique sua internet ou finalize pelo WhatsApp."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFallbackWhatsApp = () => {
    const order = buildCurrentWhatsAppOrder();
    setSubmittedOrder(order);
    if (typeof window !== "undefined") {
      window.open(order.whatsappUrl, "_blank", "noopener,noreferrer");
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleClearAndReturn = () => {
    clearCart();
    setSubmittedOrder(null);
    router.push("/#cardapio");
  };

  if (submittedOrder) {
    return (
      <section className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="rounded-3xl border border-[#E8DFD3] bg-white p-7 shadow-[0_14px_40px_rgba(31,25,22,0.08)] sm:p-10">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#1F8A4C]/12 text-[#1F8A4C]">
            <CheckCircle2 className="h-9 w-9" />
          </div>

          <h1 className="mt-5 text-center font-display text-3xl font-bold text-[#1F1916] sm:text-4xl">
            Comanda pronta para envio!
          </h1>
          <p className="mx-auto mt-3 max-w-lg text-center text-sm leading-relaxed text-[#5E534A] sm:text-base">
            Seu pedido foi formatado certinho para a Rê. Se o WhatsApp não abriu
            automaticamente (por bloqueador de pop-up), toque no botão abaixo.
          </p>

          <div className="mt-7 rounded-2xl border border-[#E8DFD3] bg-[#FAF6F0] p-5">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#9E4735]">
              Resumo da comanda
            </p>
            <pre className="mt-3 whitespace-pre-wrap break-words font-sans text-sm leading-relaxed text-[#1F1916]">
              {submittedOrder.message}
            </pre>
          </div>

          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <a
              href={submittedOrder.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#1F8A4C] px-6 py-4 text-sm font-semibold text-white shadow-[0_8px_22px_rgba(31,138,76,0.28)] transition-all hover:bg-[#18713D] sm:text-base"
            >
              <WhatsAppIcon className="h-5 w-5" />
              <span>Abrir pedido no WhatsApp</span>
            </a>

            <button
              type="button"
              onClick={handleClearAndReturn}
              className="inline-flex items-center justify-center gap-2 rounded-full border border-[#E8DFD3] bg-white px-6 py-4 text-sm font-semibold text-[#1F1916] transition-colors hover:bg-[#F3ECE1] cursor-pointer"
            >
              <span>Limpar carrinho e voltar</span>
            </button>
          </div>

          <div className="mt-4 text-center">
            <button
              type="button"
              onClick={() => setSubmittedOrder(null)}
              className="text-xs font-semibold text-[#9E4735] underline-offset-4 hover:underline cursor-pointer"
            >
              Editar dados do pedido
            </button>
          </div>
        </div>
      </section>
    );
  }

  if (items.length === 0) {
    return (
      <section className="mx-auto max-w-2xl px-4 py-16 text-center sm:px-6 sm:py-24">
        <div className="rounded-3xl border border-[#E8DFD3] bg-white p-10 shadow-[0_8px_30px_rgba(31,25,22,0.05)]">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#F3ECE1] text-[#9E4735]">
            <ShoppingBag className="h-8 w-8" />
          </div>
          <h1 className="mt-6 font-display text-3xl font-bold text-[#1F1916]">
            Seu carrinho está vazio
          </h1>
          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-[#5E534A] sm:text-base">
            Adicione suas empanadas salgadas e doces favoritas na vitrine antes
            de finalizar o pedido.
          </p>
          <Link
            href="/#cardapio"
            className="mt-8 inline-flex items-center gap-2 rounded-full bg-[#9E4735] px-7 py-3.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#823626]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Escolher minhas empanadas</span>
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <Link
        href="/#cardapio"
        className="inline-flex items-center gap-2 text-sm font-semibold text-[#5E534A] transition-colors hover:text-[#9E4735]"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Voltar para o cardápio</span>
      </Link>

      <div className="mt-5">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#9E4735]">
          Finalizar Pedido
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#1F1916] sm:text-4xl">
          Checkout das Empanadas da Rê
        </h1>
        <p className="mt-2 text-sm text-[#5E534A] sm:text-base">
          Escolha pagar com Pix direto pelo site ou enviar sua comanda pronta
          pelo WhatsApp.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="mt-9 grid items-start gap-8 lg:grid-cols-12"
      >
        <div className="space-y-6 lg:col-span-7">
          <div className="rounded-3xl border border-[#E8DFD3] bg-white p-6 shadow-[0_4px_20px_rgba(31,25,22,0.04)] sm:p-7">
            <h2 className="font-display text-xl font-bold text-[#1F1916]">
              1. Seus dados
            </h2>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label
                  htmlFor="checkout-name"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#5E534A]"
                >
                  Nome completo <span className="text-[#9E4735]">*</span>
                </label>
                <input
                  id="checkout-name"
                  type="text"
                  required
                  value={name}
                  onChange={(event) => {
                    setName(event.target.value);
                    if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                  }}
                  placeholder="Ex.: Maria Oliveira"
                  className={`w-full rounded-xl border bg-[#FAF6F0] px-4 py-3 text-sm text-[#1F1916] placeholder:text-[#9E9184] focus:bg-white focus:outline-none focus:ring-2 ${
                    errors.name
                      ? "border-[#9E4735] focus:ring-[#9E4735]/30"
                      : "border-[#E8DFD3] focus:border-[#9E4735] focus:ring-[#9E4735]/20"
                  }`}
                />
                {errors.name && (
                  <p className="mt-1.5 flex items-center gap-1 text-xs font-medium text-[#9E4735]">
                    <AlertCircle className="h-3.5 w-3.5" />
                    {errors.name}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="checkout-phone"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#5E534A]"
                >
                  WhatsApp / Telefone <span className="text-[#9E4735]">*</span>
                </label>
                <input
                  id="checkout-phone"
                  type="tel"
                  required
                  value={phone}
                  onChange={(event) => {
                    setPhone(formatPhoneBR(event.target.value));
                    if (errors.phone) setErrors((prev) => ({ ...prev, phone: undefined }));
                  }}
                  placeholder="(61) 99999-9999"
                  className={`w-full rounded-xl border bg-[#FAF6F0] px-4 py-3 text-sm text-[#1F1916] placeholder:text-[#9E9184] focus:bg-white focus:outline-none focus:ring-2 ${
                    errors.phone
                      ? "border-[#9E4735] focus:ring-[#9E4735]/30"
                      : "border-[#E8DFD3] focus:border-[#9E4735] focus:ring-[#9E4735]/20"
                  }`}
                />
                {errors.phone && (
                  <p className="mt-1.5 flex items-center gap-1 text-xs font-medium text-[#9E4735]">
                    <AlertCircle className="h-3.5 w-3.5" />
                    {errors.phone}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="checkout-email"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#5E534A]"
                >
                  E-mail (opcional)
                </label>
                <input
                  id="checkout-email"
                  type="email"
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value);
                    if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                  }}
                  placeholder="voce@email.com"
                  className={`w-full rounded-xl border bg-[#FAF6F0] px-4 py-3 text-sm text-[#1F1916] placeholder:text-[#9E9184] focus:bg-white focus:outline-none focus:ring-2 ${
                    errors.email
                      ? "border-[#9E4735] focus:ring-[#9E4735]/30"
                      : "border-[#E8DFD3] focus:border-[#9E4735] focus:ring-[#9E4735]/20"
                  }`}
                />
                <p className="mt-1 text-[11px] text-[#8A7D72]">
                  Seus dados são protegidos com criptografia AES-256.
                </p>
                {errors.email && (
                  <p className="mt-1 flex items-center gap-1 text-xs font-medium text-[#9E4735]">
                    <AlertCircle className="h-3.5 w-3.5" />
                    {errors.email}
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-[#E8DFD3] bg-white p-6 shadow-[0_4px_20px_rgba(31,25,22,0.04)] sm:p-7">
            <h2 className="font-display text-xl font-bold text-[#1F1916]">
              2. Entrega no DF
            </h2>

            <div className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="checkout-region"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#5E534A]"
                >
                  Região de entrega <span className="text-[#9E4735]">*</span>
                </label>
                <select
                  id="checkout-region"
                  value={selectedRegionId}
                  onChange={(event) => {
                    const nextRegion = event.target.value;
                    setSelectedRegionId(nextRegion);
                    if (nextRegion === "outra-regiao") {
                      setPaymentMethod("whatsapp");
                    }
                    if (errors.regionId) {
                      setErrors((prev) => ({ ...prev, regionId: undefined }));
                    }
                  }}
                  className="w-full rounded-xl border border-[#E8DFD3] bg-[#FAF6F0] px-4 py-3 text-sm font-medium text-[#1F1916] focus:border-[#9E4735] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#9E4735]/20"
                >
                  {DELIVERY_REGIONS.map((region) => (
                    <option key={region.id} value={region.id}>
                      {region.name} —{" "}
                      {region.isCustom ? "A consultar" : region.price}
                    </option>
                  ))}
                </select>
                {errors.regionId && (
                  <p className="mt-1.5 flex items-center gap-1 text-xs font-medium text-[#9E4735]">
                    <AlertCircle className="h-3.5 w-3.5" />
                    {errors.regionId}
                  </p>
                )}

                {isCustomRegion && (
                  <div className="mt-3 flex items-start gap-2.5 rounded-xl border border-[#C98A3A]/35 bg-[#C98A3A]/10 p-3.5 text-xs leading-relaxed text-[#6E4917]">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#9E6B21]" />
                    <span>
                      Para esta região, o frete é combinado antes do pagamento.
                      Por isso selecionamos automaticamente o envio pelo
                      WhatsApp.
                    </span>
                  </div>
                )}
              </div>

              <div>
                <label
                  htmlFor="checkout-address"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#5E534A]"
                >
                  Endereço completo <span className="text-[#9E4735]">*</span>
                </label>
                <input
                  id="checkout-address"
                  type="text"
                  required
                  value={address}
                  onChange={(event) => {
                    setAddress(event.target.value);
                    if (errors.address) setErrors((prev) => ({ ...prev, address: undefined }));
                  }}
                  placeholder="Quadra, conjunto/rua, casa ou bloco, bairro"
                  className={`w-full rounded-xl border bg-[#FAF6F0] px-4 py-3 text-sm text-[#1F1916] placeholder:text-[#9E9184] focus:bg-white focus:outline-none focus:ring-2 ${
                    errors.address
                      ? "border-[#9E4735] focus:ring-[#9E4735]/30"
                      : "border-[#E8DFD3] focus:border-[#9E4735] focus:ring-[#9E4735]/20"
                  }`}
                />
                {errors.address && (
                  <p className="mt-1.5 flex items-center gap-1 text-xs font-medium text-[#9E4735]">
                    <AlertCircle className="h-3.5 w-3.5" />
                    {errors.address}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="checkout-complement"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#5E534A]"
                >
                  Complemento / ponto de referência (opcional)
                </label>
                <input
                  id="checkout-complement"
                  type="text"
                  value={complement}
                  onChange={(event) => setComplement(event.target.value)}
                  placeholder="Ex.: Apto 204, portão azul, próximo à padaria"
                  className="w-full rounded-xl border border-[#E8DFD3] bg-[#FAF6F0] px-4 py-3 text-sm text-[#1F1916] placeholder:text-[#9E9184] focus:border-[#9E4735] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#9E4735]/20"
                />
              </div>

              <div>
                <label
                  htmlFor="checkout-notes"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#5E534A]"
                >
                  Observações (opcional)
                </label>
                <textarea
                  id="checkout-notes"
                  rows={3}
                  value={notes}
                  onChange={(event) => setNotes(event.target.value)}
                  placeholder="Ex.: Melhor horário para entrega, tocar interfone, retirar na portaria..."
                  className="w-full resize-none rounded-xl border border-[#E8DFD3] bg-[#FAF6F0] px-4 py-3 text-sm text-[#1F1916] placeholder:text-[#9E9184] focus:border-[#9E4735] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#9E4735]/20"
                />
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-[#E8DFD3] bg-white p-6 shadow-[0_4px_20px_rgba(31,25,22,0.04)] sm:p-7">
            <h2 className="font-display text-xl font-bold text-[#1F1916]">
              3. Como prefere finalizar?
            </h2>

            <div className="mt-5 space-y-3" role="radiogroup" aria-label="Forma de finalização do pedido">
              <button
                type="button"
                role="radio"
                aria-checked={effectivePaymentMethod === "pix"}
                disabled={isCustomRegion}
                onClick={() => {
                  setPaymentMethod("pix");
                  setSubmitError(null);
                }}
                className={`flex w-full items-start gap-3.5 rounded-2xl border-2 p-4 text-left transition-all ${
                  isCustomRegion
                    ? "cursor-not-allowed border-dashed border-[#D8CEC2] bg-[#FAF6F0]/70 opacity-65"
                    : effectivePaymentMethod === "pix"
                      ? "cursor-pointer border-[#9E4735] bg-[#9E4735]/5 shadow-xs"
                      : "cursor-pointer border-[#E8DFD3] bg-white hover:border-[#C98A3A]/70"
                }`}
              >
                <div
                  className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                    effectivePaymentMethod === "pix" && !isCustomRegion
                      ? "bg-[#9E4735] text-white"
                      : "bg-[#F3ECE1] text-[#5E534A]"
                  }`}
                >
                  <QrCode className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-bold text-[#1F1916]">
                      Pix Online (QR Code direto para a Rê)
                    </p>
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#4E6748]/14 px-2.5 py-0.5 text-[11px] font-bold text-[#3F563A]">
                      <ShieldCheck className="h-3 w-3" />
                      Taxa zero
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[#5E534A]">
                    {isCustomRegion
                      ? "Disponível para regiões com frete fixo calculado automaticamente."
                      : "Gera QR Code e Pix Copia e Cola com o valor exato na hora, e você acompanha o status direto pelo site."}
                  </p>
                </div>
              </button>

              <button
                type="button"
                role="radio"
                aria-checked={effectivePaymentMethod === "whatsapp"}
                onClick={() => {
                  setPaymentMethod("whatsapp");
                  setSubmitError(null);
                }}
                className={`flex w-full items-start gap-3.5 rounded-2xl border-2 p-4 text-left transition-all cursor-pointer ${
                  effectivePaymentMethod === "whatsapp"
                    ? "border-[#1F8A4C] bg-[#1F8A4C]/5 shadow-xs"
                    : "border-[#E8DFD3] bg-white hover:border-[#C98A3A]/70"
                }`}
              >
                <div
                  className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                    effectivePaymentMethod === "whatsapp"
                      ? "bg-[#1F8A4C] text-white"
                      : "bg-[#F3ECE1] text-[#5E534A]"
                  }`}
                >
                  <WhatsAppIcon className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-bold text-[#1F1916]">
                      Finalizar pelo WhatsApp
                    </p>
                    {effectivePaymentMethod === "whatsapp" && (
                      <span className="rounded-full bg-[#1F8A4C]/15 px-2.5 py-0.5 text-[11px] font-bold text-[#18713D]">
                        Selecionado
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[#5E534A]">
                    Sua comanda completa vai pronta para a conversa. Você
                    combina o pagamento e o horário direto com a Rê.
                  </p>
                </div>
              </button>
            </div>
          </div>
        </div>

        <aside className="lg:sticky lg:top-24 lg:col-span-5">
          <div className="rounded-3xl border border-[#E8DFD3] bg-white p-6 shadow-[0_14px_40px_rgba(31,25,22,0.08)] sm:p-7">
            <div className="flex items-center justify-between border-b border-[#F3ECE1] pb-4">
              <h2 className="font-display text-xl font-bold text-[#1F1916]">
                Resumo do Pedido
              </h2>
              <span className="rounded-full bg-[#F3ECE1] px-3 py-1 text-xs font-bold tabular-nums text-[#9E4735]">
                {itemCount} un.
              </span>
            </div>

            <ul className="mt-4 max-h-80 space-y-3 overflow-y-auto pr-1">
              {items.map(({ item, quantity, lineTotal }) => (
                <li
                  key={item.id}
                  className="rounded-2xl border border-[#F3ECE1] bg-[#FAF6F0]/70 p-3.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate font-display text-sm font-bold text-[#1F1916]">
                        {item.name}
                      </p>
                      <p className="text-xs text-[#5E534A] tabular-nums">
                        {item.priceFormatted} cada
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeItem(item.id)}
                      aria-label={`Remover ${item.name}`}
                      className="rounded-lg p-1 text-[#8A7D72] transition-colors hover:bg-white hover:text-[#9E4735] cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="mt-2.5 flex items-center justify-between">
                    <div className="inline-flex items-center gap-1 rounded-full border border-[#E8DFD3] bg-white p-0.5">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.id, quantity - 1)}
                        aria-label={`Diminuir quantidade de ${item.name}`}
                        className="inline-flex h-6 w-6 items-center justify-center rounded-full text-[#1F1916] transition-colors hover:bg-[#F3ECE1] cursor-pointer"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="min-w-6 text-center text-xs font-bold tabular-nums text-[#1F1916]">
                        {quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.id, quantity + 1)}
                        aria-label={`Aumentar quantidade de ${item.name}`}
                        className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#9E4735] text-white transition-colors hover:bg-[#823626] cursor-pointer"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>

                    <span className="text-sm font-bold tabular-nums text-[#1F1916]">
                      {formatBRL(lineTotal)}
                    </span>
                  </div>
                </li>
              ))}
            </ul>

            <dl className="mt-5 space-y-2.5 border-t border-[#E8DFD3] pt-4 text-sm">
              <div className="flex items-center justify-between text-[#5E534A]">
                <dt>Subtotal</dt>
                <dd className="font-semibold tabular-nums text-[#1F1916]">
                  {formatBRL(totals.subtotal)}
                </dd>
              </div>
              <div className="flex items-center justify-between text-[#5E534A]">
                <dt>
                  Frete
                  {selectedRegion ? ` (${selectedRegion.name.split(" ")[0]})` : ""}
                </dt>
                <dd
                  className={`font-semibold tabular-nums ${
                    selectedRegion?.isFree
                      ? "text-[#3F563A]"
                      : selectedRegion?.isCustom
                        ? "text-[#8C5B19]"
                        : "text-[#1F1916]"
                  }`}
                >
                  {!selectedRegion
                    ? "Selecione a região"
                    : selectedRegion.isFree
                      ? "Grátis"
                      : totals.deliveryFee !== null
                        ? formatBRL(totals.deliveryFee)
                        : "A consultar"}
                </dd>
              </div>
              <div className="flex items-baseline justify-between border-t border-[#F3ECE1] pt-3">
                <dt className="font-display text-base font-bold text-[#1F1916]">
                  {isCustomRegion ? "Total parcial" : "Total estimado"}
                </dt>
                <dd className="font-display text-2xl font-bold tabular-nums text-[#9E4735]">
                  {formatBRL(totals.total)}
                </dd>
              </div>
            </dl>

            {submitError && (
              <div className="mt-4 rounded-2xl border border-[#9E4735]/30 bg-[#9E4735]/8 p-3.5 text-xs leading-relaxed text-[#823626]">
                <p className="flex items-start gap-2 font-medium">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{submitError}</span>
                </p>
                <button
                  type="button"
                  onClick={handleFallbackWhatsApp}
                  className="mt-2.5 inline-flex items-center gap-1.5 font-bold text-[#18713D] underline underline-offset-2 cursor-pointer"
                >
                  <WhatsAppIcon className="h-3.5 w-3.5" />
                  <span>Enviar este pedido pelo WhatsApp agora</span>
                </button>
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className={`mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full px-6 py-4 text-sm font-semibold text-white transition-all active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-75 cursor-pointer sm:text-base ${
                effectivePaymentMethod === "pix"
                  ? "bg-[#9E4735] shadow-[0_8px_22px_rgba(158,71,53,0.28)] hover:bg-[#823626]"
                  : "bg-[#1F8A4C] shadow-[0_8px_22px_rgba(31,138,76,0.28)] hover:bg-[#18713D]"
              }`}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" />
                  <span>Gerando QR Code Pix...</span>
                </>
              ) : effectivePaymentMethod === "pix" ? (
                <>
                  <QrCode className="h-5 w-5" />
                  <span>Gerar Pix — {formatBRL(totals.total)}</span>
                </>
              ) : (
                <>
                  <WhatsAppIcon className="h-5 w-5" />
                  <span>Enviar Pedido pelo WhatsApp</span>
                </>
              )}
            </button>

            <p className="mt-3 text-center text-xs leading-relaxed text-[#5E534A]">
              Empanadas artesanais entregues congeladas e embaladas
              individualmente.
            </p>
          </div>
        </aside>
      </form>
    </section>
  );
}
