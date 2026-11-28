import type { MetadataRoute } from "next";

import { SITE_NAME } from "@/lib/constants";
import en from "@/lib/i18n/dictionaries/en";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${SITE_NAME} — Movies & TV Discovery`,
    short_name: SITE_NAME,
    description: en.meta.siteDescription,
    start_url: "/",
    display: "standalone",
    background_color: "#141414",
    theme_color: "#141414",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
