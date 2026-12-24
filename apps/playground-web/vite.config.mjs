import { themes } from "@luma/core";
import { existsSync, readFileSync } from "node:fs";
import { defineConfig } from "vite";

const baseline = new URL("./.baseline/design-system.html", import.meta.url);

export default defineConfig({
  plugins: [
    {
      name: "initial-theme",
      transformIndexHtml() {
        const desks = Object.fromEntries(
          Object.entries(themes).map(([name, theme]) => [name, theme.desk]),
        );
        return [
          {
            tag: "script",
            injectTo: "head-prepend",
            children: `(() => {
          const desks = ${JSON.stringify(desks)};
          let saved;
          try { saved = localStorage.getItem("theme"); } catch {}
          document.documentElement.style.backgroundColor = Object.hasOwn(desks,saved) ? desks[saved] : desks["Sage Light"];
        })();`,
          },
        ];
      },
    },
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
