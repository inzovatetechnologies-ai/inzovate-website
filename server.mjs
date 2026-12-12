import express from "express";
import cors from "cors";
import nodemailer from "nodemailer";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __serverDir = path.dirname(fileURLToPath(import.meta.url));

// Load .env variables cleanly if present without external dependency
try {
  const envPath = path.join(__serverDir, ".env");
  if (fs.existsSync(envPath)) {
    const rawEnv = fs.readFileSync(envPath, "utf8");
    for (const line of rawEnv.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const eqIdx = trimmed.indexOf("=");
      if (eqIdx <= 0) continue;
      const key = trimmed.slice(0, eqIdx).trim();
      let val = trimmed.slice(eqIdx + 1).trim();
      if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
        val = val.slice(1, -1);
      }
      if (!(key in process.env)) {
        process.env[key] = val;
      }
    }
  }
} catch (envErr) {
  console.warn("Could not read local .env file:", envErr.message);
}

const app = express();
app.disable("x-powered-by");
const PORT = Number(process.env.SMTP_PORT) || 5000;

// Security headers for Express API responses
app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "SAMEORIGIN");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  next();
});

const ALLOWED_ORIGINS = new Set([
  "https://inzovate-technologies.com",
  "https://www.inzovate-technologies.com",
  "http://localhost:3000",
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  ...(process.env.FRONTEND_URL ? [process.env.FRONTEND_URL] : []),
]);

app.use(
  cors({
    origin(origin, callback) {
      if (
        !origin ||
        ALLOWED_ORIGINS.has(origin) ||
        /^https:\/\/[a-z0-9-]+\.inzovate-website\.pages\.dev$/i.test(origin)
      ) {
        return callback(null, true);
      }
      return callback(new Error("Origin not allowed by CORS policy"));
    },
    methods: ["GET", "POST", "OPTIONS"],
    allowedHeaders: ["Content-Type"],
  })
);

app.use(express.json({ limit: "15mb" }));
app.use(express.urlencoded({ extended: true, limit: "15mb" }));

// ── Security Helpers, Rate Limiting & Authoritative Plan Catalog ─────────────
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;
const RATE_LIMIT_MAX_REQUESTS = 15;
const rateLimitStore = new Map();

function emailRateLimiter(req, res, next) {
  const ip =
    (typeof req.headers["cf-connecting-ip"] === "string" && req.headers["cf-connecting-ip"]) ||
    (typeof req.headers["x-forwarded-for"] === "string" && req.headers["x-forwarded-for"].split(",")[0].trim()) ||
    req.ip ||
    "unknown";

  const now = Date.now();
  const entry = rateLimitStore.get(ip);
  if (!entry || now > entry.resetAt) {
    rateLimitStore.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
  } else {
    entry.count += 1;
    if (entry.count > RATE_LIMIT_MAX_REQUESTS) {
      return res.status(429).json({
        success: false,
        error: "Too many requests. Please try again in a few minutes.",
      });
    }
  }

  // Prevent unbounded map growth
  if (rateLimitStore.size > 5000) {
    for (const [k, v] of rateLimitStore.entries()) {
      if (now > v.resetAt) rateLimitStore.delete(k);
    }
  }
  return next();
}

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function stripCrlf(value, maxLen = 250) {
  return String(value ?? "")
    .replace(/[\r\n\0]+/g, " ")
    .trim()
    .slice(0, maxLen);
}

function isValidEmail(email) {
  if (typeof email !== "string") return false;
  const trimmed = email.trim();
  if (trimmed.length === 0 || trimmed.length > 254 || /[\r\n]/.test(trimmed)) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed);
}

const ALLOWED_ATTACHMENT_EXTS = new Set([".pdf", ".doc", ".docx", ".png", ".jpg", ".jpeg"]);
const MAX_ATTACHMENT_BYTES = 10 * 1024 * 1024;

function sanitizeFilename(name, fallback = "Attachment.pdf") {
  const base = path.basename(String(name || fallback)).replace(/[^a-zA-Z0-9._-]/g, "_");
  const ext = path.extname(base).toLowerCase();
  if (!ALLOWED_ATTACHMENT_EXTS.has(ext)) {
    return fallback;
  }
  return base.slice(0, 120) || fallback;
}

