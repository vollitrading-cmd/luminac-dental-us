"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, X, Phone, Calendar } from "lucide-react";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/services", label: "Services" },
  { href: "/dentists", label: "Our Dentists" },
  { href: "/pricing", label: "Pricing" },
  { href: "/patient-resources", label: "Patient Resources" },
  { href: "/contact", label: "Contact" },
];

export default function Navbar({
  clinicName,
  phone,
}: {
  clinicName: string;
  phone: string;
}) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const telHref = `tel:${phone.replace(/[^+\d]/g, "")}`;

  return (
    <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-md border-b border-slate-100 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Brand */}
          <Link
            href="/"
            className="flex items-center gap-2.5 group focus:outline-none"
          >
            <div className="w-9 h-9 rounded-xl bg-[#10243A] flex items-center justify-center text-white font-bold text-lg shadow-sm group-hover:bg-[#2878C7] transition-colors">
              L
            </div>
            <div className="flex flex-col">
              <span className="font-bold text-lg tracking-tight text-[#10243A] leading-none">
                {clinicName}
              </span>
              <span className="text-[11px] font-medium text-[#2878C7] tracking-wider uppercase mt-0.5">
                Dental Studio
              </span>
            </div>
          </Link>

          {/* Desktop Nav */}
          <nav
            aria-label="Main Navigation"
            className="hidden xl:flex items-center gap-6"
          >
            {navLinks.map((link) => {
              const active =
                link.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`text-sm font-medium transition-colors relative py-1 ${
                    active
                      ? "text-[#2878C7] font-semibold"
                      : "text-[#10243A]/80 hover:text-[#2878C7]"
                  }`}
                >
                  {link.label}
                  {active && (
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#2878C7] rounded-full" />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Desktop CTAs */}
          <div className="hidden md:flex items-center gap-3">
            <a
              href={telHref}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-sm font-semibold text-[#10243A] bg-[#EAF4FC] hover:bg-[#d8ecfa] transition-colors"
            >
              <Phone className="w-4 h-4 text-[#2878C7]" />
              <span>Call Our Office</span>
            </a>
            <Link
              href="/book"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold text-white bg-[#2878C7] hover:bg-[#1e63a8] shadow-sm hover:shadow transition-all"
            >
              <Calendar className="w-4 h-4" />
              <span>Book Appointment</span>
            </Link>
          </div>

          {/* Mobile Hamburger */}
          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            className="xl:hidden p-2 rounded-lg text-[#10243A] hover:bg-[#F5F7FA] transition-colors"
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="xl:hidden border-t border-slate-100 bg-white px-4 py-5 space-y-2 shadow-lg">
          {navLinks.map((link) => {
            const active =
              link.href === "/"
                ? pathname === "/"
                : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className={`block px-4 py-2.5 rounded-xl text-base font-medium transition-colors ${
                  active
                    ? "bg-[#EAF4FC] text-[#2878C7] font-semibold"
                    : "text-[#10243A] hover:bg-[#F5F7FA]"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
          <div className="pt-3 border-t border-slate-100 flex flex-col gap-2.5">
            <a
              href={telHref}
              className="flex items-center justify-center gap-2 w-full py-3 rounded-xl text-sm font-semibold text-[#10243A] bg-[#EAF4FC]"
            >
              <Phone className="w-4 h-4 text-[#2878C7]" />
              Call Our Office ({phone})
            </a>
            <Link
              href="/book"
              onClick={() => setMobileOpen(false)}
              className="flex items-center justify-center gap-2 w-full py-3 rounded-xl text-sm font-semibold text-white bg-[#2878C7]"
            >
              <Calendar className="w-4 h-4" />
              Book Appointment
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
