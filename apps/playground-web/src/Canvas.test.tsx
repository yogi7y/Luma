// @vitest-environment jsdom
import { useState } from "react";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { afterEach, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Canvas, LumaProvider } from "@luma/web";

const css = readFileSync(
  resolve(__dirname, "../../../packages/web/style.css"),
  "utf8",
).replace(/^@import .*$/gm, "");

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

for (const theme of ["Sage Light", "Rose Dark"] as const) {
  it(
    "keeps the narrow Canvas grip rounded and keyboard accessible in " + theme,
    async () => {
      vi.stubGlobal("innerWidth", 390);
      const user = userEvent.setup();
      function Example() {
        const [open, setOpen] = useState(false);
        return (
          <>
            <button onClick={() => setOpen(true)}>DatePicker</button>
            <Canvas
              title="DatePicker details"
              open={open}
              onClose={() => setOpen(false)}
            />
          </>
        );
      }
      render(
        <LumaProvider theme={theme}>
          <style>{css}</style>
          <Example />
        </LumaProvider>,
      );
      const trigger = screen.getByRole("button", { name: "DatePicker" });
      await user.tab();
      expect(document.activeElement).toBe(trigger);
      await user.keyboard("{Enter}");
      const grip = screen.getByRole("separator", { name: "Resize canvas" });
      expect(document.activeElement).toBe(grip);
      const style = getComputedStyle(grip);
      expect(style.width).toBe("40px");
      expect(style.height).toBe("104px");
      expect(style.borderRadius).toBe("17px");
      expect(style.outline).toContain("2px solid");
      expect(style.outlineOffset).toBe("-3px");
      await user.keyboard("{End}");
      expect(grip.getAttribute("aria-valuenow")).toBe("370");
      await user.keyboard("{Escape}");
      expect(document.activeElement).toBe(trigger);
    },
  );
}
