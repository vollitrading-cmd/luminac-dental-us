import Link from "next/link";
import { MapPin, Phone, Mail, Clock, ShieldCheck } from "lucide-react";
import type { ClinicSettings } from "@/lib/db";

export default function Footer({ settings }: { settings: ClinicSettings }) {
  const telHref = `tel:${settings.phone.replace(/[^+\d]/g, "")}`;

  return (
    <footer className="bg-[#10243A] text-white pt-16 pb-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-white/10">
          {/* Brand */}
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#2878C7] flex items-center justify-center text-white font-bold text-lg">
                L
              </div>
              <span className="font-bold text-xl tracking-tight">
                {settings.clinic_name}
              </span>
            </div>
            <p className="text-sm text-slate-300 leading-relaxed">
              {settings.tagline}. Providing gentle, technology-driven dental
              care for families and individuals in {settings.city},{" "}
              {settings.state}.
            </p>
            <div className="flex items-center gap-2 text-xs text-teal-300 font-medium">
              <ShieldCheck className="w-4 h-4" />
              <span>HIPAA-Conscious Patient Privacy</span>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-300 mb-4">
              Quick Links
            </h3>
            <ul className="space-y-2.5 text-sm text-slate-300">
              <li>
                <Link href="/about" className="hover:text-white transition-colors">
                  About Our Practice
                </Link>
              </li>
              <li>
                <Link href="/services" className="hover:text-white transition-colors">
                  Dental Services
                </Link>
              </li>
              <li>
                <Link href="/dentists" className="hover:text-white transition-colors">
                  Meet Our Dentists
                </Link>
              </li>
              <li>
                <Link href="/pricing" className="hover:text-white transition-colors">
                  Pricing & Estimates
                </Link>
              </li>
              <li>
                <Link
                  href="/patient-resources"
                  className="hover:text-white transition-colors"
                >
                  Patient Resources & FAQ
                </Link>
              </li>
              <li>
                <Link href="/book" className="hover:text-white transition-colors">
                  Book an Appointment
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-300 mb-4">
              Contact Us
            </h3>
            <ul className="space-y-3 text-sm text-slate-300">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#2878C7] shrink-0 mt-0.5" />
                <span>{settings.address}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#2878C7] shrink-0" />
                <a href={telHref} className="hover:text-white transition-colors">
                  {settings.phone}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#2878C7] shrink-0" />
                <a
                  href={`mailto:${settings.email}`}
                  className="hover:text-white transition-colors"
                >
                  {settings.email}
                </a>
              </li>
            </ul>
          </div>

          {/* Hours */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-300 mb-4">
              Office Hours
            </h3>
            <ul className="space-y-2 text-sm text-slate-300">
              <li className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-[#2878C7]" />
                  Mon – Thu
                </span>
                <span>{settings.hours_mon_thu}</span>
              </li>
              <li className="flex items-center justify-between gap-2">
                <span>Friday</span>
                <span>{settings.hours_fri}</span>
              </li>
              <li className="flex items-center justify-between gap-2">
                <span>Saturday</span>
                <span>{settings.hours_sat}</span>
              </li>
              <li className="flex items-center justify-between gap-2">
                <span>Sunday</span>
                <span className="text-teal-300">{settings.hours_sun}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>
            © 2026 {settings.clinic_name}. All rights
            reserved.
          </p>
          <div className="flex items-center gap-5">
            <Link href="/faq" className="hover:text-white transition-colors">
              FAQ
            </Link>
            <Link href="/contact" className="hover:text-white transition-colors">
              Contact
            </Link>
            <Link href="/admin" className="hover:text-white transition-colors">
              Admin Portal
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
