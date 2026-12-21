"use client";

import Link from "next/link";
import { Phone, Calendar } from "lucide-react";

export default function MobileStickyBar({ phone }: { phone: string }) {
  const telHref = `tel:${phone.replace(/[^+\d]/g, "")}`;

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 px-4 py-3 shadow-[0_-4px_20px_rgba(16,36,58,0.08)]">
      <div className="grid grid-cols-2 gap-3">
        <a
          href={telHref}
          className="flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-semibold text-[#10243A] bg-[#EAF4FC] active:scale-[0.98] transition-transform"
        >
          <Phone className="w-4 h-4 text-[#2878C7]" />
          <span>Call Office</span>
        </a>
        <Link
          href="/book"
          className="flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-semibold text-white bg-[#2878C7] shadow-sm active:scale-[0.98] transition-transform"
        >
          <Calendar className="w-4 h-4" />
          <span>Book Now</span>
        </Link>
      </div>
    </div>
  );
}
