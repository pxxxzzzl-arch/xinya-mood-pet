import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  // Relative assets work locally and under GitHub Pages project paths.
  // The deployment workflow also passes /<repository>/ explicitly via --base.
  base: "./",
});
