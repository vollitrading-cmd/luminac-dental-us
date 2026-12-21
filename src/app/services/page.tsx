import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getDb, getClinicSettings, type Service } from "@/lib/db";
import ServiceIcon from "@/components/ServiceIcon";

export function generateMetadata(): Metadata {
  const settings = getClinicSettings();
  return {
    title: `Dental Services | ${settings.clinic_name} in ${settings.city}, ${settings.state}`,
    description: `Explore comprehensive dental services in ${settings.city}, ${settings.state}: general dentistry, cosmetic dentistry, implants, Invisalign, crowns, and emergency dental care.`,
    alternates: { canonical: "/services" },
  };
}

export default function ServicesPage() {
  const db = getDb();
  const services = db
    .prepare("SELECT * FROM services ORDER BY sort_order ASC")
    .all() as Service[];

  const categories = Array.from(new Set(services.map((s) => s.category)));

  return (
    <div className="bg-white py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mb-14">
          <span className="text-xs font-bold uppercase tracking-widest text-[#2878C7]">
            Our Services
          </span>
          <h1 className="text-4xl sm:text-5xl font-bold text-[#10243A] mt-2">
            Comprehensive Dental Care for Every Stage of Life
          </h1>
          <p className="text-slate-600 mt-4 text-lg">
            Select any treatment below to learn about the procedure, estimated
            visit duration, and indicative pricing.
          </p>
        </div>

        <div className="space-y-16">
          {categories.map((cat) => (
            <section key={cat}>
              <h2 className="text-2xl font-bold text-[#10243A] pb-3 border-b border-slate-200 mb-6">
                {cat}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {services
                  .filter((s) => s.category === cat)
                  .map((service) => (
                    <div
                      key={service.id}
                      className="rounded-2xl border border-slate-200 p-6 hover:shadow-md hover:-translate-y-0.5 transition-all flex flex-col justify-between bg-white"
                    >
                      <div>
                        <div className="w-11 h-11 rounded-xl bg-[#EAF4FC] text-[#2878C7] flex items-center justify-center mb-4">
                          <ServiceIcon
                            name={service.icon_name}
                            className="w-5 h-5"
                          />
                        </div>
                        <h3 className="text-lg font-bold text-[#10243A]">
                          {service.name}
                        </h3>
                        <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                          {service.short_description}
                        </p>
                      </div>
                      <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
                        <Link
                          href={`/services/${service.slug}`}
                          className="inline-flex items-center gap-1 text-sm font-semibold text-[#2878C7] hover:underline"
                        >
                          <span>Learn More</span>
                          <ArrowRight className="w-4 h-4" />
                        </Link>
                        <Link
                          href={`/book?service=${service.slug}`}
                          className="px-4 py-2 rounded-full text-xs font-semibold text-white bg-[#10243A] hover:bg-[#2878C7] transition-colors"
                        >
                          Book Now
                        </Link>
                      </div>
                    </div>
                  ))}
              </div>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
