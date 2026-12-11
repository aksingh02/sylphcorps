import type { MetadataRoute } from "next";
import { site } from "@/lib/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: site.name,
    short_name: site.name,
    description: site.description,
    start_url: "/",
    display: "standalone",
    background_color: "#061619",
    theme_color: "#061619",
    icons: [{ src: "/brand/sylphcorps-logo.png", sizes: "512x512", type: "image/png" }],
  };
}
