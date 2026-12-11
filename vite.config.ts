import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { resolve } from "node:path";

export default defineConfig({
  plugins: [react()],
  base: "/StudioPortfolio/",
  server: { port: 5173, host: true },
  build: {
    rollupOptions: {
      input: {
        main: resolve(process.cwd(), "index.html"),
        board: resolve(process.cwd(), "archive.html"),
      },
    },
  },
});
