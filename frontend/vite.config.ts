import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  // Pre-bundle deps used only by lazily loaded pages so the dev server doesn't
  // re-optimise and force a reload the first time those pages are opened.
  optimizeDeps: {
    include: ["react-hook-form", "chart.js", "react-chartjs-2"],
  },
  server: {
    port: 5173,
    host: true,
    proxy: {
      "/api": {
        target: "http://127.0.0.1:8000",
        changeOrigin: true,
      },
    },
  },
});
