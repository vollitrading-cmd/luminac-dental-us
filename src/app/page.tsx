import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  Calendar,
  Phone,
  ShieldCheck,
  Sparkles,
  HeartHandshake,
  Clock,
  CheckCircle2,
  Star,
  Cpu,
  DollarSign,
} from "lucide-react";
import {
  getDb,
  getClinicSettings,
  type Service,
  type Dentist,
  type Testimonial,
} from "@/lib/db";
import ServiceIcon from "@/components/ServiceIcon";
import Reveal from "@/components/Reveal";

export default function HomePage() {
  const db = getDb();
  const settings = getClinicSettings();
  const services = db
    .prepare("SELECT * FROM services ORDER BY sort_order ASC")
    .all() as Service[];
  const dentists = db.prepare("SELECT * FROM dentists ORDER BY id ASC").all() as Dentist[];
  const testimonials = db
    .prepare("SELECT * FROM testimonials WHERE published = 1 ORDER BY id ASC")
    .all() as Testimonial[];

  const popularPricing = services.filter((s) =>
    [
      "dental-cleaning-and-examination",
      "teeth-whitening",
      "dental-fillings",
      "dental-crowns",
      "invisalign",
      "dental-implants",
    ].includes(s.slug)
  );

  const telHref = `tel:${settings.phone.replace(/[^+\d]/g, "")}`;

  return (
    <div className="overflow-x-hidden">
      {/* HERO SECTION */}
      <section className="relative bg-gradient-to-b from-[#EAF4FC]/70 via-white to-white pt-10 pb-16 lg:pt-16 lg:pb-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6 space-y-6">
              <div className="animate-fade-in-up inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#EAF4FC] text-[#2878C7] text-xs font-semibold tracking-wide uppercase">
                <span className="w-2 h-2 rounded-full bg-teal-500 animate-pulse" />
                Accepting New Patients in {settings.city}, {settings.state}
              </div>

              <h1 className="animate-fade-in-up text-4xl sm:text-5xl lg:text-[3.5rem] font-bold text-[#10243A] leading-[1.12]">
                {settings.hero_headline}
              </h1>

              <p className="animate-fade-in-up-delay-1 text-lg text-slate-600 leading-relaxed max-w-xl">
                {settings.hero_subheadline}
              </p>

              <div className="animate-fade-in-up-delay-2 flex flex-col sm:flex-row gap-4 pt-2">
                <Link
                  href="/book"
                  className="inline-flex items-center justify-center gap-2.5 px-7 py-4 rounded-full text-base font-semibold text-white bg-[#2878C7] hover:bg-[#1e63a8] shadow-md hover:shadow-lg transition-all"
                >
                  <Calendar className="w-5 h-5" />
                  <span>Book Your Appointment</span>
                </Link>
                <Link
                  href="/services"
                  className="inline-flex items-center justify-center gap-2 px-7 py-4 rounded-full text-base font-semibold text-[#10243A] bg-white border border-slate-200 hover:border-[#2878C7] hover:text-[#2878C7] transition-all"
                >
                  <span>Explore Our Services</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6 relative">
              <div className="relative rounded-3xl overflow-hidden shadow-2xl border border-slate-100 aspect-[16/11] group">
                <Image
                  src="/images/hero-dental-clinic.jpg"
                  alt={`Modern dental suite at ${settings.clinic_name} in ${settings.city}, ${settings.state}`}
                  fill
                  priority
                  className="object-cover group-hover:scale-[1.03] transition-transform duration-700"
                />
              </div>
              {/* Floating Accent Card */}
              <div className="hidden sm:flex animate-gentle-float absolute -bottom-6 -left-6 bg-white/95 backdrop-blur-md p-4 rounded-2xl shadow-xl border border-slate-100 items-center gap-3.5">
                <div className="w-11 h-11 rounded-xl bg-[#EAF4FC] flex items-center justify-center text-[#2878C7]">
                  <Clock className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    Same-Day Care
                  </p>
                  <p className="text-sm font-bold text-[#10243A]">
                    Online Booking Available
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* TRUST STRIP */}
          <div className="mt-16 lg:mt-20 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                icon: ShieldCheck,
                title: "Experienced Dental Professionals",
                desc: "Dedicated clinicians committed to gentle care.",
              },
              {
                icon: Cpu,
                title: "Modern Dental Technology",
                desc: "3D digital imaging & low-radiation diagnostics.",
              },
              {
                icon: HeartHandshake,
                title: "Personalized Patient Care",
                desc: "Tailored treatment plans with zero pressure.",
              },
              {
                icon: Calendar,
                title: "Convenient Appointments",
                desc: "Easy online scheduling & same-day emergencies.",
              },
            ].map((item) => (
              <div
                key={item.title}
                className="flex items-start gap-3.5 p-5 rounded-2xl bg-[#F5F7FA] border border-slate-100"
              >
                <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center text-[#2878C7] shadow-xs shrink-0">
                  <item.icon className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-[#10243A]">
                    {item.title}
                  </h2>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SERVICES SECTION */}
      <section id="services" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="text-center max-w-2xl mx-auto mb-14">
              <span className="text-xs font-bold uppercase tracking-widest text-[#2878C7]">
                Comprehensive Care
              </span>
              <h2 className="text-3xl sm:text-4xl font-bold text-[#10243A] mt-2">
                Complete Dental Services Under One Roof
              </h2>
              <p className="text-slate-600 mt-3 text-base">
                From routine preventive cleanings to advanced dental implants
                and Invisalign, we deliver care tailored to your comfort.
              </p>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {services.map((service) => (
              <div
                key={service.id}
                className="group rounded-2xl bg-white border border-slate-200/80 p-6 shadow-xs hover:shadow-lg hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 rounded-xl bg-[#EAF4FC] text-[#2878C7] flex items-center justify-center group-hover:bg-[#2878C7] group-hover:text-white transition-colors">
                      <ServiceIcon name={service.icon_name} className="w-6 h-6" />
                    </div>
                    <span className="text-xs font-semibold text-slate-500 bg-[#F5F7FA] px-3 py-1 rounded-full">
                      {service.category}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-[#10243A] group-hover:text-[#2878C7] transition-colors">
                    {service.name}
                  </h3>
                  <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                    {service.short_description}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                  <Link
                    href={`/services/${service.slug}`}
                    className="inline-flex items-center gap-1 text-sm font-semibold text-[#10243A] hover:text-[#2878C7] transition-colors"
                  >
                    <span>Learn More</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link
                    href={`/book?service=${service.slug}`}
                    className="inline-flex items-center justify-center px-4 py-2 rounded-full text-xs font-semibold text-white bg-[#2878C7] hover:bg-[#1e63a8] transition-colors"
                  >
                    Book Now
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* WHY CHOOSE US */}
      <section className="py-20 bg-[#F5F7FA]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6">
              <Reveal>
                <div className="relative rounded-3xl overflow-hidden shadow-xl aspect-[4/3] group">
                  <Image
                    src="/images/modern-dental-suite.jpg"
                    alt="Advanced digital dental treatment suite"
                    fill
                    className="object-cover group-hover:scale-[1.03] transition-transform duration-700"
                  />
                </div>
              </Reveal>
            </div>

            <div className="lg:col-span-6 space-y-6">
              <Reveal>
                <span className="text-xs font-bold uppercase tracking-widest text-[#2878C7]">
                  Why Choose {settings.clinic_name}
                </span>
                <h2 className="text-3xl sm:text-4xl font-bold text-[#10243A] mt-2">
                  Dentistry Designed Around Your Comfort & Trust
                </h2>
                <p className="text-slate-600 mt-3 leading-relaxed">
                  We combine clinical precision with a calm, hospitality-inspired
                  atmosphere so every visit feels unhurried, transparent, and
                  reassuring.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4">
                  {[
                    "Experienced and caring dentists",
                    "Advanced dental technology",
                    "Comfortable treatment environment",
                    "Transparent pricing",
                    "Personalized treatment plans",
                    "Convenient online booking",
                  ].map((point) => (
                    <div
                      key={point}
                      className="flex items-start gap-3 bg-white p-4 rounded-xl border border-slate-100 shadow-2xs"
                    >
                      <CheckCircle2 className="w-5 h-5 text-teal-500 shrink-0 mt-0.5" />
                      <span className="text-sm font-semibold text-[#10243A]">
                        {point}
                      </span>
                    </div>
                  ))}
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {/* MEET OUR DENTISTS */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-[#2878C7]">
                  Our Clinical Team
                </span>
                <h2 className="text-3xl sm:text-4xl font-bold text-[#10243A] mt-2">
                  Meet Our Dentists
                </h2>
                <p className="text-slate-600 mt-2 max-w-xl">
                  Compassionate, skilled clinicians dedicated to your long-term
                  oral health. (Profiles below are editable in the Admin
                  Dashboard.)
                </p>
              </div>
              <Link
                href="/dentists"
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#2878C7] hover:underline"
              >
                <span>View Full Team</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {dentists.map((dentist) => (
              <div
                key={dentist.id}
                className="rounded-3xl bg-[#F5F7FA] border border-slate-200/70 p-6 sm:p-8 flex flex-col sm:flex-row gap-6 items-start hover:shadow-md transition-shadow"
              >
                <div className="relative w-28 h-28 sm:w-36 sm:h-36 rounded-2xl overflow-hidden shrink-0 bg-white border border-slate-200">
                  <Image
                    src={dentist.image_url}
                    alt={dentist.name}
                    fill
                    className="object-cover"
                  />
                </div>
                <div className="space-y-2">
                  <span className="inline-block text-xs font-semibold text-[#2878C7] bg-[#EAF4FC] px-3 py-1 rounded-full">
                    {dentist.specialty}
                  </span>
                  <h3 className="text-xl font-bold text-[#10243A]">
                    {dentist.name}
                  </h3>
                  <p className="text-xs font-medium text-slate-500">
                    {dentist.qualifications} • {dentist.experience_years}+ Years
                    Experience
                  </p>
                  <p className="text-sm text-slate-600 leading-relaxed pt-1">
                    {dentist.bio}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PATIENT TESTIMONIALS (SAMPLE CONTENT) */}
      <section className="py-20 bg-[#EAF4FC]/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="text-center max-w-2xl mx-auto mb-12">
              <span className="text-xs font-bold uppercase tracking-widest text-[#2878C7]">
                Patient Stories
              </span>
              <h2 className="text-3xl sm:text-4xl font-bold text-[#10243A] mt-2">
                What Our Patients Say
              </h2>
              <p className="text-xs text-slate-500 mt-2">
                Note: Below are clearly marked sample testimonials for
                demonstration. Replace with verified patient reviews in the
                Admin Dashboard before launch.
              </p>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((t) => (
              <div
                key={t.id}
                className="bg-white rounded-2xl p-6 shadow-xs border border-slate-100 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center gap-1 text-amber-400 mb-4">
                    {Array.from({ length: t.rating }).map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-current" />
                    ))}
                  </div>
                  <p className="text-slate-700 text-sm leading-relaxed italic">
                    &ldquo;{t.quote}&rdquo;
                  </p>
                </div>
                <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-sm font-bold text-[#10243A]">
                    {t.patient_first_name}
                  </span>
                  {t.is_sample === 1 && (
                    <span className="text-[11px] font-medium text-slate-400 bg-slate-100 px-2 py-0.5 rounded">
                      Sample Review
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PRICING PREVIEW */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-[#2878C7]">
                  Transparent Estimates
                </span>
                <h2 className="text-3xl sm:text-4xl font-bold text-[#10243A] mt-2">
                  Popular Procedures & Starting Prices
                </h2>
                <p className="text-slate-600 mt-2 max-w-2xl text-sm">
                  Indicative US pricing ranges. Actual costs depend on
                  treatment complexity, materials, and your dental insurance
                  benefits.
                </p>
              </div>
              <Link
                href="/pricing"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-semibold text-[#10243A] bg-[#EAF4FC] hover:bg-[#d8ecfa] transition-colors shrink-0"
              >
                <DollarSign className="w-4 h-4 text-[#2878C7]" />
                <span>View Full Pricing</span>
              </Link>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {popularPricing.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl border border-slate-200 p-6 flex items-center justify-between gap-4 hover:border-[#2878C7]/50 transition-colors"
              >
                <div>
                  <h3 className="font-bold text-[#10243A]">{item.name}</h3>
                  <p className="text-xs text-slate-500 mt-1">
                    Est. {item.duration_minutes} mins
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <span className="text-xs text-slate-500 block">
                    Starting from
                  </span>
                  <span className="text-xl font-bold text-[#2878C7]">
                    ${item.price_from.toLocaleString()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FINAL HOMEPAGE CTA */}
      <section className="py-20 bg-[#10243A] text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
          <Sparkles className="w-8 h-8 text-teal-400 mx-auto" />
          <h2 className="text-3xl sm:text-5xl font-bold leading-tight">
            {settings.cta_headline}
          </h2>
          <p className="text-lg text-slate-300 max-w-2xl mx-auto">
            {settings.cta_subheadline}
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <Link
              href="/book"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 rounded-full text-base font-semibold text-white bg-[#2878C7] hover:bg-[#1e63a8] shadow-lg transition-all"
            >
              <Calendar className="w-5 h-5" />
              <span>Schedule Your Visit</span>
            </Link>
            <a
              href={telHref}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 rounded-full text-base font-semibold text-white bg-white/10 hover:bg-white/20 border border-white/20 transition-all"
            >
              <Phone className="w-5 h-5" />
              <span>Call Our Office</span>
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
