import { defineConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";
export default defineConfig({
  base: "./",
  plugins: [tailwindcss()],
  build: { outDir: "docs" },
  server: { proxy: { "/api": "http://127.0.0.1:3000" } },
});
