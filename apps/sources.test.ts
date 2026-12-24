import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { it, expect } from "vitest";
import * as web from "./playground-web/src/sources.generated";
import * as native from "./playground-native/sources.generated";
for (const [platform, { files, examples }] of Object.entries({ web, native }))
  it(platform + " bundles complete allowlisted product files", () => {
    for (const [path, code] of Object.entries(files)) {
      expect(path).toMatch(/^(packages|apps)\/[-a-zA-Z0-9/]+\.(ts|tsx|css)$/);
      expect(code).toBe(readFileSync(resolve(__dirname, "..", path), "utf8"));
    }
    for (const paths of Object.values(examples))
      for (const path of paths) expect(files[path]).toBeTruthy();
    expect(examples["Pie chart"][0]).toBe(
      "packages/" + platform + "/src/Charts.tsx",
    );
    expect(examples["Project tracker"][0]).toMatch(/Kanban.tsx$/);
  });
