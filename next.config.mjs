/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    ignoreBuildErrors: false,
  },
  // Remove X-Powered-By to avoid server fingerprinting.
  poweredByHeader: false,
  // The release marker /healthz reports. GitHub Actions sets GITHUB_SHA in every step, so the
  // deploy build knows the commit it was built from without a change to the workflow; any
  // other build says "dev". Inlined at build time: a Worker has no process environment to read.
  env: {
    RELEASE_SHA: /^[0-9a-f]{40}$/.test(process.env.GITHUB_SHA ?? "") ? process.env.GITHUB_SHA : "dev",
  },
  // The two languages are two root layouts (app/(en), app/(id)) and there is no
  // layout above them, so a path that matches no route has none to be rendered
  // in. app/global-not-found.tsx is a whole document for that case, prerendered
  // at build time. Next 16 still marks the feature experimental. Without it the
  // 404 is Next's bare page (no <html lang>, no branding); that is not
  // acceptable. test/next-config.test.ts pins the flag and the file. Remove the
  // flag once Next ships it as stable.
  experimental: {
    globalNotFound: true,
    // Meridian asks this of a Next.js site (2.13.0). The site imports Meridian's stylesheet only, so
    // today it changes nothing in the build; it is there for the first component the page imports.
    optimizePackageImports: ["@efolusi/meridian"],
  },
  async headers() {
    const securityHeaders = [
      { key: "X-Frame-Options", value: "DENY" },
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      {
        key: "Permissions-Policy",
        value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
      },
      // The site is static and calls nothing, so it may connect only to itself.
      // static.cloudflareinsights.com and cloudflareinsights.com: Cloudflare
      // Web Analytics, the one analytics the products use, adds its beacon to
      // proxied HTML and posts to its own host; both must be allowed or the
      // console fills with violations.
      {
        key: "Content-Security-Policy",
        value: [
          "default-src 'self'",
          "script-src 'self' 'unsafe-inline' https://static.cloudflareinsights.com",
          // No inline event handler attribute (onclick="...") runs: React attaches its handlers itself.
          "script-src-attr 'none'",
          // Styles come from the page's own files only: no <style> element and no style attribute.
          "style-src 'self'",
          "img-src 'self' data:",
          "connect-src 'self' https://cloudflareinsights.com",
          "font-src 'self'",
          "object-src 'none'",
          "frame-ancestors 'none'",
          "base-uri 'self'",
          "form-action 'self'",
        ].join("; "),
      },
      { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
    ];
    // HSTS: production only.
    if (process.env.NODE_ENV === "production") {
      securityHeaders.push({
        key: "Strict-Transport-Security",
        value: "max-age=31536000; includeSubDomains; preload",
      });
    }
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;

import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";
if (process.env.NODE_ENV === "development") initOpenNextCloudflareForDev();
