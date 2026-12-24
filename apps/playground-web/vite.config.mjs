import { existsSync, readFileSync } from "node:fs";
import { defineConfig } from "vite";

const baseline = new URL("./.baseline/design-system.html", import.meta.url);

export default defineConfig({
  plugins: [
    {
      name: "local-reference",
      configureServer(server) {
        if (!existsSync(baseline)) return;
        const html = readFileSync(baseline);
        server.middlewares.use((request, response, next) => {
          if (
            request.url?.split("?")[0] !== "/reference.html" ||
            !["GET", "HEAD"].includes(request.method ?? "")
          )
            return next();
          response.setHeader("Content-Type", "text/html; charset=utf-8");
          response.setHeader("Cache-Control", "no-store");
          response.end(html);
        });
      },
    },
  ],
});