const COMPANY_SMTP_USER = process.env.COMPANY_SMTP_USER || "inzovatetechnologies@gmail.com";
const COMPANY_SMTP_PASS = process.env.COMPANY_SMTP_PASS || "";
const SYSTEM_SMTP_USER = process.env.SYSTEM_SMTP_USER || "inzovatetech@gmail.com";
const SYSTEM_SMTP_PASS = process.env.SYSTEM_SMTP_PASS || "";

const ALLOWED_RECIPIENT_EMAILS = new Set([
  COMPANY_SMTP_USER.toLowerCase(),
  SYSTEM_SMTP_USER.toLowerCase(),
  "inzovatetechnologies@gmail.com",
  "inzovatetech@gmail.com",
]);

const PLAN_CATALOG = {
  starter: { name: "Starter", monthlyPrice: 800, yearlyPrice: Math.round(800 * 12 * 0.8), trialDays: 30 },
  professional: { name: "Professional", monthlyPrice: 1400, yearlyPrice: Math.round(1400 * 12 * 0.8), trialDays: 15 },
  enterprise: { name: "Enterprise", monthlyPrice: 2400, yearlyPrice: Math.round(2400 * 12 * 0.8), trialDays: 7 },
};

// ── SMTP Transporters (Credentials loaded strictly from environment variables) ──
const companyTransporter = COMPANY_SMTP_PASS
  ? nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: COMPANY_SMTP_USER,
        pass: COMPANY_SMTP_PASS,
      },
    })
  : null;

const websiteTransporter = SYSTEM_SMTP_PASS
  ? nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: SYSTEM_SMTP_USER,
        pass: SYSTEM_SMTP_PASS,
      },
    })
  : null;

if (!companyTransporter || !websiteTransporter) {
  console.warn("⚠️ SMTP credentials not fully configured in environment variables (COMPANY_SMTP_PASS / SYSTEM_SMTP_PASS). Email dispatch endpoints will require .env configuration.");
}

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", service: "Inzovate SMTP Service" });
});

// ── Backend SEO Keywords Endpoints ──────────────────────────────────────────
let cachedSeoData = null;

function loadSeoKeywords() {
  if (!cachedSeoData) {
    try {
      const filePath = path.join(__serverDir, "seo-keywords.json");
      const raw = fs.readFileSync(filePath, "utf-8");
      const categorized = JSON.parse(raw);
      const allList = Array.from(new Set(Object.values(categorized).flat()));
      cachedSeoData = {
        totalKeywords: allList.length,
        categories: Object.keys(categorized),
        categorized,
        keywords: allList,
      };
    } catch (err) {
      console.error("Failed to read seo-keywords.json:", err);
      cachedSeoData = { totalKeywords: 0, categories: [], categorized: {}, keywords: [] };
    }
  }
  return cachedSeoData;
}

app.get(["/api/seo-keywords", "/api/seo/keywords"], (req, res) => {
  const data = loadSeoKeywords();
  const { category } = req.query;
  if (category && data.categorized[category]) {
    return res.json({
      success: true,
      category,
      count: data.categorized[category].length,
      keywords: data.categorized[category],
    });
  }
  res.json({
    success: true,
    totalCount: data.totalKeywords,
    categories: data.categories,
    keywords: data.keywords,
    categorized: data.categorized,
  });
});

app.get("/api/seo/categories", (req, res) => {
  const data = loadSeoKeywords();
  res.json({
    success: true,
    categories: data.categories,
    totalKeywords: data.totalKeywords,
  });
});

