"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Loader2,
  Lock,
  LogOut,
  MapPin,
  RefreshCw,
} from "lucide-react";
import { formatBRL } from "@/data/empanadas";
import {
  ORDER_STATUS_LIST,
  ORDER_STATUS_META,
  type AdminOrderDTO,
  type OrderStatus,
} from "@/lib/order-types";
import { BrandMark } from "./BrandMark";
import { WhatsAppIcon } from "./WhatsAppIcon";

interface AdminDashboardProps {
  initialAuthenticated: boolean;
}

const FILTER_OPTIONS: { id: "all" | OrderStatus; label: string }[] = [
  { id: "all", label: "Todos" },
  { id: "awaiting_pix", label: "Aguardando Pix" },
  { id: "pix_notified", label: "Conferência" },
  { id: "paid", label: "Confirmados" },
  { id: "preparing", label: "Em preparo" },
  { id: "out_for_delivery", label: "Em entrega" },
  { id: "delivered", label: "Entregues" },
  { id: "cancelled", label: "Cancelados" },
];

const dateFormatter = new Intl.DateTimeFormat("pt-BR", {
  dateStyle: "short",
  timeStyle: "short",
  timeZone: "America/Sao_Paulo",
});

function getQuickAction(
  status: OrderStatus
): { next: OrderStatus; label: string; className: string } | null {
  switch (status) {
    case "awaiting_pix":
    case "pix_notified":
      return {
        next: "paid",
        label: "Confirmar Pix Recebido",
        className: "bg-[#1F8A4C] hover:bg-[#18713D] text-white",
      };
    case "paid":
      return {
        next: "preparing",
        label: "Iniciar preparo",
        className: "bg-[#9E4735] hover:bg-[#823626] text-white",
      };
    case "preparing":
      return {
        next: "out_for_delivery",
        label: "Saiu para entrega",
        className: "bg-[#3B6B8A] hover:bg-[#2B5068] text-white",
      };
    case "out_for_delivery":
      return {
        next: "delivered",
        label: "Marcar como entregue",
        className: "bg-[#4E6748] hover:bg-[#3A4F35] text-white",
      };
    default:
      return null;
  }
}

