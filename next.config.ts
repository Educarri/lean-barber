import type { NextConfig } from "next";

const ContentSecurityPolicy = [
  "default-src 'self'",
  // Next.js App Router requiere 'unsafe-inline' para sus scripts de hidratación.
  // Para CSP estricta con nonces, ver: https://nextjs.org/docs/app/guides/content-security-policy
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  // Imágenes de perfil de Google (next/font se auto-hostea, no requiere fonts.googleapis.com)
  "img-src 'self' data: https://*.googleusercontent.com",
  "font-src 'self' data:",
  "connect-src 'self'",
  // frame-ancestors reemplaza X-Frame-Options
  "frame-ancestors 'none'",
  "frame-src 'none'",
  "form-action 'self'",
  "base-uri 'self'",
].join("; ");

const securityHeaders = [
  {
    key: "X-Content-Type-Options",
    value: "nosniff",
  },
  {
    key: "X-Frame-Options",
    value: "DENY",
  },
  {
    key: "Content-Security-Policy",
    value: ContentSecurityPolicy,
  },
];

const nextConfig: NextConfig = {
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: securityHeaders,
      },
    ];
  },
};

export default nextConfig;
