import {
  ALLOWED_RECIPIENT_EMAILS,
  COMPANY_EMAIL,
  MAX_ATTACHMENT_BYTES,
  buildCorsHeaders,
  escapeHtml,
  estimateBase64Bytes,
  isOriginAllowed,
  isValidEmail,
  jsonResponse,
  sanitizeFilename,
  sendViaResend,
  stripCrlf,
  type PagesContext,
  type ResendAttachment,
} from "../_lib/emailHelpers";

export async function onRequestOptions(context: PagesContext): Promise<Response> {
  const origin = context.request.headers.get("Origin");
  if (!isOriginAllowed(origin, context.env)) {
    return new Response("Origin not allowed", { status: 403 });
  }
  return new Response(null, {
    status: 204,
    headers: buildCorsHeaders(origin, context.env),
  });
}

export async function onRequestPost(context: PagesContext): Promise<Response> {
  const origin = context.request.headers.get("Origin");
  const corsHeaders = buildCorsHeaders(origin, context.env);

  if (!isOriginAllowed(origin, context.env)) {
    return jsonResponse({ success: false, error: "Origin not allowed." }, 403, corsHeaders);
  }

  const apiKey = context.env.RESEND_API_KEY;
  if (!apiKey) {
    return jsonResponse(
      { success: false, error: "Email service API key is not configured on Cloudflare Pages." },
      503,
      corsHeaders
    );
  }

  try {
    const payload = (await context.request.json().catch(() => null)) as Record<string, unknown> | null;
    if (!payload || typeof payload !== "object") {
      return jsonResponse({ success: false, error: "Invalid request payload." }, 400, corsHeaders);
    }

    const senderName = stripCrlf(payload.full_name || payload.sender_name || "Website Visitor", 120);
    const rawUserEmail = stripCrlf(payload.email || payload.reply_to || "", 254);
    if (!isValidEmail(rawUserEmail)) {
      return jsonResponse(
        { success: false, error: "A valid sender email address is required." },
        400,
        corsHeaders
      );
    }

    const requestedRecipient = stripCrlf(
      payload.destination_email ||
        payload.target_email ||
        payload.recipient_email ||
        payload.to_email ||
        context.env.COMPANY_EMAIL ||
        COMPANY_EMAIL,
      254
    ).toLowerCase();

    if (!ALLOWED_RECIPIENT_EMAILS.has(requestedRecipient)) {
      return jsonResponse(
        { success: false, error: "Destination email is not authorized." },
        400,
        corsHeaders
      );
    }

    const formType = stripCrlf(payload.form_type || "General Lead", 100);
    const subject = stripCrlf(payload.subject || `Inquiry from ${senderName}: ${formType}`, 180);
    const phone = stripCrlf(payload.phone || "Not provided", 40);
    const companyName = stripCrlf(payload.company_name || "N/A", 120);
    const productOrService = stripCrlf(payload.product || payload.service || "N/A", 160);
    const messageContent = String(
      payload.message || payload.comments || payload.description || "No message provided"
    ).slice(0, 5000);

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

    const safeHtml = `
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

    const attachments: ResendAttachment[] = [];
    const rawResumeBase64 =
      typeof payload.resume_base64 === "string" && payload.resume_base64.length > 0
        ? payload.resume_base64
        : typeof payload.resume_url_or_data === "string" &&
            payload.resume_url_or_data.startsWith("data:")
          ? payload.resume_url_or_data
          : "";

    if (rawResumeBase64) {
      const cleanBase64 = rawResumeBase64.includes(",")
        ? rawResumeBase64.split(",")[1]
        : rawResumeBase64;
      if (estimateBase64Bytes(cleanBase64) > MAX_ATTACHMENT_BYTES) {
        return jsonResponse(
          { success: false, error: "Resume attachment exceeds 10MB limit." },
          400,
          corsHeaders
        );
      }
      attachments.push({
        filename: sanitizeFilename(payload.resume_file_name, "Resume.pdf"),
        content: cleanBase64,
      });
    }

    const fromEmail =
      context.env.RESEND_FROM_EMAIL || "Inzovate Web System <noreply@inzovate-technologies.com>";

    const result = await sendViaResend(apiKey, {
      from: fromEmail,
      to: [requestedRecipient],
      reply_to: rawUserEmail,
      subject,
      text: plainText,
      html: safeHtml,
      ...(attachments.length > 0 ? { attachments } : {}),
    });

    if (result.error) {
      console.error("Resend dispatch failure:", result.error);
      return jsonResponse({ success: false, error: "Failed to dispatch email." }, 502, corsHeaders);
    }

    return jsonResponse({ success: true, messageId: result.id }, 200, corsHeaders);
  } catch (err) {
    console.error("Cloudflare send-email error:", err);
    return jsonResponse({ success: false, error: "Failed to process inquiry email." }, 500, corsHeaders);
  }
}
