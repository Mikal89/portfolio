import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// iPhone and iPad layouts are for touch: App puts .touch-ui on <html> there, and every
// :hover rule only applies without it, or once a trackpad or mouse is in use (.has-pointer).
// :where() keeps each rule's specificity unchanged.
function touchSafeHover() {
  return {
    postcssPlugin: "touch-safe-hover",
    Rule(rule) {
      if (!rule.selector.includes(":hover") || rule.selector.includes("touch-ui")) return;
      rule.selectors = rule.selectors.map((selector) => (selector.includes(":hover") ? `:where(html:not(.touch-ui), html.has-pointer) ${selector}` : selector));
    },
  };
}

export default defineConfig({
  // Relative base so the same build works at any path: the GitHub Pages project
  // subpath (mikal89.github.io/portfolio/) now and a root custom domain later.
  base: "./",
  plugins: [react()],
  css: { postcss: { plugins: [touchSafeHover()] } },
  server: {
    host: "127.0.0.1"
  },
  preview: {
    host: "127.0.0.1"
  }
});
