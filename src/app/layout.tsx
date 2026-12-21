import type { Metadata } from "next";
import { Suspense } from "react";
import "./globals.css";
import { getClinicSettings } from "@/lib/db";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import MobileStickyBar from "@/components/MobileStickyBar";

export function generateMetadata(): Metadata {
  const settings = getClinicSettings();
  const title = `${settings.clinic_name} | Dentist in ${settings.city}, ${settings.state}`;
  const description = `Experience comfortable, personalized dental care in ${settings.city}, ${settings.state}. General, cosmetic, implants, Invisalign, and same-day emergency dentistry. Book online today.`;

  return {
    title: {
      default: title,
      template: `%s | ${settings.clinic_name}`,
    },
    description,
    keywords: [
      `Dentist in ${settings.city}`,
      `Dental Clinic in ${settings.city}`,
      `Best Dentist in ${settings.city}`,
      `Emergency Dentist in ${settings.city}`,
      `Cosmetic Dentist ${settings.city}`,
      `Family Dentist in ${settings.city}`,
      "Dental Implants",
      "Teeth Whitening",
      "Invisalign",
    ],
    openGraph: {
      title,
      description,
      type: "website",
      locale: "en_US",
      siteName: settings.clinic_name,
    },
    alternates: {
      canonical: "/",
    },
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const settings = getClinicSettings();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Dentist",
    name: settings.clinic_name,
    description: settings.tagline,
    telephone: settings.phone,
    email: settings.email,
    address: {
      "@type": "PostalAddress",
      streetAddress: settings.address,
      addressLocality: settings.city,
      addressRegion: settings.state,
      addressCountry: "US",
    },
    priceRange: "$$",
  };

  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col bg-white text-[#10243A] antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <Suspense fallback={<div className="h-20 bg-white border-b border-slate-100" />}>
          <Navbar clinicName={settings.clinic_name} phone={settings.phone} />
        </Suspense>
        <main className="flex-1 pb-20 md:pb-0">{children}</main>
        <Footer settings={settings} />
        <MobileStickyBar phone={settings.phone} />
      </body>
    </html>
  );
}
