import { createHash, createHmac } from "node:crypto";
import { cookies } from "next/headers";
import { timingSafeEqualStr } from "./crypto";

const SESSION_COOKIE_NAME = "edr_admin_session";
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 30; // 30 dias

function getAdminPassword(): string {
  return process.env.ADMIN_PASSWORD?.trim() ?? "";
}

function getSessionSecret(): string {
  const explicit = process.env.ADMIN_SESSION_SECRET?.trim();
  if (explicit) return explicit;

  const fallbackSource = `${getAdminPassword()}:${process.env.ORDER_ENCRYPTION_KEY?.trim() ?? ""}`;
  return createHash("sha256").update(fallbackSource, "utf8").digest("hex");
}

function signExpiration(expiresAtMs: number): string {
  return createHmac("sha256", getSessionSecret())
    .update(`edr-admin:${expiresAtMs}`, "utf8")
    .digest("base64url");
}

export function isAdminConfigured(): boolean {
  return getAdminPassword().length > 0;
}

export function verifyAdminPassword(candidate: string): boolean {
  const configured = getAdminPassword();
  if (!configured) return false;
  return timingSafeEqualStr(candidate, configured);
}

export async function setAdminSessionCookie(): Promise<void> {
  const expiresAtMs = Date.now() + SESSION_MAX_AGE_SECONDS * 1000;
  const signature = signExpiration(expiresAtMs);
  const value = `${expiresAtMs}.${signature}`;

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, value, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
    expires: new Date(expiresAtMs),
  });
}

export async function clearAdminSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}

export async function isAdminAuthenticated(): Promise<boolean> {
  if (!isAdminConfigured()) return false;

  const cookieStore = await cookies();
  const raw = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!raw) return false;

  const dotIndex = raw.indexOf(".");
  if (dotIndex <= 0) return false;

  const expStr = raw.slice(0, dotIndex);
  const providedSig = raw.slice(dotIndex + 1);
  const expiresAtMs = Number(expStr);

  if (!Number.isFinite(expiresAtMs) || Date.now() > expiresAtMs) {
    return false;
  }

  const expectedSig = signExpiration(expiresAtMs);
  return timingSafeEqualStr(providedSig, expectedSig);
}
