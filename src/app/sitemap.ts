import type { MetadataRoute } from "next";
import { unstable_cache } from "next/cache";
import { COLLECTIONS } from "@/app/lib/constants";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const BASE_URL = "https://www.thehumorhub.com";

const STATIC_ROUTES: Array<{
  path: string;
  priority: number;
  changeFrequency: "daily" | "weekly" | "monthly";
}> = [
  { path: "", priority: 1.0, changeFrequency: "daily" },
  { path: "/mic-finder", priority: 0.9, changeFrequency: "daily" },
  { path: "/contact", priority: 0.5, changeFrequency: "monthly" },
  { path: "/about", priority: 0.7, changeFrequency: "monthly" },
  { path: "/user-agreement", priority: 0.3, changeFrequency: "monthly" },
  { path: "/privacy-policy", priority: 0.3, changeFrequency: "monthly" },
];

const getCachedCities = unstable_cache(
  async () => {
    const { getServerDb } = await import("@/app/lib/firestore");
    const db = getServerDb();
    const snapshot = await db
      .collection(COLLECTIONS.cities)
      .select("city")
      .get();

    return snapshot.docs
      .map((doc) => doc.data()?.city as string | undefined)
      .filter((city): city is string => Boolean(city));
  },
  ["sitemap-cities"],
  { revalidate: 86400 },
);

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = STATIC_ROUTES.map(
    ({ path, priority, changeFrequency }) => ({
      url: `${BASE_URL}${path}`,
      lastModified: now,
      changeFrequency,
      priority,
    }),
  );

  let cityRoutes: MetadataRoute.Sitemap = [];

  try {
    const cities = await getCachedCities();

    cityRoutes = cities.map((city) => ({
      url: `${BASE_URL}/mic-finder?city=${encodeURIComponent(city)}`,
      lastModified: now,
      changeFrequency: "daily" as const,
      priority: 0.85,
    }));
  } catch {
    // Failed to fetch cached cities — return static routes only
  }

  return [...staticRoutes, ...cityRoutes];
}
