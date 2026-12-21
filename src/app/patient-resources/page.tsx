import type { Metadata } from "next";
import Link from "next/link";
import { FileText, ShieldCheck, CreditCard, HelpCircle, Calendar } from "lucide-react";
import { getClinicSettings } from "@/lib/db";

export function generateMetadata(): Metadata {
  const settings = getClinicSettings();
  return {
    title: `Patient Resources | ${settings.clinic_name}`,
    description: `New patient information, insurance guidance, comfort options, and FAQs for ${settings.clinic_name}.`,
    alternates: { canonical: "/patient-resources" },
  };
}

export default function PatientResourcesPage() {
  return (
    <div className="bg-white py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mb-12">
          <span className="text-xs font-bold uppercase tracking-widest text-[#2878C7]">
            Patient Resources
          </span>
          <h1 className="text-4xl sm:text-5xl font-bold text-[#10243A] mt-2">
            Everything You Need Before Your Visit
          </h1>
          <p className="text-slate-600 mt-4 text-lg">
            We make your first visit effortless—from transparent insurance
            verification to flexible scheduling.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
          {[
            {
              icon: FileText,
              title: "First Visit Checklist",
              desc: "Please arrive 10 minutes early with a valid photo ID, your dental insurance card (if applicable), and a list of current medications.",
            },
            {
              icon: CreditCard,
              title: "Insurance & Payment Options",
              desc: "We submit claims to most major PPO dental insurance plans on your behalf and accept HSA/FSA, major credit cards, and flexible payment plans.",
            },
            {
              icon: ShieldCheck,
              title: "Privacy & HIPAA Compliance",
              desc: "We minimize sensitive data collected online and handle all patient health information in accordance with strict US healthcare privacy standards.",
            },
            {
              icon: HelpCircle,
              title: "Frequently Asked Questions",
              desc: "Have questions about teeth whitening, implants, or emergency care? Browse our detailed FAQ page.",
              link: "/faq",
              linkText: "Read FAQs",
            },
          ].map((item) => (
            <div
              key={item.title}
              className="p-8 rounded-2xl bg-[#F5F7FA] border border-slate-100 space-y-3"
            >
              <div className="w-11 h-11 rounded-xl bg-white text-[#2878C7] flex items-center justify-center shadow-xs">
                <item.icon className="w-5 h-5" />
              </div>
              <h2 className="text-xl font-bold text-[#10243A]">{item.title}</h2>
              <p className="text-sm text-slate-600 leading-relaxed">{item.desc}</p>
              {item.link && (
                <Link
                  href={item.link}
                  className="inline-block text-sm font-semibold text-[#2878C7] hover:underline pt-1"
                >
                  {item.linkText} →
                </Link>
              )}
            </div>
          ))}
        </div>

        <div className="text-center">
          <Link
            href="/book"
            className="inline-flex items-center gap-2 px-8 py-4 rounded-full text-base font-semibold text-white bg-[#2878C7] hover:bg-[#1e63a8] transition-colors"
          >
            <Calendar className="w-5 h-5" />
            <span>Book Your Appointment Online</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
