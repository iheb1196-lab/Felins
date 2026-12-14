import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig(({ mode }) => {
  // Keep admin cookies and product image URLs on the storefront origin.
  const { API_PROXY_TARGET } = loadEnv(mode, ".", "API_PROXY_TARGET");
  const proxy = { "/api": API_PROXY_TARGET || "http://127.0.0.1:4100" };

  return {
    plugins: [react()],
    server: {
      host: "127.0.0.1",
      port: 5175,
      proxy,
      // Keep Vite's default exclusions and protect any earlier local catalogue.
      fs: {
        deny: [
          ".env", ".env.*", "*.{crt,pem,key,p12,pfx,cer,der}", ".npmrc", ".yarnrc.yml",
          "**/.git/**", "**/.mongodb/**",
        ],
      },
      watch: { ignored: ["**/.mongodb/**"] },
    },
    preview: { proxy },
    build: {
      // three.js is ~560 kB (≈140 kB gzip) but lives in its own lazy chunk,
      // loaded after first paint by src/components/AnimalHero.tsx.
      chunkSizeWarningLimit: 600,
    },
  };
});
