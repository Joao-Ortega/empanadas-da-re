import QRCode from "qrcode";

export interface BuildPixPayloadInput {
  pixKey: string;
  merchantName: string;
  merchantCity: string;
  amount: number;
  txid: string;
}

export function normalizePixText(value: string, maxLen: number): string {
  const cleaned = value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^A-Za-z0-9 ]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .toUpperCase();
  return cleaned.slice(0, maxLen) || "EMPANADAS DA RE";
}

function normalizeTxid(value: string): string {
  const cleaned = value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^A-Za-z0-9]/g, "")
    .toUpperCase()
    .slice(0, 25);
  return cleaned || "***";
}

export function formatTlv(id: string, value: string): string {
  const length = String(value.length).padStart(2, "0");
  return `${id}${length}${value}`;
}

export function crc16Ccitt(payload: string): string {
  let crc = 0xffff;
  for (let i = 0; i < payload.length; i += 1) {
    crc ^= payload.charCodeAt(i) << 8;
    for (let bit = 0; bit < 8; bit += 1) {
      if ((crc & 0x8000) !== 0) {
        crc = ((crc << 1) ^ 0x1021) & 0xffff;
      } else {
        crc = (crc << 1) & 0xffff;
      }
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, "0");
}

export function buildPixPayload({
  pixKey,
  merchantName,
  merchantCity,
  amount,
  txid,
}: BuildPixPayloadInput): string {
  const cleanKey = pixKey.trim();
  if (!cleanKey) {
    throw new Error("PIX_KEY não configurada.");
  }
  if (!Number.isFinite(amount) || amount <= 0) {
    throw new Error("Valor do Pix deve ser maior que zero.");
  }

  const merchantAccountInfo =
    formatTlv("00", "br.gov.bcb.pix") + formatTlv("01", cleanKey);

  const additionalData = formatTlv("05", normalizeTxid(txid));

  const payloadWithoutCrc =
    formatTlv("00", "01") +
    formatTlv("26", merchantAccountInfo) +
    formatTlv("52", "0000") +
    formatTlv("53", "986") +
    formatTlv("54", amount.toFixed(2)) +
    formatTlv("58", "BR") +
    formatTlv("59", normalizePixText(merchantName, 25)) +
    formatTlv("60", normalizePixText(merchantCity, 15)) +
    formatTlv("62", additionalData) +
    "6304";

  return `${payloadWithoutCrc}${crc16Ccitt(payloadWithoutCrc)}`;
}

export async function generatePixQrDataUrl(payload: string): Promise<string> {
  return QRCode.toDataURL(payload, {
    errorCorrectionLevel: "M",
    margin: 2,
    width: 320,
    color: {
      dark: "#1F1916",
      light: "#FFFFFF",
    },
  });
}
