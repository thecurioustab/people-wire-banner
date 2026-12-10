import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  // relative asset paths, so the built demo works on GitHub Pages (served from /<repo-name>/)
  base: "./",
  server: { port: 5179, strictPort: true },
});
