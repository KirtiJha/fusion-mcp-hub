import type { NextConfig } from "next";
import withBundleAnalyzer from '@next/bundle-analyzer';

// Bundle analyzer
const withAnalyzer = withBundleAnalyzer({
  enabled: process.env.ANALYZE === 'true',
});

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
    'vectordb',
    'lancedb',
    '@lancedb/lancedb',
    '@lancedb/lancedb-darwin-x64',
    '@lancedb/lancedb-darwin-arm64',
    '@lancedb/lancedb-linux-x64-gnu',
    '@lancedb/lancedb-linux-arm64-gnu',
    '@lancedb/lancedb-win32-x64-msvc',
    '@lancedb/vectordb-darwin-x64',
    '@lancedb/vectordb-darwin-arm64',
    '@lancedb/vectordb-linux-x64-gnu',
    '@lancedb/vectordb-win32-x64-msvc',
    '@xenova/transformers',
    'onnxruntime-node',
    'sharp',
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

  // Include only the Linux GNU binary for Vercel (x64) for specific routes
  outputFileTracingIncludes: {
    '/api/vector-search/**': ['node_modules/@lancedb/lancedb-linux-x64-gnu/**/*'],
    '/api/vector-search': ['node_modules/@lancedb/lancedb-linux-x64-gnu/**/*'],
    '/api/composition/workflow/analyze': ['node_modules/@lancedb/lancedb-linux-x64-gnu/**/*'],
    '/api/composition/workflow/generate': ['node_modules/@lancedb/lancedb-linux-x64-gnu/**/*'],
    '/api/workflow/analyze': ['node_modules/@lancedb/lancedb-linux-x64-gnu/**/*'],
    '/api/custom-servers': ['node_modules/@lancedb/lancedb-linux-x64-gnu/**/*'],
  },

  // Exclude unused platform binaries to reduce bundle size
  outputFileTracingExcludes: {
    '/api/**': [
      'node_modules/@lancedb/lancedb-linux-x64-musl',
      'node_modules/@lancedb/lancedb-linux-arm64-musl',
      'node_modules/@lancedb/lancedb-linux-arm64-gnu',
      'node_modules/@lancedb/lancedb-darwin-x64',
      'node_modules/@lancedb/lancedb-darwin-arm64',
      'node_modules/@lancedb/lancedb-win32-x64-msvc',
      'node_modules/@lancedb/vectordb-darwin-x64',
      'node_modules/@lancedb/vectordb-darwin-arm64',
      'node_modules/@lancedb/vectordb-win32-x64-msvc',
    ],
  },

  // Webpack optimizations
  webpack: (config, { isServer }) => {
    if (isServer) {
      // Don't bundle ws and other native modules on the server
      config.externals = config.externals || [];
      config.externals.push({
        ws: 'commonjs ws',
        bufferutil: 'commonjs bufferutil',
        'utf-8-validate': 'commonjs utf-8-validate',
        '@lancedb/lancedb': 'commonjs @lancedb/lancedb',
      });
    }

    // Ignore .node files (native binaries) - they should not be bundled
    config.module = config.module || {};
    config.module.rules = config.module.rules || [];
    config.module.rules.push({
      test: /\.node$/,
      use: 'node-loader',
    });

    // Also add as external to prevent bundling attempts
    config.externals = config.externals || [];
    if (Array.isArray(config.externals)) {
      config.externals.push(/\.node$/);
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
