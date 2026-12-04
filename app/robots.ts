import type { MetadataRoute } from "next";
function siteOrigin() {
  const configured = process.env.NEXT_PUBLIC_SITE_URL;
  if (configured) {
    try {
      return new URL(configured).origin;
    } catch {
      /* Fall through to the platform/local origin. */
    }
  }
  return process.env.VERCEL_URL
    ? `https://${process.env.VERCEL_URL}`
    : "http://localhost:3000";
}
export default function robots(): MetadataRoute.Robots {
  const origin = siteOrigin();
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/api/",
        "/account",
        "/checkout",
        "/dashboard",
        "/admin",
        "/workspace",
        "/login",
        "/register",
        "/search",
      ],
    },
    sitemap: `${origin}/sitemap.xml`,
  };
}
