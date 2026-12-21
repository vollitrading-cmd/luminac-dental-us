import type { Metadata } from "next";
import Link from "next/link";
import { getClinicSettings } from "@/lib/db";

export function generateMetadata(): Metadata {
  const settings = getClinicSettings();
  return {
    title: `Frequently Asked Questions | ${settings.clinic_name}`,
    description: `Answers to common questions about appointments, dental insurance, emergency care, and treatments at ${settings.clinic_name}.`,
    alternates: { canonical: "/faq" },
  };
}

const faqs = [
  {
    q: "How do I book or reschedule an appointment?",
    a: "You can book directly online in under two minutes using our Book Appointment page. You will receive a unique booking reference number, which you can also use on the booking page to reschedule or cancel.",
  },
  {
    q: "Do you accept dental insurance?",
    a: "Yes, we work with most major US PPO dental insurance plans and submit claims on your behalf. Because coverage varies by policy, we provide a clear cost estimate before any treatment.",
  },
  {
    q: "What should I do in a dental emergency?",
    a: "Call our office right away or book an Emergency Dental Care slot online. We reserve daily openings for severe toothaches, broken teeth, and lost crowns.",
  },
  {
    q: "How often should I get a dental cleaning and exam?",
    a: "Most patients benefit from a professional cleaning and examination every six months to prevent cavities and gum disease.",
  },
  {
    q: "Is teeth whitening safe for sensitive teeth?",
    a: "Yes. Our dentist-supervised whitening systems are formulated to protect enamel and minimize post-treatment sensitivity.",
  },
];

export default function FaqPage() {
  return (
    <div className="bg-white py-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-12">
          <span className="text-xs font-bold uppercase tracking-widest text-[#2878C7]">
            FAQ
          </span>
          <h1 className="text-4xl font-bold text-[#10243A] mt-2">
            Frequently Asked Questions
          </h1>
        </div>

        <div className="space-y-4">
          {faqs.map((item) => (
            <div
              key={item.q}
              className="rounded-2xl border border-slate-200 p-6 bg-[#F5F7FA]/60"
            >
              <h2 className="text-lg font-bold text-[#10243A]">{item.q}</h2>
              <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                {item.a}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-12 p-8 rounded-2xl bg-[#EAF4FC] flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <h2 className="font-bold text-[#10243A] text-lg">
              Still have questions?
            </h2>
            <p className="text-sm text-slate-600">
              Our friendly front-desk team is happy to help.
            </p>
          </div>
          <Link
            href="/contact"
            className="px-6 py-3 rounded-full text-sm font-semibold text-white bg-[#2878C7] hover:bg-[#1e63a8] transition-colors"
          >
            Contact Us
          </Link>
        </div>
      </div>
    </div>
  );
}
