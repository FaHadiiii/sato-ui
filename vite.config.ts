import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vitest/config";

import { playgroundMarkdown } from "./playground/markdown-plugin.ts";

export default defineConfig({
  resolve: { alias: { "sato-ui": fileURLToPath(new URL("./src/index.ts", import.meta.url)) } },
  plugins: [react(), tailwindcss(), playgroundMarkdown()],
  build: {
    lib: {
      entry: "src/index.ts",
      formats: ["es"],
      fileName: "index",
    },
    rollupOptions: {
      external: [
        "react",
        "react-dom",
        "react/jsx-runtime",
        "clsx",
        "tailwind-merge",
        "class-variance-authority",
        "@remixicon/react",
        /^@tiptap\//,
        /^@base-ui\/react(\/.*)?$/,
      ],
    },
    sourcemap: true,
    emptyOutDir: true,
  },
  test: {
    environment: "jsdom",
    setupFiles: ["./vitest.setup.ts"],
    css: false,
  },
});
