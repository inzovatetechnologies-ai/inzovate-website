import { useState } from "react";
import { Link } from "react-router-dom";
import {
  GraduationCap,
  Award,
  CheckCircle2,
  ArrowRight,
  Calendar,
  Users,
  FileDown,
  ShieldCheck,
  Sparkles,
  Building2,
  Briefcase,
  BookOpen,
} from "lucide-react";
import SEO from "../components/SEO";
import DemoModal from "../components/DemoModal";
import { INTERNSHIP_TRACKS } from "../data/internshipData";
import { downloadInternshipBrochurePDF } from "../utils/brochureGenerator";

const BATCH_COHORTS = [
  {
    name: "Winter Fast-Track Cohort",
    dates: "Starts Jan 5, 2027",
    mode: "On-Site (Bhavani / Coimbatore / Salem) & Hybrid",
    durations: "15 Days / 1 Month",
    badge: "Filling Fast",
  },
  {
    name: "Final Year Capstone & Spring Batch",
    dates: "Starts Feb 2, 2027",
    mode: "Live Project Mentorship + Corporate Certification",
    durations: "1 Month / 3 Months / 6 Months",
    badge: "Academic Credit Ready",
  },
];

const PROGRAM_PILLARS = [
  {
    title: "1. Industry Skill Training",
    desc: "Learn production frameworks (React, TypeScript, Node.js, Python, AWS, UI/UX, HR & BDE) directly from active engineers—not outdated textbook slides.",
    icon: BookOpen,
  },
  {
    title: "2. Live Corporate Project",
    desc: "Work on real-world modules (ERP, CRM, Billing, AI workflows) with Git repositories, code reviews, and weekly mentor sprints.",
    icon: Briefcase,
  },
  {
    title: "3. Verified Certification & Placement Prep",
    desc: "Graduate with a QR/ID-verifiable Corporate Internship Certificate, resume portfolio audit, and mock technical/HR interviews.",
    icon: Award,
  },
];

