import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";

import { playgroundMarkdown } from "./playground/markdown-plugin.ts";

export default defineConfig({
  base: "./",
  resolve: { alias: { "sato-ui": fileURLToPath(new URL("./src/index.ts", import.meta.url)) } },
  plugins: [react(), tailwindcss(), playgroundMarkdown()],
  build: { outDir: "dist-playground" },
});
