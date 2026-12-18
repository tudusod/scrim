import type { NextConfig } from "next";

const nextConfig: NextConfig = {
    // Next.js 16.4.5 can throw while reading cookies after a Server Action in development.
    cacheComponents: false,
    turbopack: {
        rules: {
            "*.css": {
                loaders: ["@tailwindcss/turbopack"],
                as: "*.css",
            },
        },
    },
};

export default nextConfig;
