import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  build: {
    // three.js is ~560 kB (≈140 kB gzip) but lives in its own lazy chunk,
    // loaded after first paint by src/components/AnimalHero.tsx.
    chunkSizeWarningLimit: 600,
  },
});
