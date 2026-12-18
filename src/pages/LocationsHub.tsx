import { useRef } from "react";
import { Link } from "react-router-dom";
import { useInView } from "framer-motion";
import { MapPin, ArrowRight, Building2, Globe, Sparkles } from "lucide-react";
import SEO from "../components/SEO";
import { LOCATION_DATA } from "../data/locationData";

export default function LocationsHub() {
  const targetSlugs = ["bhavani", "coimbatore", "tiruchengode", "salem"];
  const locationsList = targetSlugs
    .map((slug) => LOCATION_DATA[slug])
    .filter(Boolean);

  const regionalHubSlugs = [
    "erode",
    "namakkal",
    "chennai",
    "tiruppur",
    "madurai",
    "trichy",
    "karur",
    "hosur",
    "vellore",
    "tirunelveli",
    "thanjavur",
    "dindigul",
  ];
  const regionalLocationsList = regionalHubSlugs
    .map((slug) => LOCATION_DATA[slug])
    .filter(Boolean);

  const gridRef = useRef<HTMLElement>(null);
  const gridInView = useInView(gridRef, { once: true, amount: 0.05 });

  const summaryRef = useRef<HTMLElement>(null);
  const summaryInView = useInView(summaryRef, { once: true, amount: 0.05 });

  return (
    <main className="bg-[#F8FAFC] text-slate-900 min-h-screen pt-16 sm:pt-20 pb-16 overflow-hidden">
      <SEO
        title="Best IT & Software Development Company Locations Across Tamil Nadu & India | Inzovate"
        description="Inzovate Technologies Private Limited operates offices in Bhavani, Coimbatore, Salem, and Tiruchengode • Namakkal • Komarapalayam—serving all 38 districts of Tamil Nadu and pan-India enterprises."
        canonicalUrl="https://inzovate-technologies.com/locations"
        breadcrumbs={[
          { name: "Home", url: "/" },
          { name: "Locations", url: "/locations" },
        ]}
      />

      <div className="sh-spacer" />

      {/* Hero Section with sh-spacer entrance animation */}
      <section className="relative max-w-[1440px] mx-auto px-6 lg:px-12 mb-20 z-10">
        <div className="text-center max-w-3xl mx-auto home-banner-animate animate">
          <div className="fade-left">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-blue-200 bg-blue-50/80 mb-6 shadow-xs">
              <span className="w-2 h-2 rounded-full bg-blue-600 animate-pulse" />
              <span className="text-[11px] font-extrabold uppercase tracking-[0.22em] text-blue-700 font-mono">
                REGIONAL HUBS &amp; OFFICES
              </span>
            </div>
          </div>

          <div className="fade-right delay-1">
            <h1
              className="text-4xl sm:text-5xl lg:text-6xl font-black text-slate-900 tracking-tight leading-tight mb-6"
              style={{ fontFamily: "var(--font-heading)" }}
            >
              Serving Businesses Across{" "}
              <span className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 bg-clip-text text-transparent">
                Tamil Nadu
              </span>
            </h1>
          </div>

          <div className="fade-left delay-2">
            <p className="text-slate-600 text-base sm:text-lg leading-relaxed">
              INZOVATE TECHNOLOGIES PRIVATE LIMITED maintains corporate offices and service hubs in Bhavani, Tiruchengode • Namakkal • Komarapalayam, and Salem.
            </p>
          </div>
        </div>
      </section>

      {/* Grid of Locations with about-journey__timeline animation & transition */}
      <section
        ref={gridRef}
        className={`max-w-[1440px] mx-auto px-6 lg:px-12 z-10 homewhatweboxbg whatareyou-animate ${
          gridInView ? "animate" : ""
        }`}
        style={{ userSelect: "none" }}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {locationsList.map((loc, idx) => (
            <Link
              key={loc.slug}
              to={`/locations/${loc.slug}`}
              className={`${
                idx % 2 === 0 ? "fade-left" : "fade-right"
              } delay-${Math.min(idx + 1, 6)} group p-8 rounded-[24px] border border-slate-200 bg-white hover:border-blue-400/60 hover:shadow-xl hover:-translate-y-2 transition-all duration-300 flex flex-col justify-between shadow-sm cursor-pointer`}
            >
              <div>
                <div className="flex items-center justify-between mb-6">
                  <div className="w-12 h-12 rounded-2xl bg-blue-50 border border-blue-100 text-blue-600 flex items-center justify-center group-hover:scale-110 transition-transform">
                    <MapPin size={24} />
                  </div>
                  {loc.priority === 1 && (
                    <span className="px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-[10px] font-bold tracking-wider uppercase">
                      Headquarters
                    </span>
                  )}
                </div>

                <h2
                  className="text-2xl font-bold text-slate-900 mb-3 group-hover:text-blue-600 transition-colors"
                  style={{ fontFamily: "var(--font-heading)" }}
                >
                  {loc.cityName}
                </h2>

                <p className="text-slate-600 text-sm leading-relaxed mb-6">
                  {loc.intro}
                </p>
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-blue-600 group-hover:text-blue-700">
                <span>View {loc.cityName} Services</span>
                <ArrowRight size={16} className="group-hover:translate-x-1.5 transition-transform text-blue-600" />
              </div>
            </Link>
          ))}
        </div>

        {/* Pan-India & All 38 Tamil Nadu Districts Pillar Cards */}
        <div className="mt-16 grid grid-cols-1 md:grid-cols-2 gap-8">
          <Link
            to="/locations/tamil-nadu"
            className="group p-8 rounded-[24px] border border-blue-200 bg-gradient-to-br from-blue-50/80 via-white to-indigo-50/60 hover:border-blue-400 hover:shadow-xl transition-all duration-300 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-11 h-11 rounded-2xl bg-blue-600 text-white flex items-center justify-center">
                  <Sparkles size={20} />
                </div>
                <span className="text-xs font-extrabold uppercase tracking-wider text-blue-700">State-Wide Coverage</span>
              </div>
              <h2 className="text-2xl font-bold text-slate-900 mb-2 group-hover:text-blue-600 transition-colors" style={{ fontFamily: "var(--font-heading)" }}>
                All 38 Districts of Tamil Nadu
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed mb-6">
                Custom ERP, CRM, HRMS payroll, GST billing, and web applications serving manufacturers, exporters, hospitals, and colleges across every district in Tamil Nadu.
              </p>
            </div>
            <div className="pt-4 border-t border-blue-100 flex items-center justify-between text-xs font-bold text-blue-700">
              <span>Explore All 38 Tamil Nadu Districts</span>
              <ArrowRight size={16} className="group-hover:translate-x-1.5 transition-transform" />
            </div>
          </Link>

          <Link
            to="/locations/india"
            className="group p-8 rounded-[24px] border border-indigo-200 bg-gradient-to-br from-indigo-50/80 via-white to-slate-50 hover:border-indigo-400 hover:shadow-xl transition-all duration-300 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-11 h-11 rounded-2xl bg-indigo-600 text-white flex items-center justify-center">
                  <Globe size={20} />
                </div>
                <span className="text-xs font-extrabold uppercase tracking-wider text-indigo-700">Pan-India Delivery</span>
              </div>
              <h2 className="text-2xl font-bold text-slate-900 mb-2 group-hover:text-indigo-600 transition-colors" style={{ fontFamily: "var(--font-heading)" }}>
                Enterprise Software Across India
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed mb-6">
                Serving fast-growing businesses across Chennai, Bengaluru, Hyderabad, Mumbai, Pune, Delhi NCR, and Kochi with scalable cloud &amp; SaaS systems.
              </p>
            </div>
            <div className="pt-4 border-t border-indigo-100 flex items-center justify-between text-xs font-bold text-indigo-700">
              <span>Explore Pan-India Solutions</span>
              <ArrowRight size={16} className="group-hover:translate-x-1.5 transition-transform" />
            </div>
          </Link>
        </div>

        {/* Regional District Service Hubs */}
        <div className="mt-16">
          <div className="mb-8">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-2" style={{ fontFamily: "var(--font-heading)" }}>
              Major District Delivery Hubs
            </h2>
            <p className="text-sm text-slate-600">
              Dedicated custom ERP, CRM, payroll, web, and AWS cloud solutions tailored for major Tamil Nadu industrial centers.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {regionalLocationsList.map((loc) => (
              <Link
                key={loc.slug}
                to={`/locations/${loc.slug}`}
                className="group p-6 rounded-[20px] border border-slate-200 bg-white hover:border-blue-400/60 hover:shadow-lg hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center gap-2.5 mb-3">
                    <MapPin size={18} className="text-blue-600 flex-shrink-0" />
                    <h3 className="text-base font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                      {loc.cityName}
                    </h3>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed line-clamp-3 mb-4">
                    {loc.metaDescription}
                  </p>
                </div>
                <div className="flex items-center justify-between text-[11px] font-bold text-blue-600">
                  <span>View {loc.cityName}</span>
                  <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Corporate Summary & Trust with image-hover-content animation & transition */}
      <section
        ref={summaryRef}
        className={`max-w-[1440px] mx-auto px-6 lg:px-12 mt-24 careers-animate ${
          summaryInView ? "animate" : ""
        }`}
      >
        <div className="image-hover-content services-cta-banner relative rounded-[30px] lg:rounded-[36px] border border-slate-200 bg-white text-center max-w-4xl mx-auto shadow-sm hover:shadow-2xl hover:border-blue-300 hover:-translate-y-1 transition-all duration-300 overflow-hidden group p-8 sm:p-12">
          {/* Subtle ambient corner glows matching image-hover-content CTA cards */}
          <div className="absolute -top-24 -right-24 w-64 h-64 bg-blue-100/40 rounded-full blur-3xl pointer-events-none group-hover:scale-110 group-hover:bg-blue-100/60 transition-all duration-700" />
          <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-indigo-100/40 rounded-full blur-3xl pointer-events-none group-hover:scale-110 group-hover:bg-indigo-100/60 transition-all duration-700" />

          <div className="relative z-10">
            <div className="fade-down careers-delay-1 flex justify-center mb-5">
              <div className="w-16 h-16 rounded-2xl bg-blue-50 border border-blue-100 text-blue-600 flex items-center justify-center group-hover:scale-110 transition-transform duration-300 shadow-xs">
                <Building2 size={36} className="text-blue-600" />
              </div>
            </div>

            <h2
              className="fade-left careers-delay-2 text-2xl sm:text-3xl font-bold text-slate-900 mb-3 tracking-tight"
              style={{ fontFamily: "var(--font-heading)" }}
            >
              INZOVATE TECHNOLOGIES PRIVATE LIMITED
            </h2>

            <p className="fade-left careers-delay-3 text-slate-600 text-sm sm:text-base leading-relaxed max-w-2xl mx-auto mb-6">
              We deliver enterprise software development, modern web applications, mobile apps, AWS cloud consulting, and business automation across Tamil Nadu.
            </p>

            <div className="fade-left careers-delay-3 flex flex-wrap justify-center gap-4 text-xs font-semibold text-slate-600 pt-3 border-t border-slate-100">
              <Link to="/contact" className="hover:text-blue-600 transition-colors">Contact Corporate Office</Link>
              <span className="text-slate-300">•</span>
              <Link to="/services" className="hover:text-blue-600 transition-colors">Explore All Services</Link>
              <span className="text-slate-300">•</span>
              <Link to="/strategic-partnerships" className="hover:text-blue-600 transition-colors">Technology Partners</Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
