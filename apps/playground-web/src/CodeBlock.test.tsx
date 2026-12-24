// @vitest-environment jsdom
import { afterEach, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { LumaProvider } from "@luma/web";
import { CodeBlock } from "./CodeBlock";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

const code =
  '<Field label="Project & team" value={name} onChange={e => setName(e.target.value)} />';

it.each(["Sage Light", "Rose Dark"] as const)(
  "highlights and copies exact TSX in %s",
  async (theme) => {
    const user = userEvent.setup();
    const { container } = render(
      <LumaProvider theme={theme}>
        <CodeBlock code={code} />
      </LumaProvider>,
    );
    expect(container.querySelector("pre code")?.textContent).toBe(code);
    expect(screen.getByText("label").className).not.toBe(
      screen.getByText('"Project & team"').className,
    );
    await user.tab();
    expect(document.activeElement).toBe(
      screen.getByRole("button", { name: "Copy code" }),
    );
    await user.keyboard("{Enter}");
    expect(await navigator.clipboard.readText()).toBe(code);
    expect(screen.getByRole("status").textContent).toContain("Copied");
  },
);

it("keeps multiline source selectable after a failed copy and clears feedback for new code", async () => {
  const user = userEvent.setup();
  vi.spyOn(navigator.clipboard, "writeText").mockRejectedValueOnce(
    new Error("Denied"),
  );
  const source =
    'const label = "<script>";\n// Keep this text\n<Button>{label}</Button>';
  const { container, rerender } = render(<CodeBlock code={source} />);
  await user.click(screen.getByRole("button", { name: "Copy code" }));
  expect(screen.getByRole("status").textContent).toMatch(/manually/);
  expect(container.querySelector("script")).toBeNull();
  expect(container.querySelector("code")?.textContent).toBe(source);
  rerender(<CodeBlock code={code} />);
  expect(screen.queryByText(/manually/)).toBeNull();
  await user.click(screen.getByRole("button", { name: "Copy code" }));
  expect(await navigator.clipboard.readText()).toBe(code);
});
