import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Calendar, Clock, DollarSign, ArrowLeft, ArrowRight } from "lucide-react";
import { getDb, getClinicSettings, type Service } from "@/lib/db";
import ServiceIcon from "@/components/ServiceIcon";

export const instant = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const db = getDb();
  const settings = getClinicSettings();
  const service = db
    .prepare("SELECT * FROM services WHERE slug = ?")
    .get(slug) as Service | undefined;

  if (!service) return { title: "Service Not Found" };

  return {
    title: `${service.name} in ${settings.city}, ${settings.state}`,
    description: `${service.short_description} Book ${service.name} at ${settings.clinic_name} in ${settings.city}, ${settings.state}.`,
    alternates: { canonical: `/services/${service.slug}` },
  };
}

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const db = getDb();
  const settings = getClinicSettings();
  const service = db
    .prepare("SELECT * FROM services WHERE slug = ?")
    .get(slug) as Service | undefined;

  if (!service) {
    notFound();
  }

  const related = db
    .prepare(
      "SELECT * FROM services WHERE category = ? AND id != ? ORDER BY sort_order ASC LIMIT 3"
    )
    .all(service.category, service.id) as Service[];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "MedicalProcedure",
    name: service.name,
    description: service.full_description,
    provider: {
      "@type": "Dentist",
      name: settings.clinic_name,
    },
  };

  return (
    <div className="bg-white py-14">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link
          href="/services"
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-[#2878C7] mb-8"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to All Services</span>
        </Link>

        <div className="rounded-3xl bg-[#EAF4FC]/50 border border-slate-200/80 p-8 sm:p-12 space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-white text-[#2878C7] flex items-center justify-center shadow-xs">
              <ServiceIcon name={service.icon_name} className="w-6 h-6" />
            </div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#2878C7] bg-white px-3 py-1 rounded-full">
              {service.category}
            </span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-bold text-[#10243A]">
            {service.name}
          </h1>
          <p className="text-lg text-slate-700 leading-relaxed">
            {service.full_description}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div className="bg-white rounded-2xl p-5 border border-slate-100 flex items-center gap-4">
              <DollarSign className="w-6 h-6 text-[#2878C7]" />
              <div>
                <p className="text-xs text-slate-500 font-medium">
                  Estimated Range (USD)
                </p>
                <p className="text-lg font-bold text-[#10243A]">
                  ${service.price_from.toLocaleString()} – $
                  {service.price_to.toLocaleString()}
                </p>
              </div>
            </div>
            <div className="bg-white rounded-2xl p-5 border border-slate-100 flex items-center gap-4">
              <Clock className="w-6 h-6 text-[#2878C7]" />
              <div>
                <p className="text-xs text-slate-500 font-medium">
                  Typical Visit Duration
                </p>
                <p className="text-lg font-bold text-[#10243A]">
                  ~{service.duration_minutes} minutes
                </p>
              </div>
            </div>
          </div>

          <div className="pt-4 flex flex-col sm:flex-row gap-4">
            <Link
              href={`/book?service=${service.slug}`}
              className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-full text-base font-semibold text-white bg-[#2878C7] hover:bg-[#1e63a8] shadow-md transition-all"
            >
              <Calendar className="w-5 h-5" />
              <span>Book {service.name}</span>
            </Link>
            <Link
              href="/pricing"
              className="inline-flex items-center justify-center px-8 py-4 rounded-full text-base font-semibold text-[#10243A] bg-white border border-slate-200 hover:border-[#2878C7] transition-all"
            >
              View Full Pricing
            </Link>
          </div>
        </div>

        {related.length > 0 && (
          <div className="mt-16">
            <h2 className="text-2xl font-bold text-[#10243A] mb-6">
              Related Treatments
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {related.map((r) => (
                <Link
                  key={r.id}
                  href={`/services/${r.slug}`}
                  className="p-6 rounded-2xl border border-slate-200 hover:border-[#2878C7] transition-colors group"
                >
                  <h3 className="font-bold text-[#10243A] group-hover:text-[#2878C7]">
                    {r.name}
                  </h3>
                  <p className="text-xs text-slate-600 mt-2 line-clamp-2">
                    {r.short_description}
                  </p>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#2878C7] mt-4">
                    Learn More <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
