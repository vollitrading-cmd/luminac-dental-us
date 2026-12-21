import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Calendar } from "lucide-react";
import { getDb, getClinicSettings, type Dentist } from "@/lib/db";

export function generateMetadata(): Metadata {
  const settings = getClinicSettings();
  return {
    title: `Our Dentists | ${settings.clinic_name}`,
    description: `Meet the dental team at ${settings.clinic_name} in ${settings.city}, ${settings.state}.`,
    alternates: { canonical: "/dentists" },
  };
}

export default function DentistsPage() {
  const db = getDb();
  const dentists = db.prepare("SELECT * FROM dentists ORDER BY id ASC").all() as Dentist[];

  return (
    <div className="bg-white py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mb-14">
          <span className="text-xs font-bold uppercase tracking-widest text-[#2878C7]">
            Our Team
          </span>
          <h1 className="text-4xl sm:text-5xl font-bold text-[#10243A] mt-2">
            Meet Our Dentists
          </h1>
          <p className="text-slate-600 mt-4 text-lg">
            Our clinicians combine advanced training with a gentle,
            patient-first approach. (Editable placeholders managed in the Admin
            Dashboard.)
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {dentists.map((d) => (
            <div
              key={d.id}
              className="rounded-3xl bg-[#F5F7FA] border border-slate-200/80 p-8 flex flex-col sm:flex-row gap-6 items-start"
            >
              <div className="relative w-32 h-32 sm:w-40 sm:h-40 rounded-2xl overflow-hidden shrink-0 bg-white border border-slate-200">
                <Image
                  src={d.image_url}
                  alt={d.name}
                  fill
                  className="object-cover"
                />
              </div>
              <div className="space-y-3">
                <span className="inline-block text-xs font-semibold text-[#2878C7] bg-[#EAF4FC] px-3 py-1 rounded-full">
                  {d.specialty}
                </span>
                <h2 className="text-2xl font-bold text-[#10243A]">{d.name}</h2>
                <p className="text-xs font-semibold text-slate-500">
                  {d.qualifications} • {d.experience_years}+ Years Experience
                </p>
                <p className="text-sm text-slate-600 leading-relaxed">{d.bio}</p>
                <div className="pt-2">
                  <Link
                    href={`/book?dentist=${d.id}`}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-semibold text-white bg-[#2878C7] hover:bg-[#1e63a8] transition-colors"
                  >
                    <Calendar className="w-3.5 h-3.5" />
                    <span>Book with {d.name.split(" ")[0]}</span>
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
