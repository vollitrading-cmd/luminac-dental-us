import type { Metadata } from "next";
import { MapPin, Phone, Mail, Clock } from "lucide-react";
import { getClinicSettings } from "@/lib/db";

export function generateMetadata(): Metadata {
  const settings = getClinicSettings();
  return {
    title: `Contact Us | ${settings.clinic_name}`,
    description: `Contact ${settings.clinic_name} in ${settings.city}, ${settings.state}. View our address, phone number, and office hours.`,
    alternates: { canonical: "/contact" },
  };
}

export default function ContactPage() {
  const settings = getClinicSettings();
  const telHref = `tel:${settings.phone.replace(/[^+\d]/g, "")}`;

  return (
    <div className="bg-white py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-12">
          <span className="text-xs font-bold uppercase tracking-widest text-[#2878C7]">
            Contact Us
          </span>
          <h1 className="text-4xl sm:text-5xl font-bold text-[#10243A] mt-2">
            We&rsquo;re Here to Help Your Smile
          </h1>
          <p className="text-slate-600 mt-4 text-lg">
            Reach out by phone, email, or visit our studio in {settings.city},{" "}
            {settings.state}.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="p-6 rounded-2xl bg-[#F5F7FA] border border-slate-100 space-y-2">
            <MapPin className="w-6 h-6 text-[#2878C7]" />
            <h2 className="font-bold text-[#10243A]">Location</h2>
            <p className="text-sm text-slate-600">{settings.address}</p>
          </div>
          <div className="p-6 rounded-2xl bg-[#F5F7FA] border border-slate-100 space-y-2">
            <Phone className="w-6 h-6 text-[#2878C7]" />
            <h2 className="font-bold text-[#10243A]">Phone</h2>
            <a
              href={telHref}
              className="text-sm font-semibold text-[#2878C7] hover:underline block"
            >
              {settings.phone}
            </a>
          </div>
          <div className="p-6 rounded-2xl bg-[#F5F7FA] border border-slate-100 space-y-2">
            <Mail className="w-6 h-6 text-[#2878C7]" />
            <h2 className="font-bold text-[#10243A]">Email</h2>
            <a
              href={`mailto:${settings.email}`}
              className="text-sm font-semibold text-[#2878C7] hover:underline block break-all"
            >
              {settings.email}
            </a>
          </div>
          <div className="p-6 rounded-2xl bg-[#F5F7FA] border border-slate-100 space-y-2">
            <Clock className="w-6 h-6 text-[#2878C7]" />
            <h2 className="font-bold text-[#10243A]">Hours</h2>
            <p className="text-xs text-slate-600">
              Mon–Thu: {settings.hours_mon_thu}
              <br />
              Fri: {settings.hours_fri}
              <br />
              Sat: {settings.hours_sat}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
