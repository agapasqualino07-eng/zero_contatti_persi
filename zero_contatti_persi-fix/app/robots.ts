import type { MetadataRoute } from "next";
import { launchReady, siteUrl } from "@/lib/site-config";

export default function robots(): MetadataRoute.Robots {
  // Anteprima senza numero WhatsApp: niente indicizzazione.
  if (!launchReady) return { rules: { userAgent: "*", disallow: "/" } };
  return { rules: { userAgent: "*", allow: "/" }, sitemap: `${siteUrl}/sitemap.xml` };
}