// ── Backend Blog Metadata Endpoints ─────────────────────────────────────────
const BLOGS_DATA = [
  {
    id: "10-essential-crm-features-2026",
    slug: "10-essential-crm-features-every-growing-business-needs-in-2026",
    title: "10 Essential CRM Features Every Growing Business Needs in 2026",
    metaTitle: "10 Essential CRM Features Every Growing Business Needs in 2026 | Inzovate",
    metaDescription:
      "Explore the 10 essential CRM features every growing business needs in 2026. Learn how lead tracking, sales pipelines, workflow automation, and custom CRM systems drive growth.",
    urlSlug: "10-essential-crm-features-every-growing-business-needs-in-2026",
    date: "October 16 2026",
    image: "/10-essential-crm-features-2026.jpg",
    primaryFocusKeyword: "10 essential CRM features every growing business needs in 2026",
    secondaryKeywords: [
      "CRM software for small businesses",
      "customer relationship management",
      "sales pipeline management",
      "CRM automation",
      "centralized customer database",
      "CRM reporting and analytics",
      "CRM email integration",
      "CRM task management",
      "custom CRM solutions"
    ],
    longTailKeywords: [
      "essential CRM features for growing businesses",
      "best CRM features for small business growth",
      "how CRM automation improves sales in 2026",
      "sales pipeline tracking for growing companies"
    ]
  },
  {
    id: "crm-for-service-based-businesses",
    slug: "crm-for-service-based-businesses",
    title: "CRM for Service-Based Businesses: A Complete Guide",
    metaTitle: "CRM for Service-Based Businesses: Complete Guide",
    metaDescription:
      "Discover how CRM software helps service-based businesses manage leads, automate sales, improve customer relationships and grow revenue.",
    urlSlug: "crm-for-service-based-businesses",
    date: "October 30 2026",
    image: "/crm-service-based-businesses.jpg",
    primaryFocusKeyword: "CRM for service-based businesses",
    secondaryKeywords: [
      "CRM software for service businesses",
      "Customer relationship management software",
      "CRM solutions for small businesses",
      "CRM implementation services",
      "CRM automation for businesses",
      "Sales pipeline management software",
      "Lead management software",
      "Customer management system",
      "CRM customization services",
      "Business process automation"
    ],
    longTailKeywords: [
      "Best CRM software for service-based companies",
      "How CRM helps service-based businesses grow",
      "Benefits of CRM software for small businesses",
      "How to automate customer management using CRM"
    ]
  }
];

app.get(["/api/blogs", "/api/blog/metadata"], (req, res) => {
  res.json({
    success: true,
    count: BLOGS_DATA.length,
    blogs: BLOGS_DATA
  });
});

app.get("/api/blogs/:slug", (req, res) => {
  const blog = BLOGS_DATA.find((b) => b.slug === req.params.slug || b.id === req.params.slug);
  if (!blog) {
    return res.status(404).json({ success: false, error: "Blog not found" });
  }
  res.json({ success: true, blog });
});

