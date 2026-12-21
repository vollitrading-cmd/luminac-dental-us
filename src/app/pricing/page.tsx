import type { Metadata } from "next";
import Link from "next/link";
import { Info, Calendar, ArrowRight } from "lucide-react";
import { getDb, getClinicSettings, type Service } from "@/lib/db";

export function generateMetadata(): Metadata {
  const settings = getClinicSettings();
  return {
    title: `Dental Pricing & Estimates | ${settings.clinic_name}`,
    description: `Transparent USD pricing ranges for dental cleanings, whitening, implants, crowns, and Invisalign at ${settings.clinic_name} in ${settings.city}, ${settings.state}.`,
    alternates: { canonical: "/pricing" },
  };
}

export default function PricingPage() {
  const db = getDb();
  const services = db
    .prepare("SELECT * FROM services ORDER BY sort_order ASC")
    .all() as Service[];

  const categories = Array.from(new Set(services.map((s) => s.category)));

  return (
    <div className="bg-white py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mb-10">
          <span className="text-xs font-bold uppercase tracking-widest text-[#2878C7]">
            Transparent Pricing
          </span>
          <h1 className="text-4xl sm:text-5xl font-bold text-[#10243A] mt-2">
            Dental Services & Indicative Pricing
          </h1>
          <p className="text-slate-600 mt-4 text-lg">
            We believe in clear, upfront financial communication. Below are
            indicative US pricing ranges in USD, editable by our practice
            administrator.
          </p>
        </div>

        {/* Disclaimer Banner */}
        <div className="rounded-2xl bg-[#EAF4FC] border border-[#2878C7]/20 p-5 mb-12 flex items-start gap-3.5">
          <Info className="w-5 h-5 text-[#2878C7] shrink-0 mt-0.5" />
          <p className="text-sm text-[#10243A] leading-relaxed">
            <strong>Important Estimate Notice:</strong> All prices shown are
            indicative estimates in USD. Actual treatment costs depend on
            clinical complexity, selected materials, diagnostic findings, and
            your individual dental insurance coverage. We do not guarantee
            insurance coverage or final treatment costs prior to an in-person
            examination.
          </p>
        </div>

        <div className="space-y-12">
          {categories.map((cat) => (
            <section
              key={cat}
              className="rounded-3xl border border-slate-200 overflow-hidden bg-white shadow-2xs"
            >
              <div className="bg-[#F5F7FA] px-6 py-4 border-b border-slate-200">
                <h2 className="text-lg font-bold text-[#10243A]">{cat}</h2>
              </div>
              <div className="divide-y divide-slate-100">
                {services
                  .filter((s) => s.category === cat)
                  .map((s) => (
                    <div
                      key={s.id}
                      className="px-6 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/60 transition-colors"
                    >
                      <div className="space-y-1">
                        <Link
                          href={`/services/${s.slug}`}
                          className="font-bold text-[#10243A] hover:text-[#2878C7] transition-colors inline-flex items-center gap-1.5"
                        >
                          <span>{s.name}</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                        <p className="text-xs text-slate-500">
                          {s.short_description}
                        </p>
                      </div>
                      <div className="flex items-center justify-between sm:justify-end gap-6 shrink-0">
                        <div className="text-left sm:text-right">
                          <span className="text-[11px] uppercase tracking-wider text-slate-400 block">
                            Indicative Range
                          </span>
                          <span className="text-base font-bold text-[#10243A]">
                            ${s.price_from.toLocaleString()} – $
                            {s.price_to.toLocaleString()}
                          </span>
                        </div>
                        <Link
                          href={`/book?service=${s.slug}`}
                          className="px-4 py-2 rounded-full text-xs font-semibold text-white bg-[#2878C7] hover:bg-[#1e63a8] transition-colors"
                        >
                          Book
                        </Link>
                      </div>
                    </div>
                  ))}
              </div>
            </section>
          ))}
        </div>

        <div className="mt-14 rounded-3xl bg-[#10243A] text-white p-8 sm:p-12 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2 text-center md:text-left">
            <h2 className="text-2xl sm:text-3xl font-bold">
              Need a Personalized Treatment Quote?
            </h2>
            <p className="text-slate-300 text-sm max-w-xl">
              Schedule a consultation or contact our front desk for a tailored
              breakdown based on your goals and insurance plan.
            </p>
          </div>
          <Link
            href="/contact"
            className="inline-flex items-center gap-2 px-7 py-4 rounded-full text-sm font-semibold text-white bg-[#2878C7] hover:bg-[#1e63a8] transition-colors shrink-0"
          >
            <Calendar className="w-4 h-4" />
            <span>Request a Personalized Quote</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
