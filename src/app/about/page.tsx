import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ShieldCheck, Sparkles, HeartHandshake, Calendar } from "lucide-react";
import { getClinicSettings } from "@/lib/db";

export function generateMetadata(): Metadata {
  const settings = getClinicSettings();
  return {
    title: `About Us | ${settings.clinic_name} in ${settings.city}, ${settings.state}`,
    description: `Learn about ${settings.clinic_name}, our patient-first philosophy, modern dental technology, and commitment to comfortable care in ${settings.city}, ${settings.state}.`,
    alternates: { canonical: "/about" },
  };
}

export default function AboutPage() {
  const settings = getClinicSettings();

  return (
    <div className="bg-white">
      <section className="bg-[#EAF4FC]/60 py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-5">
            <span className="text-xs font-bold uppercase tracking-widest text-[#2878C7]">
              About Our Practice
            </span>
            <h1 className="text-4xl sm:text-5xl font-bold text-[#10243A] leading-tight">
              A Modern Dental Experience Built on Trust & Comfort
            </h1>
            <p className="text-slate-600 text-lg leading-relaxed">
              At {settings.clinic_name} in {settings.city}, {settings.state}, we
              believe visiting the dentist should feel calm, transparent, and
              genuinely restorative. Our practice blends evidence-based dentistry
              with hospitality-inspired comfort.
            </p>
            <div className="pt-2">
              <Link
                href="/book"
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full text-sm font-semibold text-white bg-[#2878C7] hover:bg-[#1e63a8] transition-colors"
              >
                <Calendar className="w-4 h-4" />
                <span>Schedule a Visit</span>
              </Link>
            </div>
          </div>
          <div className="relative rounded-3xl overflow-hidden shadow-xl aspect-[4/3]">
            <Image
              src="/images/modern-dental-suite.jpg"
              alt={`Inside ${settings.clinic_name}`}
              fill
              className="object-cover"
            />
          </div>
        </div>
      </section>

      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            {
              icon: ShieldCheck,
              title: "Clinical Excellence",
              desc: "We use digital 3D CBCT imaging, intraoral scanners, and biocompatible materials for precise, lasting dental care.",
            },
            {
              icon: HeartHandshake,
              title: "Zero-Pressure Guidance",
              desc: "We explain every finding clearly with digital visuals and provide transparent estimates before any treatment begins.",
            },
            {
              icon: Sparkles,
              title: "Calm Environment",
              desc: "From ergonomic chairs to gentle numbing techniques, every detail is designed to ease dental anxiety.",
            },
          ].map((item) => (
            <div
              key={item.title}
              className="p-8 rounded-2xl bg-[#F5F7FA] border border-slate-100 space-y-3"
            >
              <div className="w-12 h-12 rounded-xl bg-white text-[#2878C7] flex items-center justify-center shadow-xs">
                <item.icon className="w-6 h-6" />
              </div>
              <h2 className="text-xl font-bold text-[#10243A]">{item.title}</h2>
              <p className="text-sm text-slate-600 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
