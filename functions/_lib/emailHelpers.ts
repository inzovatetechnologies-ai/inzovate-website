export interface CloudflareEnv {
  RESEND_API_KEY?: string;
  RESEND_FROM_EMAIL?: string;
  COMPANY_EMAIL?: string;
  CAREERS_EMAIL?: string;
  FRONTEND_URL?: string;
}

export interface PagesContext {
  request: Request;
  env: CloudflareEnv;
}

const ALLOWED_ORIGINS = new Set([
  "https://inzovate-technologies.com",
  "https://www.inzovate-technologies.com",
  "http://localhost:3000",
  "http://localhost:5173",
  "http://127.0.0.1:5173",
]);

export const COMPANY_EMAIL = "inzovatetechnologies@gmail.com";
export const CAREERS_EMAIL = "inzovatetech@gmail.com";

export const ALLOWED_RECIPIENT_EMAILS = new Set([
  COMPANY_EMAIL,
  CAREERS_EMAIL,
]);

export const ALLOWED_ATTACHMENT_EXTS = new Set([
  ".pdf",
  ".doc",
  ".docx",
  ".png",
  ".jpg",
  ".jpeg",
]);

export const MAX_ATTACHMENT_BYTES = 10 * 1024 * 1024;
export const MAX_PDF_BYTES = 5 * 1024 * 1024;

export const PLAN_CATALOG: Record<
  string,
  { name: string; monthlyPrice: number; yearlyPrice: number; trialDays: number }
> = {
  starter: {
    name: "Starter",
    monthlyPrice: 800,
    yearlyPrice: Math.round(800 * 12 * 0.8),
    trialDays: 30,
  },
  professional: {
    name: "Professional",
    monthlyPrice: 1400,
    yearlyPrice: Math.round(1400 * 12 * 0.8),
    trialDays: 15,
  },
  enterprise: {
    name: "Enterprise",
    monthlyPrice: 2400,
    yearlyPrice: Math.round(2400 * 12 * 0.8),
    trialDays: 7,
  },
};

export function isOriginAllowed(origin: string | null, env: CloudflareEnv): boolean {
  if (!origin) return true;
  if (ALLOWED_ORIGINS.has(origin)) return true;
  if (env.FRONTEND_URL && origin === env.FRONTEND_URL) return true;
  return /^https:\/\/[a-z0-9-]+\.inzovate-website\.pages\.dev$/i.test(origin);
}

export function buildCorsHeaders(origin: string | null, env: CloudflareEnv): Record<string, string> {
  const allowedOrigin =
    origin && isOriginAllowed(origin, env) ? origin : "https://inzovate-technologies.com";
  return {
    "Access-Control-Allow-Origin": allowedOrigin,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "SAMEORIGIN",
    "Referrer-Policy": "strict-origin-when-cross-origin",
  };
}

export function jsonResponse(
  data: unknown,
  status: number,
  corsHeaders: Record<string, string>
): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json",
      ...corsHeaders,
    },
  });
}

export function escapeHtml(value: unknown): string {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function stripCrlf(value: unknown, maxLen = 250): string {
  return String(value ?? "")
    .replace(/[\r\n\0]+/g, " ")
    .trim()
    .slice(0, maxLen);
}

export function isValidEmail(email: unknown): boolean {
  if (typeof email !== "string") return false;
  const trimmed = email.trim();
  if (trimmed.length === 0 || trimmed.length > 254 || /[\r\n]/.test(trimmed)) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed);
}

export function sanitizeFilename(name: unknown, fallback = "Attachment.pdf"): string {
  const raw = String(name || fallback).split(/[\\/]/).pop() || fallback;
  const cleaned = raw.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 120);
  const dotIdx = cleaned.lastIndexOf(".");
  const ext = dotIdx >= 0 ? cleaned.slice(dotIdx).toLowerCase() : "";
  if (!ALLOWED_ATTACHMENT_EXTS.has(ext)) {
    return fallback;
  }
  return cleaned || fallback;
}

export function estimateBase64Bytes(cleanBase64: string): number {
  const normalized = cleanBase64.replace(/\s+/g, "");
  const padding = normalized.endsWith("==") ? 2 : normalized.endsWith("=") ? 1 : 0;
  return Math.floor((normalized.length * 3) / 4) - padding;
}

export interface ResendAttachment {
  filename: string;
  content: string;
}

export async function sendViaResend(
  apiKey: string,
  payload: {
    from: string;
    to: string[];
    reply_to?: string;
    subject: string;
    text: string;
    html: string;
    attachments?: ResendAttachment[];
  }
): Promise<{ id?: string; error?: string }> {
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  const data = (await response.json().catch(() => ({}))) as { id?: string; message?: string };
  if (!response.ok) {
    return { error: data?.message || `Resend returned HTTP ${response.status}` };
  }
  return { id: data.id };
}
