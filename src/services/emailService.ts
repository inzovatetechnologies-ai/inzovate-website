export const EMAIL_ROUTES_CONFIG = {
  CAREERS_EMAIL: "inzovatetech@gmail.com",
  ENQUIRY_EMAIL: "inzovatetechnologies@gmail.com",
  COMPANY_EMAIL: "inzovatetechnologies@gmail.com",
  PRICING_COMPANY_EMAIL: "inzovatetechnologies@gmail.com",
  WEBSITE_SYSTEM_EMAIL: "inzovatetech@gmail.com",
};

// Backwards-compatible alias if any external code imports EMAILJS_CONFIG
export const EMAILJS_CONFIG = EMAIL_ROUTES_CONFIG;

export interface UnifiedEmailPayload {
  form_type: "Product Demo Request" | "Service Consultation" | "Let's Talk Inquiry" | string;
  full_name: string;
  email: string;
  phone?: string;
  company_name?: string;
  product?: string;
  service?: string;
  company_size?: string;
  inquiry_purpose?: string;
  subject?: string;
  message?: string;
  resume_file_name?: string;
  resume_file_size?: string;
  resume_url_or_data?: string;
  resume_base64?: string;
  target_email?: string;
  recipient_email?: string;
  sender_email?: string;
  sender_name?: string;
}

/**
 * Determines target recipient email:
 * - Job applications & internships -> inzovatetech@gmail.com
 * - Product, Service & Quote enquiries -> inzovatetechnologies@gmail.com
 */
export function determineRecipientEmail(payload: UnifiedEmailPayload): string {
  if (payload.target_email) return payload.target_email;
  if (payload.recipient_email) return payload.recipient_email;

  const contentToCheck = [
    payload.form_type,
    payload.service,
    payload.product,
    payload.subject,
    payload.inquiry_purpose,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  const isPricingOrTrial =
    contentToCheck.includes("pricing") ||
    contentToCheck.includes("trial") ||
    contentToCheck.includes("mandate") ||
    contentToCheck.includes("subscription") ||
    contentToCheck.includes("free trial");

  if (isPricingOrTrial) {
    return EMAIL_ROUTES_CONFIG.COMPANY_EMAIL;
  }

  const isCareerOrInternship =
    contentToCheck.includes("career") ||
    contentToCheck.includes("job") ||
    contentToCheck.includes("intern") ||
    contentToCheck.includes("candidate") ||
    contentToCheck.includes("resume") ||
    contentToCheck.includes("hiring") ||
    (payload.resume_file_name && payload.resume_file_name !== "None");

  return isCareerOrInternship
    ? EMAIL_ROUTES_CONFIG.CAREERS_EMAIL
    : EMAIL_ROUTES_CONFIG.ENQUIRY_EMAIL;
}

/**
 * Sends form data directly via Cloudflare Pages Function (/api/send-email) or local Express SMTP,
 * with Google Sheets logging backup.
 */
export async function sendUnifiedEmail(payload: UnifiedEmailPayload): Promise<boolean> {
  const webAppUrl =
    import.meta.env.VITE_GOOGLE_SHEETS_WEB_APP_URL ||
    "https://script.google.com/macros/s/AKfycbwX8iewsLMETb70RU5prdserHGp87jr3FNTuk46_GK0lLAJYcxs2gtTlwbIDZf4fSwzgA/exec";

  const destinationEmail = determineRecipientEmail(payload);
  const senderEmail = payload.sender_email || EMAIL_ROUTES_CONFIG.WEBSITE_SYSTEM_EMAIL;

  let emailSent = false;

  console.log(`[Email Service] Dispatching direct email to: ${destinationEmail}, Subject: ${payload.subject || payload.form_type}`);

  // 1. Send via Direct Backend API (Cloudflare Pages Function in production, Express SMTP on localhost)
  try {
    const apiEndpoint = import.meta.env.VITE_API_URL
      ? `${import.meta.env.VITE_API_URL}/api/send-email`
      : (typeof window !== "undefined" && window.location.hostname === "localhost"
          ? "http://localhost:5000/api/send-email"
          : "/api/send-email");

    const resumeBase64 =
      payload.resume_base64 ||
      (typeof payload.resume_url_or_data === "string" && payload.resume_url_or_data.startsWith("data:")
        ? payload.resume_url_or_data
        : undefined);

    const directRes = await fetch(apiEndpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...payload,
        ...(resumeBase64 ? { resume_base64: resumeBase64 } : {}),
        destination_email: destinationEmail,
        sender_email: senderEmail,
      }),
    });
    const directData = await directRes.json();
    if (directRes.ok && directData.success) {
      console.log("✅ [Direct Email Engine] Email sent:", directData.messageId);
      emailSent = true;
    } else {
      console.warn("[Direct Email Engine] Dispatch returned non-success:", directData?.error || directRes.status);
    }
  } catch (apiErr) {
    console.warn("[Direct Email Engine] Fetch warning, continuing with Google Sheets backup:", apiErr);
  }

  // 2. Backup / Log into Google Sheets Web App
  if (webAppUrl) {
    try {
      const rawBase64 = payload.resume_base64 || payload.resume_url_or_data || "";
      const pureBase64 = rawBase64.includes(",") ? rawBase64.split(",")[1] : rawBase64;
      const fileName = payload.resume_file_name || `${(payload.full_name || "Candidate").replace(/[^a-zA-Z0-9]/g, "_")}_Resume.pdf`;

      const sheetPayload = {
        action: "submit_enquiry",
        target_email: destinationEmail,
        recipient_email: destinationEmail,
        to_email: destinationEmail,
        application_id: `INQ-${Date.now().toString().slice(-6)}`,
        submitted_date: new Date().toLocaleString("en-IN"),
        full_name: payload.full_name,
        email_address: payload.email,
        phone_number: payload.phone || "Not provided",
        experience_level: payload.company_size || "N/A",
        position_applying_for: payload.service || payload.product || payload.form_type || "Enquiry",
        resume_url: payload.resume_url_or_data || "N/A",
        resume_file_name: fileName,
        resume_base64: pureBase64,
        cover_letter: payload.message || "No message",
        application_status: "New Inquiry",
        email_sent: emailSent ? "Yes" : "No",
      };

      await fetch(webAppUrl, {
        method: "POST",
        mode: "no-cors",
        headers: {
          "Content-Type": "text/plain;charset=utf-8",
        },
        body: JSON.stringify(sheetPayload),
      });
    } catch (sheetErr) {
      console.error("Google Sheets backup error:", sheetErr);
    }
  }

  return true;
}

