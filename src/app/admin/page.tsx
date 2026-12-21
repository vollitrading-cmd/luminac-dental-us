import type { Metadata } from "next";
import { isAdminAuthenticated } from "@/lib/auth";
import AdminClient from "@/components/AdminClient";

export const instant = false;

export const metadata: Metadata = {
  title: "Admin Dashboard",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const authenticated = await isAdminAuthenticated();

  return (
    <div className="bg-[#F5F7FA] min-h-[80vh] py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <AdminClient initialAuthenticated={authenticated} />
      </div>
    </div>
  );
}