// ── Send Free Trial & Pricing Direct Emails Endpoint ─────────────────────────
app.post("/api/send-trial-emails", emailRateLimiter, async (req, res) => {
  try {
    if (!companyTransporter && !websiteTransporter) {
      return res.status(503).json({
        success: false,
        error: "Email service is not configured on the server.",
      });
    }

    const {
      customer,
      receipt,
      pdfBase64,
      pdfFilename,
    } = req.body || {};

    if (!customer || typeof customer !== "object" || !isValidEmail(customer.email)) {
      return res.status(400).json({ success: false, error: "Valid customer details are required." });
    }

    const rawPlanId = String(customer.planId || "professional").toLowerCase().trim();
    const authoritativePlan = PLAN_CATALOG[rawPlanId];
    if (!authoritativePlan) {
      return res.status(400).json({ success: false, error: "Invalid subscription plan selected." });
    }

    const requestedPrice = Number(customer.planPrice);
    if (
      customer.planPrice !== undefined &&
      requestedPrice !== authoritativePlan.monthlyPrice &&
      requestedPrice !== authoritativePlan.yearlyPrice
    ) {
      return res.status(400).json({ success: false, error: "Invalid plan pricing parameter." });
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

    const mandateId = stripCrlf(receipt?.mandateId || `MND-${Date.now().toString(36).toUpperCase()}`, 64);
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
    const cleanPdfName = sanitizeFilename(
      pdfFilename || `Inzovate_Receipt_${mandateId}.pdf`,
      `Inzovate_Receipt_${mandateId}.pdf`
    );
    const finalPdfName = cleanPdfName.toLowerCase().endsWith(".pdf") ? cleanPdfName : `${cleanPdfName}.pdf`;
    const safePdfFilename = escapeHtml(finalPdfName);
    const formattedPrice = Number(planPrice).toLocaleString("en-IN");

    // Prepare PDF Attachment if provided (bounded to 5MB)
    const attachments = [];
    if (typeof pdfBase64 === "string" && pdfBase64.length > 0) {
      const cleanPdfBase64 = pdfBase64.includes(",") ? pdfBase64.split(",")[1] : pdfBase64;
      const pdfBuf = Buffer.from(cleanPdfBase64, "base64");
      if (pdfBuf.length > 5 * 1024 * 1024) {
        return res.status(400).json({ success: false, error: "PDF attachment exceeds 5MB limit." });
      }
      attachments.push({
        filename: finalPdfName,
        content: pdfBuf,
        contentType: "application/pdf",
      });
    }

    // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    // EMAIL 1: Company Mail -> Customer Mail (Confirmation & 24-hr Access & PDF)
    // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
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
Within 24 hours, our provisioning team will configure your dedicated workspace and dispatch your login credentials to this email address (${customerEmail}).

RENEWAL REMINDER:
An automated reminder notification will be dispatched 3 days prior to renewal on ${reminderDate}. You may modify or cancel your subscription at any time with zero penalty.

Your official digital receipt (${finalPdfName}) is attached to this email.

If you have any questions or require custom onboarding support, please contact us at inzovatetechnologies@gmail.com or visit www.inzovate-technologies.com.

Warm regards,
Inzovate Technologies Private Limited
Enterprise Software & Cloud CRM Solutions
Tamil Nadu, India
    `.trim();

    const customerHtml = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Welcome to Inzovate Technologies</title>
</head>
<body style="margin: 0; padding: 0; background-color: #f4f6f8; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #1e293b;">
  <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #f4f6f8; padding: 24px 12px;">
    <tr>
      <td align="center">
        <table width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width: 600px; background-color: #ffffff; border-radius: 8px; overflow: hidden; border: 1px solid #e2e8f0; box-shadow: 0 4px 12px rgba(0,0,0,0.05);">
          
          <!-- Header -->
          <tr>
            <td style="background-color: #0f172a; padding: 28px 24px; text-align: center;">
              <h1 style="margin: 0; color: #f8fafc; font-size: 22px; font-weight: 700; letter-spacing: 0.5px;">INZOVATE TECHNOLOGIES</h1>
              <p style="margin: 4px 0 0 0; color: #94a3b8; font-size: 12px; letter-spacing: 1px; text-transform: uppercase;">Enterprise Cloud CRM &amp; Automation</p>
            </td>
          </tr>

          <!-- Body Content -->
          <tr>
            <td style="padding: 32px 28px;">
              <h2 style="margin: 0 0 16px 0; color: #0f172a; font-size: 18px; font-weight: 600;">Welcome, ${safeFullName}</h2>
              <p style="margin: 0 0 20px 0; font-size: 14px; line-height: 1.6; color: #475569;">
                Thank you for choosing Inzovate Technologies. Your registration for the <strong>${safePlanName} Plan (${trialDays}-Day Free Trial)</strong> has been successfully authorized and confirmed.
              </p>

              <!-- Access Guarantee Box -->
              <div style="background-color: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 6px; padding: 16px; margin-bottom: 24px;">
                <h3 style="margin: 0 0 6px 0; color: #166534; font-size: 14px; font-weight: 600;">Dedicated Access Provisioning</h3>
                <p style="margin: 0; font-size: 13px; line-height: 1.5; color: #15803d;">
                  Our enterprise provisioning team is preparing your workspace. Within 24 hours, you will receive your admin login credentials and direct access to your ${safePlanName} CRM suite.
                </p>
              </div>

              <!-- Subscription Table -->
              <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; margin-bottom: 24px;">
                <tr>
                  <td colspan="2" style="padding: 12px 16px; border-bottom: 1px solid #e2e8f0; font-size: 13px; font-weight: 600; color: #0f172a; text-transform: uppercase; letter-spacing: 0.5px;">
                    Subscription Details
                  </td>
                </tr>
                <tr>
                  <td style="padding: 10px 16px; border-bottom: 1px solid #f1f5f9; font-size: 13px; color: #64748b;">Customer Name:</td>
                  <td style="padding: 10px 16px; border-bottom: 1px solid #f1f5f9; font-size: 13px; font-weight: 600; color: #0f172a; text-align: right;">${safeFullName}</td>
                </tr>
                <tr>
                  <td style="padding: 10px 16px; border-bottom: 1px solid #f1f5f9; font-size: 13px; color: #64748b;">Customer Email:</td>
                  <td style="padding: 10px 16px; border-bottom: 1px solid #f1f5f9; font-size: 13px; color: #0f172a; text-align: right;">${safeCustomerEmail}</td>
                </tr>
                <tr>
                  <td style="padding: 10px 16px; border-bottom: 1px solid #f1f5f9; font-size: 13px; color: #64748b;">Subscription Plan:</td>
                  <td style="padding: 10px 16px; border-bottom: 1px solid #f1f5f9; font-size: 13px; font-weight: 600; color: #0f172a; text-align: right;">${safePlanName}</td>
                </tr>
                <tr>
                  <td style="padding: 10px 16px; border-bottom: 1px solid #f1f5f9; font-size: 13px; color: #64748b;">Complimentary Trial:</td>
                  <td style="padding: 10px 16px; border-bottom: 1px solid #f1f5f9; font-size: 13px; font-weight: 600; color: #16a34a; text-align: right;">${trialDays} Days</td>
                </tr>
                <tr>
                  <td style="padding: 10px 16px; border-bottom: 1px solid #f1f5f9; font-size: 13px; color: #64748b;">Charged Today:</td>
                  <td style="padding: 10px 16px; border-bottom: 1px solid #f1f5f9; font-size: 13px; font-weight: 600; color: #16a34a; text-align: right;">₹0.00</td>
                </tr>
                <tr>
                  <td style="padding: 10px 16px; border-bottom: 1px solid #f1f5f9; font-size: 13px; color: #64748b;">First Renewal Date:</td>
                  <td style="padding: 10px 16px; border-bottom: 1px solid #f1f5f9; font-size: 13px; color: #0f172a; text-align: right;">${safeTrialEndDate}</td>
                </tr>
                <tr>
                  <td style="padding: 10px 16px; border-bottom: 1px solid #f1f5f9; font-size: 13px; color: #64748b;">Recurring Rate:</td>
                  <td style="padding: 10px 16px; border-bottom: 1px solid #f1f5f9; font-size: 13px; color: #0f172a; text-align: right;">₹${formattedPrice}/user/month</td>
                </tr>
                <tr>
                  <td style="padding: 10px 16px; border-bottom: 1px solid #f1f5f9; font-size: 13px; color: #64748b;">Mandate ID:</td>
                  <td style="padding: 10px 16px; border-bottom: 1px solid #f1f5f9; font-size: 12px; font-family: monospace; color: #475569; text-align: right;">${safeMandateId}</td>
                </tr>
                <tr>
                  <td style="padding: 10px 16px; font-size: 13px; color: #64748b;">Payment Rail:</td>
                  <td style="padding: 10px 16px; font-size: 13px; color: #0f172a; text-align: right;">${safePaymentMethod}</td>
                </tr>
              </table>

              <!-- Notice -->
              <p style="margin: 0 0 20px 0; font-size: 12px; line-height: 1.5; color: #64748b;">
                <strong>Renewal Reminder Notice:</strong> An automated reminder will be emailed to you 3 days prior to renewal (${safeReminderDate}). You may cancel or modify your subscription at any time without penalty.
              </p>

              <p style="margin: 0 0 24px 0; font-size: 12px; line-height: 1.5; color: #64748b;">
                Your official PDF receipt is attached to this email.
              </p>

              <!-- Footer Signature -->
              <div style="border-top: 1px solid #e2e8f0; padding-top: 18px; margin-top: 20px; font-size: 12px; color: #94a3b8; line-height: 1.6;">
                <p style="margin: 0 0 4px 0; font-weight: 600; color: #475569;">Inzovate Technologies Team</p>
                <p style="margin: 0;">Website: <a href="https://inzovate-technologies.com" style="color: #2563eb; text-decoration: none;">www.inzovate-technologies.com</a> | Email: <a href="mailto:inzovatetechnologies@gmail.com" style="color: #2563eb; text-decoration: none;">inzovatetechnologies@gmail.com</a></p>
              </div>

            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
    `.trim();

    const customerMailOptions = {
      from: `"Inzovate Technologies" <${COMPANY_SMTP_USER}>`,
      to: customerEmail,
      replyTo: COMPANY_SMTP_USER,
      subject: stripCrlf(`Welcome to Inzovate Technologies - ${planName} Plan Registration (${mandateId})`, 180),
      text: customerPlainText,
      html: customerHtml,
      headers: {
        "X-Mailer": "Inzovate Mail Engine",
        "X-Priority": "3",
        "List-Unsubscribe": `<mailto:${COMPANY_SMTP_USER}?subject=unsubscribe>`,
      },
      attachments,
    };

    // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    // EMAIL 2: Company Mail -> Company Mail (Internal Notification & PDF)
    // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    const companyPlainText = `
NEW SUBSCRIPTION REGISTRATION

A new customer has completed trial registration on the website.

CLIENT PROFILE:
- Full Name: ${fullName}
- Email: ${customerEmail}
- Phone: ${countryCode} ${phone}
- Selected Plan: ${planName} Plan
- Trial Duration: ${trialDays} Days
- First Renewal Date: ${trialEndDate}
- Recurring Debit: ₹${formattedPrice}/month

MANDATE DETAILS:
- Mandate ID: ${mandateId}
- NPCI UMRN: ${umrn}
- Amount Paid Today: ₹0.00
- Payment Method: ${paymentMethod}

ACTION REQUIRED:
Please create and dispatch the workspace credentials to ${customerEmail} within 24 hours.
    `.trim();

    const companyHtml = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>New Subscription Alert</title>
</head>
<body style="margin: 0; padding: 0; background-color: #f8fafc; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #0f172a;">
  <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #f8fafc; padding: 24px 12px;">
    <tr>
      <td align="center">
        <table width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width: 600px; background-color: #ffffff; border-radius: 8px; overflow: hidden; border: 1px solid #e2e8f0; box-shadow: 0 4px 12px rgba(0,0,0,0.05);">
          
          <!-- Header -->
          <tr>
            <td style="background-color: #1e293b; padding: 20px 24px;">
              <h2 style="margin: 0; color: #ffffff; font-size: 16px; font-weight: 600;">NEW SUBSCRIPTION REGISTRATION</h2>
              <p style="margin: 4px 0 0 0; color: #94a3b8; font-size: 12px;">Inzovate System Notification</p>
            </td>
          </tr>

          <!-- Content -->
          <tr>
            <td style="padding: 24px;">
              
              <div style="background-color: #f8fafc; border-left: 4px solid #3b82f6; padding: 14px; margin-bottom: 20px; border-radius: 0 4px 4px 0;">
                <h3 style="margin: 0 0 10px 0; font-size: 14px; color: #1e293b;">Client Information</h3>
                <p style="margin: 3px 0; font-size: 13px; color: #334155;"><strong>Name:</strong> ${safeFullName}</p>
                <p style="margin: 3px 0; font-size: 13px; color: #334155;"><strong>Email:</strong> <a href="mailto:${safeCustomerEmail}" style="color: #2563eb;">${safeCustomerEmail}</a></p>
                <p style="margin: 3px 0; font-size: 13px; color: #334155;"><strong>Phone:</strong> ${safePhone}</p>
                <p style="margin: 3px 0; font-size: 13px; color: #334155;"><strong>Plan:</strong> ${safePlanName} (${trialDays} Days Complimentary)</p>
                <p style="margin: 3px 0; font-size: 13px; color: #334155;"><strong>Renewal Date:</strong> ${safeTrialEndDate}</p>
                <p style="margin: 3px 0; font-size: 13px; color: #334155;"><strong>Monthly Debit:</strong> ₹${formattedPrice}/month</p>
              </div>

              <div style="background-color: #f8fafc; border-left: 4px solid #10b981; padding: 14px; margin-bottom: 20px; border-radius: 0 4px 4px 0;">
                <h3 style="margin: 0 0 10px 0; font-size: 14px; color: #1e293b;">Mandate &amp; Receipt Info</h3>
                <p style="margin: 3px 0; font-size: 13px; color: #334155;"><strong>Mandate ID:</strong> <code>${safeMandateId}</code></p>
                <p style="margin: 3px 0; font-size: 13px; color: #334155;"><strong>UMRN:</strong> <code>${safeUmrn}</code></p>
                <p style="margin: 3px 0; font-size: 13px; color: #334155;"><strong>Amount Charged:</strong> ₹0.00</p>
                <p style="margin: 3px 0; font-size: 13px; color: #334155;"><strong>Payment Rail:</strong> ${safePaymentMethod}</p>
                <p style="margin: 3px 0; font-size: 13px; color: #334155;"><strong>PDF Attachment:</strong> ${safePdfFilename}</p>
              </div>

              <div style="background-color: #eff6ff; border: 1px solid #bfdbfe; border-radius: 6px; padding: 12px; font-size: 13px; color: #1e40af;">
                <strong>Action Required:</strong> Please provision workspace credentials and dispatch them to <strong>${safeCustomerEmail}</strong> within 24 hours.
              </div>

            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
    `.trim();

    const companyMailOptions = {
      from: `"Inzovate Web System" <${SYSTEM_SMTP_USER}>`,
      to: COMPANY_SMTP_USER,
      replyTo: customerEmail,
      subject: stripCrlf(`New Subscription Registered: ${fullName} - ${planName} Plan (${mandateId})`, 180),
      text: companyPlainText,
      html: companyHtml,
      headers: {
        "X-Mailer": "Inzovate Mail Engine",
        "X-Priority": "3",
      },
      attachments,
    };

    // 1. Customer Confirmation: Sent via companyTransporter
    let customerResult = null;
    if (companyTransporter) {
      try {
        customerResult = await companyTransporter.sendMail(customerMailOptions);
        console.log("✅ Customer confirmation email SENT via companyTransporter:", customerResult.messageId);
      } catch (cErr) {
        console.error("Customer email error:", cErr.message);
      }
    }

    // 2. Company Alert: Sent via websiteTransporter (with companyTransporter fallback)
    let companyResult = null;
    if (websiteTransporter) {
      try {
        companyResult = await websiteTransporter.sendMail(companyMailOptions);
        console.log("✅ Company notification email SENT via websiteTransporter:", companyResult.messageId);
      } catch (wErr) {
        console.warn("websiteTransporter notification failed, trying companyTransporter fallback...", wErr.message);
        if (companyTransporter) {
          try {
            const fallbackOptions = {
              ...companyMailOptions,
              from: `"Inzovate Web System" <${COMPANY_SMTP_USER}>`,
            };
            companyResult = await companyTransporter.sendMail(fallbackOptions);
            console.log("✅ Company notification email SENT via fallback companyTransporter:", companyResult.messageId);
          } catch (fbErr) {
            console.error("Company email fallback error:", fbErr.message);
          }
        }
      }
    } else if (companyTransporter) {
      try {
        const fallbackOptions = {
          ...companyMailOptions,
          from: `"Inzovate Web System" <${COMPANY_SMTP_USER}>`,
        };
        companyResult = await companyTransporter.sendMail(fallbackOptions);
      } catch (fbErr) {
        console.error("Company email fallback error:", fbErr.message);
      }
    }

    return res.json({
      success: true,
      customerEmailSent: !!customerResult?.messageId,
      customerMessageId: customerResult?.messageId,
      companyEmailSent: !!companyResult?.messageId,
      companyMessageId: companyResult?.messageId,
      mandateId,
    });
  } catch (err) {
    console.error("Error sending SMTP emails:", err);
    return res.status(500).json({ success: false, error: "Failed to process subscription emails." });
  }
});

// General contact form SMTP endpoint
app.post("/api/send-email", emailRateLimiter, async (req, res) => {
  try {
    if (!websiteTransporter && !companyTransporter) {
      return res.status(503).json({
        success: false,
        error: "Email service is not configured on the server.",
      });
    }

    const payload = req.body;
    if (!payload || typeof payload !== "object") {
      return res.status(400).json({ success: false, error: "Invalid request payload." });
    }

    const senderName = stripCrlf(payload.full_name || payload.sender_name || "Website Visitor", 120);
    const rawUserEmail = stripCrlf(payload.email || payload.reply_to || "", 254);
    if (!isValidEmail(rawUserEmail)) {
      return res.status(400).json({ success: false, error: "A valid sender email address is required." });
    }

    const requestedRecipient = stripCrlf(
      payload.destination_email || payload.target_email || payload.recipient_email || payload.to_email || COMPANY_SMTP_USER,
      254
    ).toLowerCase();

    if (!ALLOWED_RECIPIENT_EMAILS.has(requestedRecipient)) {
      return res.status(400).json({ success: false, error: "Destination email is not authorized." });
    }

    const formType = stripCrlf(payload.form_type || "General Lead", 100);
    const phone = stripCrlf(payload.phone || "Not provided", 40);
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
        requestedRecipient === SYSTEM_SMTP_USER.toLowerCase() ||
        requestedRecipient === "inzovatetech@gmail.com" ||
        /\bjob\b|\bcareer\b|\bhiring\b|\bresume\b|\bcandidate\b/i.test(combinedContext));

    let subject;
    let plainText;
    let safeHtml;

    if (isInternship) {
      const roleLabel = cleanRole || "Internship Program";
      subject = stripCrlf(
        payload.subject || `🎓 [INTERNSHIP APPLICATION] ${roleLabel} - ${senderName}`,
        180
      );
      plainText = `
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

      safeHtml = `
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
    } else if (isJob) {
      const roleLabel = cleanRole || "Job Application";
      subject = stripCrlf(
        payload.subject || `💼 [JOB APPLICATION] ${roleLabel} - ${senderName}`,
        180
      );
      plainText = `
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

      safeHtml = `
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
    } else {
      subject = stripCrlf(payload.subject || `Inquiry from ${senderName}: ${formType}`, 180);
      const companyName = stripCrlf(payload.company_name || "N/A", 120);
      const productOrService = stripCrlf(payload.product || payload.service || "N/A", 160);

      plainText = `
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

      safeHtml = `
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
    }

    const attachments = [];
    if (Array.isArray(payload.attachments)) {
      for (const att of payload.attachments.slice(0, 3)) {
        if (!att || typeof att !== "object" || typeof att.content !== "string") continue;
        const buf = Buffer.from(att.content, att.encoding === "base64" ? "base64" : "utf8");
        if (buf.length > MAX_ATTACHMENT_BYTES) {
          return res.status(400).json({ success: false, error: "Attachment exceeds 10MB limit." });
        }
        attachments.push({
          filename: sanitizeFilename(att.filename, "Attachment.pdf"),
          content: buf,
        });
      }
    } else if (typeof payload.resume_base64 === "string" && payload.resume_base64.length > 0) {
      const cleanBase64 = payload.resume_base64.includes(",")
        ? payload.resume_base64.split(",")[1]
        : payload.resume_base64;
      const resumeBuf = Buffer.from(cleanBase64, "base64");
      if (resumeBuf.length > MAX_ATTACHMENT_BYTES) {
        return res.status(400).json({ success: false, error: "Resume attachment exceeds 10MB limit." });
      }
      attachments.push({
        filename: sanitizeFilename(payload.resume_file_name, "Resume.pdf"),
        content: resumeBuf,
      });
    }

    const activeTransporter = websiteTransporter || companyTransporter;
    const fromEmail = websiteTransporter ? SYSTEM_SMTP_USER : COMPANY_SMTP_USER;

    const mailOptions = {
      from: `"Inzovate Web System" <${fromEmail}>`,
      to: requestedRecipient,
      replyTo: rawUserEmail,
      subject,
      text: plainText,
      html: safeHtml,
      headers: {
        "X-Mailer": "Inzovate Mail Engine",
        "X-Priority": "3",
      },
    };

    if (attachments.length > 0) {
      mailOptions.attachments = attachments;
    }

    const info = await activeTransporter.sendMail(mailOptions);
    return res.json({ success: true, messageId: info.messageId });
  } catch (err) {
    console.error("General SMTP Error:", err);
    return res.status(500).json({ success: false, error: "Failed to send inquiry email." });
  }
});

app.listen(PORT, () => {
  console.log(`🚀 Inzovate Direct SMTP Email Server running on port ${PORT}`);
});
