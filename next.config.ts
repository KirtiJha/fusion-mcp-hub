import type { NextConfig } from "next";
import withBundleAnalyzer from '@next/bundle-analyzer';
import path from "path";

// Bundle analyzer
const withAnalyzer = withBundleAnalyzer({
  enabled: process.env.ANALYZE === 'true',
});

const serverPolyfill = path.resolve(__dirname, "src/polyfills/server-global.ts");

const nextConfig: NextConfig = {
  /* Performance Optimizations */

  // Enable React compiler optimizations
  reactStrictMode: true,

  compiler: {
    removeConsole:
      process.env.NODE_ENV === "production"
        ? {
            exclude: ["error", "warn"],
          }
        : false,
  },

  modularizeImports: {
    "lucide-react": {
      transform: "lucide-react/dist/esm/icons/{{member}}",
    },
  },

  // Reduce build output
  compress: true,

  // Production source maps (set to false to speed up builds)
  productionBrowserSourceMaps: false,

  // Optimize images
  images: {
    formats: ["image/avif", "image/webp"],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    minimumCacheTTL: 60,
  },

  // Mark server-side only packages as external
  serverExternalPackages: [
    '@langchain/core',
    '@langchain/community',
    '@langchain/anthropic',
    '@langchain/langgraph',
    'langchain',
  ],

  // Configure bundle splitting for better caching
  experimental: {
    optimizePackageImports: [
      "lucide-react",
      "@radix-ui/react-icons",
      "framer-motion",
      "@radix-ui/react-dialog",
      "@radix-ui/react-dropdown-menu",
      "@radix-ui/react-accordion",
      "@radix-ui/react-tabs",
      "@radix-ui/react-select",
      "@radix-ui/react-tooltip",
      "@radix-ui/react-alert-dialog",
    ],
    // Optimize CSS
    optimizeCss: true,
  },

  // Webpack optimizations
  webpack: (config, { isServer }) => {
    if (isServer) {
      // Prepend a server-side polyfill that defines globalThis.self
      const originalEntry = config.entry;
      config.entry = async () => {
        const entries = await originalEntry();
        if (!entries) {
          return entries;
        }

        Object.entries(entries).forEach(([key, value]) => {
          if (Array.isArray(value)) {
            if (!value.includes(serverPolyfill)) {
              entries[key] = [serverPolyfill, ...value];
            }
            return;
          }

          if (typeof value === "string") {
            if (value !== serverPolyfill) {
              entries[key] = [serverPolyfill, value];
            }
            return;
          }

          if (value && typeof value === "object" && "import" in value) {
            const imports = Array.isArray(value.import)
              ? value.import
              : value.import
              ? [value.import]
              : [];

            if (!imports.includes(serverPolyfill)) {
              value.import = [serverPolyfill, ...imports];
            }
            entries[key] = value;
          }
        });

        return entries;
      };

      // Ensure Node's global object gets used without bundling a polyfill
      config.resolve = config.resolve || {};
      config.resolve.fallback = {
        ...(config.resolve.fallback || {}),
        global: false,
      };

      // Don't bundle ws and other native modules on the server
      config.externals = config.externals || [];
      config.externals.push({
        ws: 'commonjs ws',
        bufferutil: 'commonjs bufferutil',
        'utf-8-validate': 'commonjs utf-8-validate',
      });
    }

    if (config.optimization) {
      config.optimization = {
        ...config.optimization,
        moduleIds: "deterministic",
        runtimeChunk: "single",
        splitChunks: {
          chunks: "all",
          cacheGroups: {
            default: false,
            vendors: false,
            // Vendor chunk for node_modules
            vendor: {
              name: "vendor",
              chunks: "all",
              test: /node_modules/,
              priority: 20,
            },
            // Common chunk for shared code
            common: {
              name: "common",
              minChunks: 2,
              chunks: "all",
              priority: 10,
              reuseExistingChunk: true,
              enforce: true,
            },
            // Separate chunks for large libraries
            framer: {
              test: /[\\/]node_modules[\\/](framer-motion)[\\/]/,
              name: "framer",
              chunks: "all",
              priority: 30,
            },
            radix: {
              test: /[\\/]node_modules[\\/](@radix-ui)[\\/]/,
              name: "radix",
              chunks: "all",
              priority: 30,
            },
            langchain: {
              test: /[\\/]node_modules[\\/](@langchain)[\\/]/,
              name: "langchain",
              chunks: "all",
              priority: 30,
            },
          },
        },
      };
    }

    // Ensure SVGs can be imported as React components
    config.module.rules.push({
      test: /\.svg$/i,
      issuer: /\.[jt]sx?$/,
      use: [
        {
          loader: require.resolve("@svgr/webpack"),
          options: {
            svgo: true,
            titleProp: true,
          },
        },
      ],
    });

    return config;
  },

  // Headers for caching and performance
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          {
            key: "X-DNS-Prefetch-Control",
            value: "on",
          },
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains; preload",
          },
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "X-Frame-Options",
            value: "DENY",
          },
          {
            key: "Referrer-Policy",
            value: "origin-when-cross-origin",
          },
        ],
      },
      {
        source: "/static/(.*)",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
      {
        source: "/_next/static/(.*)",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
      {
        source: "/favicon.svg",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=86400, must-revalidate",
          },
        ],
      },
    ];
  },
};

export default withAnalyzer(nextConfig);
