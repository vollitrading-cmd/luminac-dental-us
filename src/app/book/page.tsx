import type { Metadata } from "next";
import { getDb, getClinicSettings, type Service, type Dentist } from "@/lib/db";
import BookingClient from "@/components/BookingClient";

export const instant = false;

export function generateMetadata(): Metadata {
  const settings = getClinicSettings();
  return {
    title: `Book an Appointment | ${settings.clinic_name}`,
    description: `Schedule your dental visit online at ${settings.clinic_name} in ${settings.city}, ${settings.state}.`,
    alternates: { canonical: "/book" },
  };
}

export default async function BookPage({
  searchParams,
}: {
  searchParams: Promise<{ service?: string; dentist?: string }>;
}) {
  const { service, dentist } = await searchParams;
  const db = getDb();
  const settings = getClinicSettings();
  const services = db
    .prepare("SELECT * FROM services ORDER BY sort_order ASC")
    .all() as Service[];
  const dentists = db
    .prepare("SELECT * FROM dentists ORDER BY id ASC")
    .all() as Dentist[];

  return (
    <div className="bg-[#F5F7FA]/60 py-14 min-h-[80vh]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="text-xs font-bold uppercase tracking-widest text-[#2878C7]">
            Online Scheduling
          </span>
          <h1 className="text-3xl sm:text-5xl font-bold text-[#10243A] mt-2">
            Book Your Appointment
          </h1>
          <p className="text-slate-600 mt-3 text-sm sm:text-base">
            Real-time availability. Instant booking reference. No phone wait.
          </p>
        </div>

        <BookingClient
          services={services}
          dentists={dentists}
          whatsappNumber={settings.whatsapp_number || "15125550194"}
          initialServiceSlug={service}
          initialDentistId={dentist}
        />
      </div>
    </div>
  );
}
