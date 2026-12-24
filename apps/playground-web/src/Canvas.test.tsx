// @vitest-environment jsdom
import { useState } from "react";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { afterEach, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Canvas, LumaProvider, Toast } from "@luma/web";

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

for (const theme of ["Sage Light", "Rose Dark"] as const) {
  it.each([true, false])(
    "keeps exposed corners rounded in " + theme + " flush=%s",
    (flush) => {
      render(
        <LumaProvider theme={theme}>
          <style>{css}</style>
          <Canvas title="Example" flush={flush} onClose={() => {}} />
        </LumaProvider>,
      );
      const panel = screen.getByRole("region", { name: "Example" });
      expect(getComputedStyle(panel).borderRadius).toBe(
        flush ? "24px 0 0 24px" : "24px",
      );
      expect(
        getComputedStyle(panel.querySelector(".lu-content")!).borderRadius,
      ).toBe("inherit");
    },
  );
  it(
    "uses four solid semantic toast tones and a dark shadow in " + theme,
    () => {
      const feedback = readFileSync(
        resolve(__dirname, "../../../packages/web/Feedback.css"),
        "utf8",
      );
      const tones = ["info", "warning", "success", "error"] as const;
      render(
        <LumaProvider theme={theme}>
          <style>{feedback}</style>
          {tones.map((tone) => (
            <Toast
              key={tone}
              duration={0}
              message={tone}
              tone={tone}
              onDismiss={() => {}}
            />
          ))}
        </LumaProvider>,
      );
      for (const tone of tones) {
        const message = screen.getByText(tone);
        expect(message.getAttribute("role")).toBe(
          tone === "error" ? "alert" : "status",
        );
        const toast = message.parentElement!;
        expect(toast.style.color).toBe("var(--" + tone + ")");
        expect(toast.style.backgroundColor).toBe(
          "var(--feedback-" + tone + "-tint)",
        );
        expect(getComputedStyle(toast).boxShadow).toContain("var(--shadow)");
      }
    },
  );
}
