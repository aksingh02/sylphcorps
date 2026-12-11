import type { MetadataRoute } from "next";
import { site, terms } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages: { path: string; priority: number }[] = [
    { path: "", priority: 1 },
    { path: "/about", priority: 0.9 },
    { path: "/meaning", priority: 0.9 },
    ...terms.map((t) => ({ path: `/meaning/${t.slug}`, priority: 0.8 })),
    { path: "/privacy", priority: 0.2 },
    { path: "/terms", priority: 0.2 },
  ];
  return pages.map((p) => ({
    url: `${site.url}${p.path}`,
    changeFrequency: "monthly" as const,
    priority: p.priority,
  }));
}
