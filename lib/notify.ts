import { formatBRL } from "@/data/empanadas";
import type { OrderLineItem } from "./order-types";

interface OrderNotifyPayload {
  code: string;
  customerName: string;
  regionName: string;
  items: OrderLineItem[];
  total: number;
  bankLabel: string | null;
  siteOrigin?: string | null;
}

function escapeHtml(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function stripTrailingSlash(url: string): string {
  return url.replace(/\/+$/, "");
}

export function getSiteOriginFromRequest(request: Request): string | null {
  try {
    const forwardedHost = request.headers.get("x-forwarded-host")?.split(",")[0]?.trim();
    const forwardedProto = request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim();
    if (forwardedHost) {
      const proto = forwardedProto || "https";
      return `${proto}://${forwardedHost}`;
    }
    return new URL(request.url).origin;
  } catch {
    return null;
  }
}

function resolveAdminUrl(siteOrigin?: string | null): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (explicit) {
    return `${stripTrailingSlash(explicit)}/admin`;
  }

  const origin = siteOrigin?.trim();
  if (origin && /^https?:\/\//i.test(origin)) {
    return `${stripTrailingSlash(origin)}/admin`;
  }

  const vercelProd = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (vercelProd) {
    return `https://${stripTrailingSlash(vercelProd)}/admin`;
  }

  const vercelUrl = process.env.VERCEL_URL?.trim();
  if (vercelUrl) {
    return `https://${stripTrailingSlash(vercelUrl)}/admin`;
  }

  return "";
}

async function sendTelegramMessage(
  text: string,
  adminUrl?: string
): Promise<void> {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const chatId = process.env.TELEGRAM_CHAT_ID?.trim();
  if (!token || !chatId) return;

  const body: Record<string, unknown> = {
    chat_id: chatId,
    text,
    disable_web_page_preview: true,
  };

  if (adminUrl && /^https:\/\//i.test(adminUrl)) {
    body.reply_markup = {
      inline_keyboard: [[{ text: "Abrir Painel da Rê", url: adminUrl }]],
    };
  }

  await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

async function sendResendEmail(subject: string, html: string): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const to = process.env.NOTIFY_EMAIL_TO?.trim();
  if (!apiKey || !to) return;

  const from =
    process.env.NOTIFY_EMAIL_FROM?.trim() ||
    "Empanadas da Re <onboarding@resend.dev>";

  await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [to],
      subject,
      html,
    }),
  });
}

function buildPlainItemsList(items: OrderLineItem[]): string {
  return items.map((item) => `• ${item.quantity}x ${item.name}`).join("\n");
}

function buildHtmlItemsList(items: OrderLineItem[]): string {
  return items
    .map(
      (item) =>
        `<li>${item.quantity}x ${escapeHtml(item.name)} — ${escapeHtml(formatBRL(item.lineTotal))}</li>`
    )
    .join("");
}

function buildHtmlAdminLink(adminUrl: string): string {
  if (/^https?:\/\//i.test(adminUrl)) {
    return `<a href="${escapeHtml(adminUrl)}">Abrir painel /admin</a>`;
  }
  return "<strong>/admin</strong>";
}

export async function notifyNewPixOrder(
  payload: OrderNotifyPayload
): Promise<void> {
  try {
    const adminUrl = resolveAdminUrl(payload.siteOrigin);
    const bankInfo = payload.bankLabel ? ` (${payload.bankLabel})` : "";
    const telegramText = [
      `🥟 Novo pedido Pix criado: #${payload.code}`,
      `Cliente: ${payload.customerName}`,
      `Região: ${payload.regionName}`,
      `Total: ${formatBRL(payload.total)}`,
      "",
      "Itens:",
      buildPlainItemsList(payload.items),
      "",
      `Aguardando pagamento no Pix${bankInfo}.`,
      `Painel: ${adminUrl || "/admin"}`,
    ].join("\n");

    const html = `
      <h2>Novo pedido Pix: #${escapeHtml(payload.code)}</h2>
      <p><strong>Cliente:</strong> ${escapeHtml(payload.customerName)}</p>
      <p><strong>Região:</strong> ${escapeHtml(payload.regionName)}</p>
      <p><strong>Total:</strong> ${escapeHtml(formatBRL(payload.total))}</p>
      <ul>${buildHtmlItemsList(payload.items)}</ul>
      <p>Aguardando pagamento no Pix${escapeHtml(bankInfo)}. Quando cair, confirme em ${buildHtmlAdminLink(adminUrl)}.</p>
    `;

    await Promise.allSettled([
      sendTelegramMessage(telegramText, adminUrl),
      sendResendEmail(
        `Novo pedido Pix #${payload.code} — ${formatBRL(payload.total)}`,
        html
      ),
    ]);
  } catch {
    // Notificação é best-effort e nunca deve falhar o pedido
  }
}

export async function notifyPixDeclared(
  payload: OrderNotifyPayload
): Promise<void> {
  try {
    const adminUrl = resolveAdminUrl(payload.siteOrigin);
    const bankInfo = payload.bankLabel ? ` no ${payload.bankLabel}` : "";
    const telegramText = [
      `💸 Cliente informou que fez o Pix! #${payload.code}`,
      `Cliente: ${payload.customerName}`,
      `Total: ${formatBRL(payload.total)}`,
      "",
      `Confira o recebimento${bankInfo} e clique em "Confirmar Pix Recebido".`,
      `Painel: ${adminUrl || "/admin"}`,
    ].join("\n");

    const html = `
      <h2>Cliente avisou pagamento Pix: #${escapeHtml(payload.code)}</h2>
      <p><strong>Cliente:</strong> ${escapeHtml(payload.customerName)}</p>
      <p><strong>Total:</strong> ${escapeHtml(formatBRL(payload.total))}</p>
      <p>Confira o recebimento${escapeHtml(bankInfo)} e clique em <strong>Confirmar Pix Recebido</strong> no ${buildHtmlAdminLink(adminUrl)}.</p>
    `;

    await Promise.allSettled([
      sendTelegramMessage(telegramText, adminUrl),
      sendResendEmail(`Pix informado pelo cliente #${payload.code}`, html),
    ]);
  } catch {
    // Notificação é best-effort
  }
}