export function AdminDashboard({ initialAuthenticated }: AdminDashboardProps) {
  const [authenticated, setAuthenticated] = useState(initialAuthenticated);
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);

  const [orders, setOrders] = useState<AdminOrderDTO[]>([]);
  const [statusFilter, setStatusFilter] = useState<"all" | OrderStatus>("all");
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [ordersError, setOrdersError] = useState<string | null>(null);
  const [updatingCode, setUpdatingCode] = useState<string | null>(null);

  const fetchOrders = useCallback(async () => {
    setLoadingOrders(true);
    setOrdersError(null);
    try {
      const res = await fetch("/api/admin/orders", { cache: "no-store" });
      if (res.status === 401) {
        setAuthenticated(false);
        return;
      }
      const data = (await res.json().catch(() => ({}))) as {
        orders?: AdminOrderDTO[];
        error?: string;
      };
      if (!res.ok) {
        setOrdersError(data.error || "Não foi possível carregar os pedidos.");
        return;
      }
      setOrders(data.orders ?? []);
    } catch {
      setOrdersError("Erro de conexão ao consultar pedidos.");
    } finally {
      setLoadingOrders(false);
    }
  }, []);

  useEffect(() => {
    if (!authenticated) return;
    let cancelled = false;

    const load = async () => {
      try {
        const res = await fetch("/api/admin/orders", { cache: "no-store" });
        if (cancelled) return;
        if (res.status === 401) {
          setAuthenticated(false);
          return;
        }
        const data = (await res.json().catch(() => ({}))) as {
          orders?: AdminOrderDTO[];
          error?: string;
        };
        if (!cancelled) {
          if (!res.ok) {
            setOrdersError(data.error || "Erro ao carregar pedidos.");
          } else {
            setOrders(data.orders ?? []);
          }
        }
      } catch {
        if (!cancelled) {
          setOrdersError("Erro de conexão ao consultar pedidos.");
        }
      }
    };

    void load();
    return () => {
      cancelled = true;
    };
  }, [authenticated]);

  const handleLogin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoginError(null);
    setLoggingIn(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setLoginError(data.error || "Senha incorreta.");
        return;
      }
      setPassword("");
      setAuthenticated(true);
    } catch {
      setLoginError("Erro de conexão ao entrar.");
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    setAuthenticated(false);
    setOrders([]);
  };

  const handleUpdateStatus = async (code: string, status: OrderStatus) => {
    setUpdatingCode(code);
    try {
      const res = await fetch(`/api/admin/orders/${encodeURIComponent(code)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (res.status === 401) {
        setAuthenticated(false);
        return;
      }
      const data = (await res.json().catch(() => ({}))) as {
        status?: OrderStatus;
        updatedAt?: string;
        paidAt?: string | null;
        error?: string;
      };
      if (!res.ok) {
        setOrdersError(data.error || "Não foi possível atualizar o status.");
        return;
      }
      setOrders((prev) =>
        prev.map((order) =>
          order.code === code
            ? {
                ...order,
                status: data.status ?? status,
                updatedAt: data.updatedAt ?? new Date().toISOString(),
                paidAt: data.paidAt ?? order.paidAt,
              }
            : order
        )
      );
    } catch {
      setOrdersError("Erro de conexão ao atualizar pedido.");
    } finally {
      setUpdatingCode(null);
    }
  };

  if (!authenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FAF6F0] px-4 py-12">
        <div className="w-full max-w-md rounded-3xl border border-[#E8DFD3] bg-white p-8 shadow-[0_18px_50px_rgba(31,25,22,0.08)]">
          <div className="flex flex-col items-center text-center">
            <BrandMark className="h-12 w-12" />
            <h1 className="mt-4 font-display text-2xl font-bold text-[#1F1916]">
              Painel da Rê
            </h1>
            <p className="mt-1 text-sm text-[#5E534A]">
              Área restrita para confirmar Pix e acompanhar pedidos online.
            </p>
          </div>

          <form onSubmit={handleLogin} className="mt-7 space-y-4">
            <div>
              <label
                htmlFor="admin-password"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#5E534A]"
              >
                Senha de acesso
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#9E9184]" />
                <input
                  id="admin-password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Digite a senha do painel"
                  className="w-full rounded-xl border border-[#E8DFD3] bg-[#FAF6F0] py-3 pr-4 pl-10 text-sm text-[#1F1916] focus:border-[#9E4735] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#9E4735]/20"
                />
              </div>
            </div>

            {loginError && (
              <p className="flex items-center gap-1.5 text-xs font-medium text-[#9E4735]">
                <AlertCircle className="h-4 w-4 shrink-0" />
                {loginError}
              </p>
            )}

            <button
              type="submit"
              disabled={loggingIn}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#9E4735] px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#823626] disabled:opacity-70 cursor-pointer"
            >
              {loggingIn && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>Entrar</span>
            </button>
          </form>

          <div className="mt-6 text-center">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5E534A] hover:text-[#9E4735]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Voltar para a vitrine</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const awaitingCount = orders.filter(
    (o) => o.status === "awaiting_pix" || o.status === "pix_notified"
  ).length;
  const activeCount = orders.filter(
    (o) =>
      o.status === "paid" ||
      o.status === "preparing" ||
      o.status === "out_for_delivery"
  ).length;
  const deliveredCount = orders.filter((o) => o.status === "delivered").length;

  const filteredOrders =
    statusFilter === "all"
      ? orders
      : orders.filter((order) => order.status === statusFilter);

  return (
    <div className="min-h-screen bg-[#FAF6F0]">
      <header className="sticky top-0 z-30 border-b border-[#E8DFD3] bg-[#FAF6F0]/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <BrandMark className="h-8 w-8" />
            <div>
              <p className="font-display text-base font-bold leading-none text-[#1F1916] sm:text-lg">
                Painel de Pedidos
              </p>
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#9E4735]">
                Empanadas da Rê
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={fetchOrders}
              disabled={loadingOrders}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#E8DFD3] bg-white px-3.5 py-2 text-xs font-semibold text-[#1F1916] hover:bg-[#F3ECE1] cursor-pointer"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${loadingOrders ? "animate-spin" : ""}`}
              />
              <span className="hidden sm:inline">Atualizar</span>
            </button>

            <Link
              href="/"
              className="hidden rounded-full border border-[#E8DFD3] bg-white px-3.5 py-2 text-xs font-semibold text-[#5E534A] hover:text-[#1F1916] sm:inline-flex"
            >
              Ver site
            </Link>

            <button
              type="button"
              onClick={handleLogout}
              aria-label="Sair do painel"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#1F1916] px-3.5 py-2 text-xs font-semibold text-[#FAF6F0] hover:bg-[#332A25] cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Sair</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-[#C98A3A]/30 bg-white p-5">
            <p className="text-xs font-semibold uppercase tracking-wide text-[#8C5B19]">
              Aguardando Pix / Conferência
            </p>
            <p className="mt-1 font-display text-3xl font-bold tabular-nums text-[#1F1916]">
              {awaitingCount}
            </p>
          </div>
          <div className="rounded-2xl border border-[#9E4735]/25 bg-white p-5">
            <p className="text-xs font-semibold uppercase tracking-wide text-[#9E4735]">
              Confirmados &amp; Em Preparo
            </p>
            <p className="mt-1 font-display text-3xl font-bold tabular-nums text-[#1F1916]">
              {activeCount}
            </p>
          </div>
          <div className="rounded-2xl border border-[#4E6748]/25 bg-white p-5">
            <p className="text-xs font-semibold uppercase tracking-wide text-[#3F563A]">
              Entregues
            </p>
            <p className="mt-1 font-display text-3xl font-bold tabular-nums text-[#1F1916]">
              {deliveredCount}
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-2">
          {FILTER_OPTIONS.map((option) => {
            const active = statusFilter === option.id;
            return (
              <button
                key={option.id}
                type="button"
                onClick={() => setStatusFilter(option.id)}
                className={`rounded-full px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                  active
                    ? "bg-[#1F1916] text-[#FAF6F0]"
                    : "border border-[#E8DFD3] bg-white text-[#5E534A] hover:border-[#C98A3A]/60"
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>

        {ordersError && (
          <div className="mt-5 flex items-center gap-2 rounded-2xl border border-[#9E4735]/30 bg-[#9E4735]/8 p-4 text-sm text-[#823626]">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{ordersError}</span>
          </div>
        )}

        {filteredOrders.length === 0 ? (
          <div className="mt-8 rounded-3xl border border-[#E8DFD3] bg-white p-12 text-center">
            <CheckCircle2 className="mx-auto h-10 w-10 text-[#C98A3A]" />
            <p className="mt-3 font-display text-xl font-bold text-[#1F1916]">
              Nenhum pedido encontrado
            </p>
            <p className="mt-1 text-sm text-[#5E534A]">
              Quando os clientes gerarem pedidos Pix pelo site, eles aparecerão
              aqui.
            </p>
          </div>
        ) : (
          <div className="mt-6 space-y-4">
            {filteredOrders.map((order) => {
              const meta = ORDER_STATUS_META[order.status];
              const quickAction = getQuickAction(order.status);
              const phoneDigits = order.phone.replace(/\D/g, "");
              const waHref = phoneDigits
                ? `https://wa.me/${phoneDigits.startsWith("55") ? phoneDigits : `55${phoneDigits}`}?text=${encodeURIComponent(
                    `Olá ${order.customerName}! Sobre o seu pedido #${order.code} nas Empanadas da Rê:`
                  )}`
                : null;

              return (
                <article
                  key={order.code}
                  className="rounded-3xl border border-[#E8DFD3] bg-white p-5 shadow-[0_4px_18px_rgba(31,25,22,0.04)] sm:p-6"
                >
                  <div className="flex flex-col justify-between gap-3 border-b border-[#F3ECE1] pb-4 sm:flex-row sm:items-center">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="font-display text-lg font-bold text-[#1F1916]">
                        #{order.code}
                      </span>
                      <span
                        className={`rounded-full border px-3 py-0.5 text-[11px] font-bold ${meta.badgeClass}`}
                      >
                        {meta.label}
                      </span>
                      <span className="text-xs text-[#8A7D72]">
                        {dateFormatter.format(new Date(order.createdAt))}
                      </span>
                    </div>

                    <span className="font-display text-2xl font-bold tabular-nums text-[#9E4735]">
                      {formatBRL(order.total)}
                    </span>
                  </div>

                  <div className="mt-4 grid grid-cols-1 gap-5 md:grid-cols-12">
                    <div className="md:col-span-5">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-[#9E4735]">
                        Itens do pedido
                      </p>
                      <ul className="mt-2 space-y-1 text-sm text-[#1F1916]">
                        {order.items.map((item) => (
                          <li key={item.itemId}>
                            <strong>{item.quantity}x</strong> {item.name}{" "}
                            <span className="text-[#8A7D72]">
                              ({formatBRL(item.lineTotal)})
                            </span>
                          </li>
                        ))}
                      </ul>
                      <p className="mt-2 text-xs text-[#5E534A]">
                        Subtotal {formatBRL(order.subtotal)} · Frete{" "}
                        {order.deliveryFee === 0
                          ? "Grátis"
                          : formatBRL(order.deliveryFee)}
                      </p>
                    </div>

                    <div className="md:col-span-7">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-[#9E4735]">
                        Entrega e contato
                      </p>
                      <p className="mt-2 text-sm font-bold text-[#1F1916]">
                        {order.customerName}
                      </p>
                      <p className="text-xs text-[#5E534A]">
                        {order.phone}
                        {order.email ? ` · ${order.email}` : ""}
                      </p>
                      <p className="mt-1.5 flex items-start gap-1.5 text-sm text-[#1F1916]">
                        <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#9E4735]" />
                        <span>
                          <strong>{order.regionName}:</strong> {order.address}
                          {order.complement ? ` (${order.complement})` : ""}
                        </span>
                      </p>
                      {order.notes && (
                        <p className="mt-2 rounded-xl bg-[#FAF6F0] px-3 py-2 text-xs text-[#5E534A]">
                          <strong>Obs.:</strong> {order.notes}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#F3ECE1] pt-4">
                    <div className="flex flex-wrap items-center gap-2">
                      {quickAction && (
                        <button
                          type="button"
                          disabled={updatingCode === order.code}
                          onClick={() =>
                            handleUpdateStatus(order.code, quickAction.next)
                          }
                          className={`inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-xs font-semibold shadow-xs transition-all disabled:opacity-60 cursor-pointer ${quickAction.className}`}
                        >
                          {updatingCode === order.code && (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          )}
                          <span>{quickAction.label}</span>
                        </button>
                      )}

                      {waHref && (
                        <a
                          href={waHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-full border border-[#1F8A4C]/35 bg-[#1F8A4C]/8 px-4 py-2.5 text-xs font-semibold text-[#18713D] hover:bg-[#1F8A4C]/15"
                        >
                          <WhatsAppIcon className="h-3.5 w-3.5" />
                          <span>Chamar cliente</span>
                        </a>
                      )}
                    </div>

                    <select
                      aria-label={`Alterar status do pedido ${order.code}`}
                      disabled={updatingCode === order.code}
                      value={order.status}
                      onChange={(event) =>
                        handleUpdateStatus(
                          order.code,
                          event.target.value as OrderStatus
                        )
                      }
                      className="rounded-xl border border-[#E8DFD3] bg-[#FAF6F0] px-3 py-2 text-xs font-semibold text-[#1F1916] focus:border-[#9E4735] focus:outline-none"
                    >
                      {ORDER_STATUS_LIST.map((st) => (
                        <option key={st} value={st}>
                          {ORDER_STATUS_META[st].label}
                        </option>
                      ))}
                    </select>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
