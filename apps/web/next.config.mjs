import createMDX from "@next/mdx";

const withMDX = createMDX({});

const dev = process.env.NODE_ENV === "development";

const contentSecurityPolicy = [
  "default-src 'self'",
  // Next.js puts small inline scripts in every page, and its dev server needs eval.
  `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  // Profile pictures of people who sign in.
  "img-src 'self' data: https://avatars.githubusercontent.com https://*.googleusercontent.com",
  "font-src 'self' data:",
  `connect-src 'self'${dev ? " ws:" : ""}`,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: contentSecurityPolicy },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Stops `next dev` from adding an AGENTS.md file to the repo.
  agentRules: false,
  experimental: { agentUpgrade: false },
  // The site doesn't use next/image, so this switches its public resizing endpoint off.
  images: { unoptimized: true },
  // The core package ships TypeScript source; Next compiles it with the app.
  transpilePackages: ["@ml-sketchbook/core"],
  pageExtensions: ["ts", "tsx", "mdx"],
  headers: async () => [{ source: "/:path*", headers: securityHeaders }],
};

export default withMDX(nextConfig);
