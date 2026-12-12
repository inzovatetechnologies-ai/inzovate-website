import {
  COMPANY_EMAIL,
  MAX_PDF_BYTES,
  PLAN_CATALOG,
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
    const body = (await context.request.json().catch(() => null)) as Record<string, unknown> | null;
    const customer = (body?.customer || null) as Record<string, unknown> | null;
    const receipt = (body?.receipt || null) as Record<string, unknown> | null;

    if (!customer || typeof customer !== "object" || !isValidEmail(customer.email)) {
      return jsonResponse(
        { success: false, error: "Valid customer details are required." },
        400,
        corsHeaders
      );
    }

    const rawPlanId = String(customer.planId || "professional").toLowerCase().trim();
    const authoritativePlan = PLAN_CATALOG[rawPlanId];
    if (!authoritativePlan) {
      return jsonResponse(
        { success: false, error: "Invalid subscription plan selected." },
        400,
        corsHeaders
      );
    }

    const requestedPrice = Number(customer.planPrice);
    if (
      customer.planPrice !== undefined &&
      requestedPrice !== authoritativePlan.monthlyPrice &&
      requestedPrice !== authoritativePlan.yearlyPrice
    ) {
      return jsonResponse(
        { success: false, error: "Invalid plan pricing parameter." },
        400,
        corsHeaders
      );
    }

    const fullName = stripCrlf(customer.fullName || "Customer", 120);
    const customerEmail = stripCrlf(customer.email, 254);
    const phone = stripCrlf(customer.phone || "Not provided", 30);
    const countryCode = stripCrlf(customer.countryCode || "+91", 10);
    const planName = authoritativePlan.name;
    const planPrice =
      requestedPrice === authoritativePlan.yearlyPrice
        ? authoritativePlan.yearlyPrice
        : authoritativePlan.monthlyPrice;
    const trialDays = authoritativePlan.trialDays;

    const mandateId = stripCrlf(
      receipt?.mandateId || `MND-${Date.now().toString(36).toUpperCase()}`,
      64
    );
    const umrn = stripCrlf(receipt?.umrn || `UMRN${Date.now().toString().slice(-8)}`, 64);
    const trialEndDate = stripCrlf(receipt?.trialEndDate || `In ${trialDays} days`, 64);
    const reminderDate = stripCrlf(receipt?.reminderDate || "Before renewal", 64);
    const paymentMethod = stripCrlf(receipt?.paymentMethod || "NPCI UPI AutoPay", 80);

    const safeFullName = escapeHtml(fullName);
    const safeCustomerEmail = escapeHtml(customerEmail);
    const safePhone = escapeHtml(`${countryCode} ${phone}`);
    const safePlanName = escapeHtml(planName);
    const safeTrialEndDate = escapeHtml(trialEndDate);
    const safeReminderDate = escapeHtml(reminderDate);
    const safeMandateId = escapeHtml(mandateId);
    const safeUmrn = escapeHtml(umrn);
    const safePaymentMethod = escapeHtml(paymentMethod);
    const formattedPrice = Number(planPrice).toLocaleString("en-IN");

    const cleanPdfName = sanitizeFilename(
      body?.pdfFilename || `Inzovate_Receipt_${mandateId}.pdf`,
      `Inzovate_Receipt_${mandateId}.pdf`
    );
    const finalPdfName = cleanPdfName.toLowerCase().endsWith(".pdf")
      ? cleanPdfName
      : `${cleanPdfName}.pdf`;
    const safePdfFilename = escapeHtml(finalPdfName);

    const attachments: ResendAttachment[] = [];
    if (typeof body?.pdfBase64 === "string" && body.pdfBase64.length > 0) {
      const cleanPdfBase64 = body.pdfBase64.includes(",")
        ? body.pdfBase64.split(",")[1]
        : body.pdfBase64;
      if (estimateBase64Bytes(cleanPdfBase64) > MAX_PDF_BYTES) {
        return jsonResponse(
          { success: false, error: "PDF attachment exceeds 5MB limit." },
          400,
          corsHeaders
        );
      }
      attachments.push({
        filename: finalPdfName,
        content: cleanPdfBase64,
      });
    }

    const fromEmail =
      context.env.RESEND_FROM_EMAIL || "Inzovate Technologies <noreply@inzovate-technologies.com>";
    const companyTarget = context.env.COMPANY_EMAIL || COMPANY_EMAIL;

    const customerPlainText = `
Dear ${fullName},

Thank you for choosing Inzovate Technologies! Your registration for the ${planName} Plan (${trialDays}-Day Complimentary Trial) has been confirmed successfully.

SUBSCRIPTION SUMMARY:
- Plan: ${planName} Cloud CRM
- Free Trial Period: ${trialDays} Days
- Amount Charged Today: ₹0.00
- First Renewal Date: ${trialEndDate}
- Recurring Rate: ₹${formattedPrice}/user/month
- Mandate Reference ID: ${mandateId}
- NPCI UMRN: ${umrn}
- Payment Method: ${paymentMethod}

ACCESS PROVISIONING:
Within 24 hours, our provisioning team will configure your dedicated workspace and dispatch your login credentials to ${customerEmail}.

Warm regards,
Inzovate Technologies Private Limited
    `.trim();

    const customerHtml = `
<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="margin:0;padding:0;background-color:#f4f6f8;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;color:#1e293b;">
  <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#f4f6f8;padding:24px 12px;">
    <tr><td align="center">
      <table width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;background:#ffffff;border-radius:8px;overflow:hidden;border:1px solid #e2e8f0;">
        <tr><td style="background:#0f172a;padding:28px 24px;text-align:center;">
          <h1 style="margin:0;color:#f8fafc;font-size:22px;font-weight:700;">INZOVATE TECHNOLOGIES</h1>
          <p style="margin:4px 0 0 0;color:#94a3b8;font-size:12px;text-transform:uppercase;">Enterprise Cloud CRM &amp; Automation</p>
        </td></tr>
        <tr><td style="padding:32px 28px;">
          <h2 style="margin:0 0 16px 0;color:#0f172a;font-size:18px;">Welcome, ${safeFullName}</h2>
          <p style="margin:0 0 20px 0;font-size:14px;line-height:1.6;color:#475569;">
            Your registration for the <strong>${safePlanName} Plan (${trialDays}-Day Free Trial)</strong> has been confirmed.
          </p>
          <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:6px;margin-bottom:24px;">
            <tr><td style="padding:10px 16px;border-bottom:1px solid #f1f5f9;font-size:13px;color:#64748b;">Customer Name:</td><td style="padding:10px 16px;border-bottom:1px solid #f1f5f9;font-size:13px;font-weight:600;text-align:right;">${safeFullName}</td></tr>
            <tr><td style="padding:10px 16px;border-bottom:1px solid #f1f5f9;font-size:13px;color:#64748b;">Subscription Plan:</td><td style="padding:10px 16px;border-bottom:1px solid #f1f5f9;font-size:13px;font-weight:600;text-align:right;">${safePlanName} (${trialDays} Days Free)</td></tr>
            <tr><td style="padding:10px 16px;border-bottom:1px solid #f1f5f9;font-size:13px;color:#64748b;">First Renewal Date:</td><td style="padding:10px 16px;border-bottom:1px solid #f1f5f9;font-size:13px;text-align:right;">${safeTrialEndDate}</td></tr>
            <tr><td style="padding:10px 16px;border-bottom:1px solid #f1f5f9;font-size:13px;color:#64748b;">Recurring Rate:</td><td style="padding:10px 16px;border-bottom:1px solid #f1f5f9;font-size:13px;text-align:right;">₹${formattedPrice}/user/month</td></tr>
            <tr><td style="padding:10px 16px;border-bottom:1px solid #f1f5f9;font-size:13px;color:#64748b;">Mandate ID:</td><td style="padding:10px 16px;border-bottom:1px solid #f1f5f9;font-size:12px;font-family:monospace;text-align:right;">${safeMandateId}</td></tr>
            <tr><td style="padding:10px 16px;font-size:13px;color:#64748b;">Payment Rail:</td><td style="padding:10px 16px;font-size:13px;text-align:right;">${safePaymentMethod}</td></tr>
          </table>
          <p style="margin:0 0 16px 0;font-size:12px;color:#64748b;">Renewal reminder will be sent before ${safeReminderDate}.</p>
          <p style="margin:0;font-size:12px;color:#94a3b8;">Inzovate Technologies | www.inzovate-technologies.com</p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>
    `.trim();

    const companyPlainText = `
NEW SUBSCRIPTION REGISTRATION
- Name: ${fullName}
- Email: ${customerEmail}
- Phone: ${countryCode} ${phone}
- Plan: ${planName} (${trialDays} Days Free Trial)
- Renewal Date: ${trialEndDate}
- Recurring Rate: ₹${formattedPrice}/month
- Mandate ID: ${mandateId}
- UMRN: ${umrn}
- Payment Method: ${paymentMethod}
    `.trim();

    const companyHtml = `
<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8"></head>
<body style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;color:#0f172a;background:#f8fafc;padding:20px;">
  <div style="max-width:600px;margin:0 auto;background:#ffffff;border:1px solid #e2e8f0;border-radius:8px;padding:24px;">
    <h2 style="margin:0 0 16px 0;font-size:16px;color:#0f172a;">NEW SUBSCRIPTION REGISTRATION</h2>
    <p style="margin:4px 0;font-size:13px;"><strong>Name:</strong> ${safeFullName}</p>
    <p style="margin:4px 0;font-size:13px;"><strong>Email:</strong> ${safeCustomerEmail}</p>
    <p style="margin:4px 0;font-size:13px;"><strong>Phone:</strong> ${safePhone}</p>
    <p style="margin:4px 0;font-size:13px;"><strong>Plan:</strong> ${safePlanName} (${trialDays} Days Free)</p>
    <p style="margin:4px 0;font-size:13px;"><strong>Renewal Date:</strong> ${safeTrialEndDate}</p>
    <p style="margin:4px 0;font-size:13px;"><strong>Monthly Debit:</strong> ₹${formattedPrice}/month</p>
    <p style="margin:4px 0;font-size:13px;"><strong>Mandate ID:</strong> <code>${safeMandateId}</code></p>
    <p style="margin:4px 0;font-size:13px;"><strong>UMRN:</strong> <code>${safeUmrn}</code></p>
    <p style="margin:4px 0;font-size:13px;"><strong>Payment Rail:</strong> ${safePaymentMethod}</p>
    <p style="margin:4px 0;font-size:13px;"><strong>Receipt PDF:</strong> ${safePdfFilename}</p>
  </div>
</body>
</html>
    `.trim();

    const [customerResult, companyResult] = await Promise.all([
      sendViaResend(apiKey, {
        from: fromEmail,
        to: [customerEmail],
        reply_to: companyTarget,
        subject: stripCrlf(
          `Welcome to Inzovate Technologies - ${planName} Plan Registration (${mandateId})`,
          180
        ),
        text: customerPlainText,
        html: customerHtml,
        ...(attachments.length > 0 ? { attachments } : {}),
      }),
      sendViaResend(apiKey, {
        from: fromEmail,
        to: [companyTarget],
        reply_to: customerEmail,
        subject: stripCrlf(
          `New Subscription Registered: ${fullName} - ${planName} Plan (${mandateId})`,
          180
        ),
        text: companyPlainText,
        html: companyHtml,
        ...(attachments.length > 0 ? { attachments } : {}),
      }),
    ]);

    return jsonResponse(
      {
        success: Boolean(customerResult.id || companyResult.id),
        customerEmailSent: Boolean(customerResult.id),
        customerMessageId: customerResult.id,
        companyEmailSent: Boolean(companyResult.id),
        companyMessageId: companyResult.id,
        mandateId,
      },
      200,
      corsHeaders
    );
  } catch (err) {
    console.error("Cloudflare send-trial-emails error:", err);
    return jsonResponse(
      { success: false, error: "Failed to process subscription emails." },
      500,
      corsHeaders
    );
  }
}
