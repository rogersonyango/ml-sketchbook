import createMDX from "@next/mdx";

const withMDX = createMDX({});

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // The core package ships TypeScript source; Next compiles it with the app.
  transpilePackages: ["@ml-sketchbook/core"],
  pageExtensions: ["ts", "tsx", "mdx"],
};

export default withMDX(nextConfig);
