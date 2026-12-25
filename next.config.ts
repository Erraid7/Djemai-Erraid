import type { NextConfig } from "next";

const DAY = 60 * 60 * 24;

const nextConfig: NextConfig = {
  // Styles come inside the page instead of after it, so that the loading screen
  // can show at once: 0.8s instead of 2.6s on a 500 kbps connection.
  experimental: { inlineCss: true },
  headers() {
    return [
      {
        // Photos in /public: kept for a week, then shown at once while the
        // browser looks for a newer one. A changed photo needs a new file name
        // to reach everyone sooner than that.
        source: "/:photo*.:type(webp|jpg)",
        headers: [
          { key: "Cache-Control", value: `public, max-age=${7 * DAY}, stale-while-revalidate=${30 * DAY}` },
        ],
      },
    ];
  },
};

export default nextConfig;
