/** @type {import('next').NextConfig} */
const basePath = (process.env.NEXT_PUBLIC_BASE_PATH_URL ?? "/EWS_Portal").replace(/\/+$/, "");

const nextConfig = {
  reactStrictMode: true,
  output: "standalone",
  basePath: basePath === "" || basePath === "/" ? "" : basePath,
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
  env: {
    NEXT_PUBLIC_BASE_PATH_URL: basePath === "" || basePath === "/" ? "" : basePath,
  },
  experimental: {
    serverActions: {
      bodySizeLimit: "50mb",
    },
  },
};

export default nextConfig;
