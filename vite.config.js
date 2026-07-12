import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  // Relative base so the same build works at any path: the GitHub Pages project
  // subpath (mikal89.github.io/portfolio/) now and a root custom domain later.
  base: "./",
  plugins: [react()],
  server: {
    host: "127.0.0.1"
  },
  preview: {
    host: "127.0.0.1"
  }
});
