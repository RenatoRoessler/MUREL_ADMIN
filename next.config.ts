import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV === "development";

const nextConfig: NextConfig = {
  cacheComponents: true,
  compiler: { styledComponents: true },
  partialPrefetching: true,
  // Só em desenvolvimento: o navegador fala com a API (túnel SSH em localhost:5000) pelo proxy do Next.
  async rewrites() {
    if (!isDev || !process.env.NEXT_PUBLIC_API_URL) return [];
    return [{ source: "/api-proxy/:path*", destination: `${process.env.NEXT_PUBLIC_API_URL}/:path*` }];
  },
};

export default nextConfig;
