import type { MetadataRoute } from "next";
import { getDb, type Service } from "@/lib/db";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://luminadentalstudio.com";
  const db = getDb();
  const services = db.prepare("SELECT slug FROM services").all() as Pick<
    Service,
    "slug"
  >[];

  const staticRoutes = [
    "",
    "/about",
    "/services",
    "/dentists",
    "/pricing",
    "/patient-resources",
    "/faq",
    "/contact",
    "/book",
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: route === "" ? 1 : 0.8,
  }));

  const serviceRoutes = services.map((s) => ({
    url: `${baseUrl}/services/${s.slug}`,
    lastModified: new Date(),
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  return [...staticRoutes, ...serviceRoutes];
}