export default function Internships() {
  const [filter, setFilter] = useState<"All" | "Technical" | "HR & Business">("All");
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedRole, setSelectedRole] = useState("Internship: Full-Stack Web Development Intern");

  const openModal = (roleTitle: string) => {
    setSelectedRole(roleTitle);
    setModalOpen(true);
  };

  const filteredTracks = INTERNSHIP_TRACKS.filter(
    (t) => filter === "All" || t.category === filter
  );

  return (
    <main className="bg-[#F8FAFC] text-slate-900 min-h-screen pt-20 pb-20">
      <SEO
        title="Corporate Internships & Tech Training Courses in Tamil Nadu | Inzovate Technologies"
        description="Join Inzovate Technologies Corporate Internship & Training Program across Bhavani, Coimbatore, Salem, Erode & Namakkal. 21 Technical, HR & BDE tracks with live projects and verified certificates."
        canonicalUrl="https://inzovate-technologies.com/internships"
        breadcrumbs={[
          { name: "Home", url: "/" },
          { name: "Internships & Courses", url: "/internships" },
        ]}
      />

      {/* Hero Section */}
      <section className="max-w-[1440px] mx-auto px-6 lg:px-12 pt-8 pb-14">
        <div className="max-w-4xl">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-emerald-200 bg-emerald-50 text-emerald-700 text-[11px] font-extrabold tracking-widest uppercase mb-6">
            <GraduationCap size={14} />
            <span>CORPORATE INTERNSHIPS &amp; CAREER ACCELERATOR</span>
          </div>

          <h1
            className="text-4xl sm:text-5xl lg:text-6xl font-black text-slate-900 tracking-tight leading-tight mb-6"
            style={{ fontFamily: "var(--font-heading)" }}
          >
            Hands-On Corporate Internships &amp;{" "}
            <span className="bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-600 bg-clip-text text-transparent">
              Industry Training
            </span>
          </h1>

          <p className="text-slate-600 text-base sm:text-lg lg:text-xl leading-relaxed mb-8 max-w-3xl">
            Bridge the gap between college classrooms and real IT companies. Gain live project mentorship across 21 Technical, HR, and Business tracks in Coimbatore, Bhavani, Erode, Salem, Namakkal &amp; Hybrid mode—with university-compliant logbooks and verified certification.
          </p>

          <div className="flex flex-wrap gap-4 items-center">
            <button
              type="button"
              onClick={() => openModal("Internship: Full-Stack Web Development Intern")}
              className="px-8 py-4 rounded-full bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-sm shadow-lg shadow-blue-500/25 hover:scale-105 transition-all flex items-center gap-2 cursor-pointer"
            >
              <span>Apply for Next Batch</span>
              <ArrowRight size={16} />
            </button>

            <button
              type="button"
              onClick={downloadInternshipBrochurePDF}
              className="px-7 py-4 rounded-full border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 font-bold text-sm flex items-center gap-2 cursor-pointer transition-colors"
            >
              <FileDown size={16} className="text-blue-600" />
              <span>Download Syllabus Brochure (PDF)</span>
            </button>

            <Link
              to="/verify-certificate"
              className="px-6 py-4 rounded-full border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold text-sm flex items-center gap-2 transition-colors"
            >
              <ShieldCheck size={16} />
              <span>Verify Certificate</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Upcoming Batch Dates & 3-in-1 Pillars */}
      <section className="max-w-[1440px] mx-auto px-6 lg:px-12 mb-16">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
          {BATCH_COHORTS.map((b) => (
            <div
              key={b.name}
              className="p-6 sm:p-8 rounded-[24px] bg-white border border-blue-200 shadow-sm flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-center justify-between gap-3 mb-3">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-700 bg-blue-50 px-3 py-1 rounded-full">
                    <Calendar size={13} /> {b.dates}
                  </span>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full">
                    {b.badge}
                  </span>
                </div>
                <h2 className="text-xl font-bold text-slate-900 mb-1" style={{ fontFamily: "var(--font-heading)" }}>
                  {b.name}
                </h2>
                <p className="text-sm text-slate-600">{b.mode} • Duration: {b.durations}</p>
              </div>
              <button
                type="button"
                onClick={() => openModal(`Internship: ${b.name}`)}
                className="inline-flex items-center gap-2 text-xs font-extrabold text-blue-600 hover:text-blue-700 cursor-pointer"
              >
                <span>Reserve Your Seat</span>
                <ArrowRight size={14} />
              </button>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {PROGRAM_PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div key={pillar.title} className="p-7 rounded-[24px] bg-white border border-slate-200 shadow-sm">
                <div className="w-12 h-12 rounded-2xl bg-blue-50 border border-blue-100 text-blue-600 flex items-center justify-center mb-4">
                  <Icon size={22} />
                </div>
                <h3 className="text-lg font-bold text-slate-900 mb-2">{pillar.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{pillar.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 21 Tracks Grid */}
      <section className="max-w-[1440px] mx-auto px-6 lg:px-12 mb-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-2" style={{ fontFamily: "var(--font-heading)" }}>
              21 Industry-Aligned Internship &amp; Course Tracks
            </h2>
            <p className="text-sm text-slate-600">
              Open for Engineering, Arts &amp; Science, MCA, MBA, and Fresh Graduates. Group benefits available for 3+ students joining together.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {(["All", "Technical", "HR & Business"] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setFilter(tab)}
                className={`px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer ${
                  filter === tab
                    ? "bg-blue-600 text-white shadow-sm"
                    : "bg-white border border-slate-200 text-slate-700 hover:border-blue-300"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredTracks.map((track) => {
            const Icon = track.icon;
            return (
              <div
                key={track.title}
                className="p-6 rounded-[22px] bg-white border border-slate-200 hover:border-blue-300 hover:shadow-lg transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                      <Icon size={20} />
                    </div>
                    <span className={`px-3 py-1 rounded-full text-[11px] font-bold border ${track.badgeColor}`}>
                      {track.durations}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 mb-2">{track.title}</h3>
                  <p className="text-xs font-semibold text-blue-700 mb-2">{track.skills}</p>
                  <p className="text-xs text-slate-500 mb-5">Eligibility: {track.eligibility}</p>
                </div>

                <button
                  type="button"
                  onClick={() => openModal(`Internship: ${track.title}`)}
                  className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-blue-600 text-white text-xs font-bold transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <span>Apply Now</span>
                  <ArrowRight size={14} />
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Campus Ambassador & College MoU Banner */}
      <section className="max-w-[1440px] mx-auto px-6 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="p-8 rounded-[28px] bg-gradient-to-br from-slate-900 to-blue-950 text-white flex flex-col justify-between">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-cyan-300 mb-3">
                <Sparkles size={14} /> Student Campus Ambassador Program
              </div>
              <h2 className="text-2xl font-bold mb-3" style={{ fontFamily: "var(--font-heading)" }}>
                Lead Inzovate Tech Communities on Your Campus
              </h2>
              <p className="text-sm text-slate-300 leading-relaxed mb-5">
                Represent Inzovate Technologies at your college, coordinate peer cohorts (group referrals of 5+ classmates qualify for 100% fee waiver benefits), and earn a Leadership Appreciation Certificate.
              </p>
              <ul className="space-y-2 text-xs text-slate-200 mb-6">
                <li className="flex items-center gap-2"><CheckCircle2 size={15} className="text-emerald-400" /> Priority interview &amp; mentorship access</li>
                <li className="flex items-center gap-2"><CheckCircle2 size={15} className="text-emerald-400" /> Group scholarship &amp; ambassador rewards</li>
              </ul>
            </div>
            <button
              type="button"
              onClick={() => openModal("Internship: Campus Ambassador Program")}
              className="self-start px-6 py-3 rounded-full bg-white text-slate-900 font-bold text-xs hover:bg-cyan-50 transition-colors cursor-pointer"
            >
              Apply as Campus Ambassador
            </button>
          </div>

          <div className="p-8 rounded-[28px] bg-white border border-slate-200 shadow-sm flex flex-col justify-between">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-blue-700 mb-3">
                <Building2 size={14} /> For Colleges, HoDs &amp; Placement Cells
              </div>
              <h2 className="text-2xl font-bold text-slate-900 mb-3" style={{ fontFamily: "var(--font-heading)" }}>
                Free Campus Workshops, MoUs &amp; Industrial Visits
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed mb-5">
                We partner with Engineering and Arts &amp; Science institutions across Tamil Nadu for 1-day free hands-on workshops, semester MoUs, academic credit internships, and industrial visits to our Bhavani, Coimbatore &amp; Salem offices.
              </p>
              <ul className="space-y-2 text-xs text-slate-700 mb-6">
                <li className="flex items-center gap-2"><Users size={15} className="text-blue-600" /> Structured daily attendance &amp; evaluation rubrics</li>
                <li className="flex items-center gap-2"><Award size={15} className="text-blue-600" /> NAAC / NBA / Autonomous university-compliant certificates</li>
              </ul>
            </div>
            <button
              type="button"
              onClick={() => openModal("Academic MoU / College Internship Enquiry")}
              className="self-start px-6 py-3 rounded-full bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs transition-colors cursor-pointer"
            >
              Request College Workshop / MoU
            </button>
          </div>
        </div>
      </section>

      <DemoModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        defaultProduct={selectedRole}
        isJobApplication={true}
      />
    </main>
  );
}
