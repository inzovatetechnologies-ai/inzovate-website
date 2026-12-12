import { CAREERS_CONFIG } from "../config/careersConfig";

export interface CareersFormData {
  name: string;
  email: string;
  phone: string;
  experience: string;
  position: string;
  isInternship?: boolean;
  resumeUrl: string;
  resumeBase64?: string;
  resumeFileName?: string;
  message: string;
}

export interface SubmissionResult {
  success: boolean;
  applicationId: string;
  emailSent: boolean;
  sheetSaved: boolean;
  message?: string;
  error?: string;
}

/**
 * Generates a unique Application ID (e.g., APP-20260905-8492)
 */
export function generateApplicationId(): string {
  const now = new Date();
  const dateStr = now.toISOString().slice(0, 10).replace(/-/g, "");
  const randomNum = Math.floor(1000 + Math.random() * 9000);
  return `APP-${dateStr}-${randomNum}`;
}

/**
 * Formats current date and time into a readable timestamp string
 */
export function formatSubmissionDate(): string {
  const now = new Date();
  return now.toLocaleString("en-IN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  });
}

/**
 * Sends career/internship application details directly to inzovatetech@gmail.com via /api/send-email
 * and appends to Google Sheets independently.
 */
export async function submitCareersForm(
  formData: CareersFormData
): Promise<SubmissionResult> {
  const applicationId = generateApplicationId();
  const submittedDate = formatSubmissionDate();

  let emailSent = false;
  let sheetSaved = false;

  const webAppUrl = CAREERS_CONFIG.GOOGLE_SHEETS_WEB_APP_URL;

  const isIntern = Boolean(
    formData.isInternship || /internship|intern\b|academic mou/i.test(formData.position)
  );
  const cleanPosition = formData.position.replace(/^Internship:\s*/i, "").trim();

  // 1. Send Email directly via Cloudflare Pages Function (/api/send-email) or local Express SMTP
  try {
    const apiEndpoint = import.meta.env.VITE_API_URL
      ? `${import.meta.env.VITE_API_URL}/api/send-email`
      : (typeof window !== "undefined" && window.location.hostname === "localhost"
          ? "http://localhost:5000/api/send-email"
          : "/api/send-email");

    const directRes = await fetch(apiEndpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        application_category: isIntern ? "internship" : "job",
        form_type: isIntern
          ? `Internship Application: ${cleanPosition}`
          : `Job Application: ${cleanPosition}`,
        position: cleanPosition,
        experience: formData.experience,
        resume_url: formData.resumeUrl,
        full_name: formData.name,
        email: formData.email,
        phone: formData.phone,
        message: formData.message,
        destination_email: CAREERS_CONFIG.CAREERS_EMAIL,
        subject: isIntern
          ? `🎓 [INTERNSHIP APPLICATION] ${cleanPosition} - ${formData.name}`
          : `💼 [JOB APPLICATION] ${cleanPosition} - ${formData.name}`,
        resume_base64: formData.resumeBase64,
        resume_file_name: formData.resumeFileName,
      }),
    });
    const directData = await directRes.json();
    if (directRes.ok && directData.success) {
      emailSent = true;
      console.log("✓ Direct email sent to inzovatetech@gmail.com:", directData.messageId);
    } else {
      console.warn("Direct email returned non-success:", directData?.error || directRes.status);
    }
  } catch (directErr) {
    console.warn("Direct email warning:", directErr);
  }

  // 2. Save Application details into Google Sheets via Web App URL
  if (webAppUrl && webAppUrl !== "YOUR_GOOGLE_APPS_SCRIPT_WEB_APP_URL") {
    try {
      const rawBase64 = formData.resumeBase64 || "";
      const pureBase64 = rawBase64.includes(",") ? rawBase64.split(",")[1] : rawBase64;
      const fileName = formData.resumeFileName || `${(formData.name || "Candidate").replace(/[^a-zA-Z0-9]/g, "_")}_Resume.pdf`;

      const sheetPayload = {
        action: "submit_careers_application",
        target_email: CAREERS_CONFIG.CAREERS_EMAIL,
        recipient_email: CAREERS_CONFIG.CAREERS_EMAIL,
        to_email: CAREERS_CONFIG.CAREERS_EMAIL,
        destination_email: CAREERS_CONFIG.CAREERS_EMAIL,
        admin_email: CAREERS_CONFIG.CAREERS_EMAIL,
        notify_email: CAREERS_CONFIG.CAREERS_EMAIL,
        notification_email: CAREERS_CONFIG.CAREERS_EMAIL,
        hr_email: CAREERS_CONFIG.CAREERS_EMAIL,
        application_id: applicationId,
        submitted_date: submittedDate,
        full_name: formData.name,
        email_address: formData.email,
        phone_number: formData.phone || "Not provided",
        experience_level: formData.experience,
        position_applying_for: formData.position,
        resume_url: formData.resumeUrl || "Not provided",
        resume_file_name: fileName,
        resume_base64: pureBase64,
        cover_letter: formData.message || "Not provided",
        application_status: "New",
        hr_notes: "",
        interview_date: "",
        interview_status: "Not Scheduled",
        email_sent: emailSent ? "Yes" : "No",
        send_email: false,
        skip_admin_email: true,
      };

      await fetch(webAppUrl, {
        method: "POST",
        mode: "no-cors",
        headers: {
          "Content-Type": "text/plain;charset=utf-8",
        },
        body: JSON.stringify(sheetPayload),
      });

      sheetSaved = true;
      console.log("✓ Google Sheets submission dispatched successfully.");
    } catch (err) {
      console.error("❌ Google Sheets Web App submission error:", err);
    }
  } else {
    console.warn("Google Sheets Web App URL incomplete or placeholder.");
  }

  return {
    success: true,
    applicationId,
    emailSent,
    sheetSaved,
    message: `Application ${applicationId} processed successfully.`,
  };
}
