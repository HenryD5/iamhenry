import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  // h5wasm carga su WebAssembly desde node_modules: no se empaqueta.
  serverExternalPackages: ["h5wasm"],
  partialPrefetching: true,
  experimental: {
    serverActions: {
      // Única Server Action: el formulario de contacto (texto, sin archivos).
      bodySizeLimit: "16kb",
    },
  },
  images: {
    localPatterns: [
      { pathname: "/images/**", search: "" },
      { pathname: "/blog/media/**", search: "" },
    ],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default withNextIntl(nextConfig);
