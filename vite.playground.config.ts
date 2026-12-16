import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";

import { playgroundMarkdown } from "./playground/markdown-plugin.ts";

export default defineConfig({
  base: "./",
  plugins: [react(), tailwindcss(), playgroundMarkdown()],
  build: { outDir: "dist-playground" },
});
