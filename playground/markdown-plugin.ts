import { createServer, type Plugin, type ResolvedConfig, type ViteDevServer } from "vite";
import type { markdownAssets } from "./markdown-pages";

async function loadMarkdown(server: ViteDevServer) {
  const module = await server.ssrLoadModule("/playground/markdown-pages.ts") as {
    markdownAssets: typeof markdownAssets;
  };
  return module.markdownAssets;
}

export function playgroundMarkdown(): Plugin {
  let config: ResolvedConfig;

  return {
    name: "sato-playground-markdown",
    configResolved(resolved) {
      config = resolved;
    },
    configureServer(server) {
      server.middlewares.use(async (request, response, next) => {
        const [path, query] = request.url?.split("?", 2) ?? [];
        const params = new URLSearchParams(query);
        if (params.has("import") || params.has("raw") || params.has("url")) return next();
        const isMarkdown = path?.endsWith(".md")
          && (path.startsWith("/markdown/") || path.startsWith("/skills/sato-ui/"));
        if (path !== "/llms.txt" && !isMarkdown) return next();

        try {
          for (const page of await loadMarkdown(server)) {
            if (path !== `/${page.path}`) continue;
            response.setHeader("Content-Type", "text/plain; charset=utf-8");
            response.end(page.markdown);
            return;
          }
          response.statusCode = 404;
          response.end("Markdown page not found");
        } catch (error) {
          next(error);
        }
      });
    },
    async generateBundle() {
      if (config.build.lib) return;
      // Use Vite's module loader for the same JSX and raw imports used by the playground.
      const server = await createServer({
        configFile: false,
        root: config.root,
        appType: "custom",
        server: { middlewareMode: true, watch: null, ws: false },
      });
      try {
        for (const { path, markdown } of await loadMarkdown(server)) {
          this.emitFile({ type: "asset", fileName: path, source: markdown });
        }
      } finally {
        await server.close();
      }
    },
  };
}
