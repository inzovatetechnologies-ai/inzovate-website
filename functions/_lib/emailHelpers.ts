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

export function buildGeneralEmailContent(
  payload: Record<string, unknown>,
  requestedRecipient: string
): {
  subject: string;
  plainText: string;
  html: string;
} {
  const senderName = stripCrlf(payload.full_name || payload.sender_name || "Website Visitor", 120);
  const rawUserEmail = stripCrlf(payload.email || payload.reply_to || "", 254);
  const phone = stripCrlf(payload.phone || "Not provided", 40);
  const formType = stripCrlf(payload.form_type || "General Lead", 100);
  const positionRaw = stripCrlf(
    payload.position || payload.service || payload.subject || formType,
    160
  );
  const cleanRole = positionRaw
    .replace(/^(Internship Application|Job Application|Internship):\s*/i, "")
    .trim();
  const experienceLevel = stripCrlf(
    payload.experience || payload.experience_level || "Not specified",
    80
  );
  const resumeLabel = stripCrlf(
    payload.resume_file_name || payload.resume_url || "Attached / Not provided",
    160
  );
  const messageContent = String(
    payload.message || payload.comments || payload.description || "No message provided"
  ).slice(0, 5000);

  const appCategory = String(payload.application_category || "").toLowerCase().trim();
  const combinedContext = [
    payload.form_type,
    payload.subject,
    payload.position,
    payload.service,
    payload.inquiry_purpose,
  ]
    .map((v) => String(v || ""))
    .join(" ");

  const isInternship =
    appCategory === "internship" ||
    /\binternship\b|\bintern\b|academic mou/i.test(combinedContext);

  const isJob =
    !isInternship &&
    (appCategory === "job" ||
      requestedRecipient === CAREERS_EMAIL ||
      /\bjob\b|\bcareer\b|\bhiring\b|\bresume\b|\bcandidate\b/i.test(combinedContext));

  if (isInternship) {
    const roleLabel = cleanRole || "Internship Program";
    const subject = stripCrlf(
      payload.subject || `🎓 [INTERNSHIP APPLICATION] ${roleLabel} - ${senderName}`,
      180
    );
    const plainText = `
New Internship Application:

- Application Type: Internship Application
- Internship Role: ${roleLabel}
- Candidate Name: ${senderName}
- Email: ${rawUserEmail}
- Phone: ${phone}
- Academic / Experience Level: ${experienceLevel}
- Resume / CV: ${resumeLabel}

Cover Note / Message:
${messageContent}
    `.trim();

    const html = `
<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8"></head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif; color: #0f172a; background: #f8fafc; padding: 20px;">
  <div style="max-width: 600px; margin: 0 auto; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 10px; overflow: hidden;">
    <div style="background: #0f172a; padding: 18px 24px; color: #ffffff;">
      <span style="display: inline-block; background: #059669; color: #ffffff; font-size: 11px; font-weight: 700; padding: 3px 10px; border-radius: 999px; letter-spacing: 0.5px; text-transform: uppercase;">INTERNSHIP APPLICATION</span>
      <h2 style="margin: 8px 0 0 0; font-size: 18px; color: #ffffff;">${escapeHtml(roleLabel)}</h2>
    </div>
    <div style="padding: 24px;">
      <p style="margin: 6px 0; font-size: 14px;"><strong>Application Type:</strong> Internship Application</p>
      <p style="margin: 6px 0; font-size: 14px;"><strong>Internship Role:</strong> ${escapeHtml(roleLabel)}</p>
      <p style="margin: 6px 0; font-size: 14px;"><strong>Candidate Name:</strong> ${escapeHtml(senderName)}</p>
      <p style="margin: 6px 0; font-size: 14px;"><strong>Email:</strong> ${escapeHtml(rawUserEmail)}</p>
      <p style="margin: 6px 0; font-size: 14px;"><strong>Phone:</strong> ${escapeHtml(phone)}</p>
      <p style="margin: 6px 0; font-size: 14px;"><strong>Academic / Experience Level:</strong> ${escapeHtml(experienceLevel)}</p>
      <p style="margin: 6px 0 16px 0; font-size: 14px;"><strong>Resume / CV:</strong> ${escapeHtml(resumeLabel)}</p>
      <div style="background: #f0fdf4; border-left: 4px solid #059669; padding: 12px 16px; white-space: pre-wrap; font-size: 13px; color: #1e293b;">${escapeHtml(messageContent)}</div>
    </div>
  </div>
</body>
</html>
    `.trim();

    return { subject, plainText, html };
  }

  if (isJob) {
    const roleLabel = cleanRole || "Job Application";
    const subject = stripCrlf(
      payload.subject || `💼 [JOB APPLICATION] ${roleLabel} - ${senderName}`,
      180
    );
    const plainText = `
New Job / Career Application:

- Application Type: Job Application
- Position Applied For: ${roleLabel}
- Candidate Name: ${senderName}
- Email: ${rawUserEmail}
- Phone: ${phone}
- Experience Level: ${experienceLevel}
- Resume / CV: ${resumeLabel}

Cover Letter / Message:
${messageContent}
    `.trim();

    const html = `
<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8"></head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif; color: #0f172a; background: #f8fafc; padding: 20px;">
  <div style="max-width: 600px; margin: 0 auto; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 10px; overflow: hidden;">
    <div style="background: #0f172a; padding: 18px 24px; color: #ffffff;">
      <span style="display: inline-block; background: #2563eb; color: #ffffff; font-size: 11px; font-weight: 700; padding: 3px 10px; border-radius: 999px; letter-spacing: 0.5px; text-transform: uppercase;">JOB / CAREER APPLICATION</span>
      <h2 style="margin: 8px 0 0 0; font-size: 18px; color: #ffffff;">${escapeHtml(roleLabel)}</h2>
    </div>
    <div style="padding: 24px;">
      <p style="margin: 6px 0; font-size: 14px;"><strong>Application Type:</strong> Job Application</p>
      <p style="margin: 6px 0; font-size: 14px;"><strong>Position Applied For:</strong> ${escapeHtml(roleLabel)}</p>
      <p style="margin: 6px 0; font-size: 14px;"><strong>Candidate Name:</strong> ${escapeHtml(senderName)}</p>
      <p style="margin: 6px 0; font-size: 14px;"><strong>Email:</strong> ${escapeHtml(rawUserEmail)}</p>
      <p style="margin: 6px 0; font-size: 14px;"><strong>Phone:</strong> ${escapeHtml(phone)}</p>
      <p style="margin: 6px 0; font-size: 14px;"><strong>Experience Level:</strong> ${escapeHtml(experienceLevel)}</p>
      <p style="margin: 6px 0 16px 0; font-size: 14px;"><strong>Resume / CV:</strong> ${escapeHtml(resumeLabel)}</p>
      <div style="background: #eff6ff; border-left: 4px solid #2563eb; padding: 12px 16px; white-space: pre-wrap; font-size: 13px; color: #1e293b;">${escapeHtml(messageContent)}</div>
    </div>
  </div>
</body>
</html>
    `.trim();

    return { subject, plainText, html };
  }

  // Standard Business / Product / Service Inquiry
  const companyName = stripCrlf(payload.company_name || "N/A", 120);
  const productOrService = stripCrlf(payload.product || payload.service || "N/A", 160);
  const subject = stripCrlf(payload.subject || `Inquiry from ${senderName}: ${formType}`, 180);

  const plainText = `
New inquiry received from website:

- Form Type: ${formType}
- Name: ${senderName}
- Email: ${rawUserEmail}
- Phone: ${phone}
- Company: ${companyName}
- Product/Service: ${productOrService}

Message:
${messageContent}
  `.trim();

  const html = `
<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8"></head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif; color: #0f172a; background: #f8fafc; padding: 20px;">
  <div style="max-width: 600px; margin: 0 auto; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 24px;">
    <h2 style="margin: 0 0 16px 0; font-size: 18px; color: #0f172a;">${escapeHtml(formType)}</h2>
    <p style="margin: 4px 0; font-size: 14px;"><strong>Name:</strong> ${escapeHtml(senderName)}</p>
    <p style="margin: 4px 0; font-size: 14px;"><strong>Email:</strong> ${escapeHtml(rawUserEmail)}</p>
    <p style="margin: 4px 0; font-size: 14px;"><strong>Phone:</strong> ${escapeHtml(phone)}</p>
    <p style="margin: 4px 0; font-size: 14px;"><strong>Company:</strong> ${escapeHtml(companyName)}</p>
    <p style="margin: 4px 0 16px 0; font-size: 14px;"><strong>Product / Service:</strong> ${escapeHtml(productOrService)}</p>
    <div style="background: #f8fafc; border-left: 4px solid #2563eb; padding: 12px 16px; white-space: pre-wrap; font-size: 13px; color: #334155;">${escapeHtml(messageContent)}</div>
  </div>
</body>
</html>
  `.trim();

  return { subject, plainText, html };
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
