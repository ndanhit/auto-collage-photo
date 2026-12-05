import type { NextConfig } from "next";

/**
 * This app moved into My Super App (module "Ghép ảnh").
 * Every path permanently (308) redirects there; `?open=collage` opens the module.
 */
const nextConfig: NextConfig = {
  async redirects() {
    return [
      {
        source: "/:path*",
        destination: "https://app.feedxiu.site/?open=collage",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
