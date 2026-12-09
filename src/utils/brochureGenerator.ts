import { jsPDF } from "jspdf";

function addHeader(doc: jsPDF, subtitle: string) {
  // Deep royal blue header bar
  doc.setFillColor(23, 70, 162);
  doc.rect(0, 0, 210, 34, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.text("INZOVATE TECHNOLOGIES PRIVATE LIMITED", 14, 15);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(219, 234, 254);
  doc.text(subtitle, 14, 23);
  doc.text("CIN: U62011TZ2025PTC036329  |  inzovate-technologies.com", 14, 29);
}

function addFooter(doc: jsPDF) {
  doc.setDrawColor(226, 232, 240);
  doc.line(14, 276, 196, 276);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(100, 116, 139);
  doc.text(
    "Phone: +91 9342008797  |  Email: inzovatetechnologies@gmail.com  |  https://inzovate-technologies.com",
    14,
    282
  );
  doc.text("Headquarters: Bhavani, Tamil Nadu  |  Regional Hubs: Coimbatore, Tiruchengode, Salem", 14, 287);
}

export function downloadCompanyBrochurePDF() {
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  addHeader(doc, "Corporate Profile — Enterprise Software, AWS Cloud & AI Automation");

  let y = 44;
  doc.setTextColor(15, 23, 42);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.text("About Inzovate Technologies", 14, y);
  y += 6;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(51, 65, 85);
  const aboutLines = doc.splitTextToSize(
    "Inzovate Technologies Private Limited is a corporate software engineering and IT solutions company headquartered in Bhavani, Tamil Nadu. As an AWS Technology Partner and Official Zoho Partner, we help enterprises build, modernize, and scale through custom ERP & CRM platforms, cloud infrastructure, and intelligent automation.",
    182
  );
  doc.text(aboutLines, 14, y);
  y += aboutLines.length * 5 + 6;

  // Flagship Products
  doc.setTextColor(23, 70, 162);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text("Flagship Enterprise Product Suites", 14, y);
  y += 6;

  const products = [
    "• Enterprise ERP: Finance, Multi-Warehouse Inventory, Procurement & Dispatch",
    "• Smart CRM: Lead Capture, Automated Follow-Ups, Sales Pipelines & Zoho Sync",
    "• HRM & Payroll Engine: Biometric Attendance, PF/ESI/TDS Payroll & Appraisals",
    "• GST Billing & Invoicing: Instant GST Invoices, E-Way Bills & GSTR Reports",
    "• Supply Chain (SCM): Vendor Portal, Fleet Dispatch & Demand Forecasting",
    "• Business Intelligence (BI): Real-Time Executive KPI Dashboards",
  ];
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.setTextColor(30, 41, 59);
  products.forEach((p) => {
    doc.text(p, 16, y);
    y += 5.5;
  });

  y += 5;
  doc.setTextColor(23, 70, 162);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text("Core Engineering & Cloud Services", 14, y);
  y += 6;

  const services = [
    "• Custom Web & Enterprise Application Development (React, Next.js, Node.js, Python)",
    "• AWS Cloud Architecture, Migration, Serverless & DevOps CI/CD Pipelines",
    "• Zoho CRM, Zoho Books & Zoho Creator Official Implementation",
    "• AI & Machine Learning Integration, Workflow Automation & Cybersecurity",
    "• Native & Cross-Platform Mobile Apps (Android & iOS) + UI/UX Design",
  ];
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.setTextColor(30, 41, 59);
  services.forEach((s) => {
    doc.text(s, 16, y);
    y += 5.5;
  });

  y += 6;
  doc.setTextColor(23, 70, 162);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text("Operating Locations & Delivery Hubs", 14, y);
  y += 6;

  const locs = [
    "• Bhavani HQ: Rajalakshmi Complex, NH 47, Main Road, near New Bus Stand, Bhavani 638301",
    "• Coimbatore Tech Park: GRAND BRENTON TECH PARK, Peelamedu Main Road, Coimbatore 641028",
    "• Tiruchengode, Namakkal & Komarapalayam Hub: Regional Technology Delivery",
    "• Salem Tech Park: Salem ELCO-SEZ IT Park, Vellakalpatti, Salem 636012",
  ];
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.setTextColor(30, 41, 59);
  locs.forEach((l) => {
    const lines = doc.splitTextToSize(l, 180);
    doc.text(lines, 16, y);
    y += lines.length * 5 + 1.5;
  });

  addFooter(doc);
  doc.save("Inzovate-Technologies-Company-Profile.pdf");
}

export function downloadInternshipBrochurePDF() {
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  addHeader(doc, "Corporate Internship & Academic Immersion Program Brochure");

  let y = 44;
  doc.setTextColor(15, 23, 42);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.text("Program Overview", 14, y);
  y += 6;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(51, 65, 85);
  const overview = doc.splitTextToSize(
    "Inzovate Technologies offers university-compliant Corporate Internships, In-Plant Training (IPT), and Final Year Project Mentorship for engineering, arts & science, and management students across Tamil Nadu.",
    182
  );
  doc.text(overview, 14, y);
  y += overview.length * 5 + 5;

  doc.setTextColor(23, 70, 162);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text("Available Program Durations", 14, y);
  y += 6;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.setTextColor(30, 41, 59);
  doc.text("• 15 Days: In-Plant Training (IPT) & Industry Immersion", 16, y);
  y += 5.5;
  doc.text("• 1 Month / 3 Months: Hands-on Domain Internship & Live Modules", 16, y);
  y += 5.5;
  doc.text("• 6 Months: Final Year Major Project + Enterprise Deployment", 16, y);
  y += 8;

  doc.setTextColor(23, 70, 162);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text("21 Technical, HR & Business Tracks", 14, y);
  y += 6;

  const tracks = [
    "• Web & Full-Stack: React.js, Next.js, Node.js, TypeScript, Python/Django, Java Spring Boot",
    "• Cloud & Security: AWS Cloud & DevOps, Cybersecurity & Ethical Hacking, Software QA",
    "• AI & Data: AI/ML & LLM Automation, Data Analytics & Power BI, Enterprise ERP & Zoho CRM",
    "• Mobile, IoT & Design: React Native/Flutter, Embedded IoT, UI/UX Figma, Graphic & Motion",
    "• Management & Corporate: HR & Talent Acquisition, BDE, Digital Marketing, Operations, Finance",
  ];
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.setTextColor(30, 41, 59);
  tracks.forEach((t) => {
    const lines = doc.splitTextToSize(t, 180);
    doc.text(lines, 16, y);
    y += lines.length * 5 + 1.5;
  });

  y += 5;
  doc.setTextColor(23, 70, 162);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text("Selection Process & Academic Deliverables", 14, y);
  y += 6;

  const process = [
    "1. Online Application -> 2. Skill Screening -> 3. Live Project Mentorship -> 4. Certificate & PPO",
    "• Official Internship Offer Letter & Verified Completion Certificate (/verify-certificate)",
    "• Direct Mentorship by Senior Engineers, Cloud Architects & HR Leads",
    "• Pre-Placement Offer (PPO) opportunities for top-performing candidates",
    "• Academic Desk Email: inzovatetech@gmail.com  |  Apply: https://inzovate-technologies.com/careers",
  ];
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.setTextColor(30, 41, 59);
  process.forEach((p) => {
    const lines = doc.splitTextToSize(p, 180);
    doc.text(lines, 16, y);
    y += lines.length * 5 + 1.5;
  });

  addFooter(doc);
  doc.save("Inzovate-Corporate-Internship-Brochure.pdf");
}
