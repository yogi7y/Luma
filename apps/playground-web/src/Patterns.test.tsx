// @vitest-environment jsdom
import { afterEach, expect, it, vi } from "vitest";
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import { LumaProvider } from "@luma/web";
import userEvent from "@testing-library/user-event";
import { Patterns } from "./Patterns";

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  history.replaceState(null, "", "#patterns");
});
function navigate(path: string) {
  act(() => {
    history.replaceState(null, "", "#patterns" + path);
    window.dispatchEvent(new HashChangeEvent("hashchange"));
  });
}
for (const theme of ["Sage Light", "Rose Dark"] as const) {
  function mount(path = "") {
    navigate(path);
    render(
      <LumaProvider theme={theme}>
        <Patterns />
      </LumaProvider>,
    );
  }
  it(
    "opens full-page patterns from a single keyboard-accessible list in " +
      theme,
    async () => {
      const user = userEvent.setup();
      mount();
      const links = {
        Loading: "Files",
        Empty: "No lists yet",
        Error: "Activity unavailable",
      };
      for (const [name, title] of Object.entries(links)) {
        const list = screen.getByRole("list", { name: "Patterns" });
        expect(within(list).getAllByRole("listitem")).toHaveLength(3);
        const link = within(list).getByRole("link", { name: new RegExp(name) });
        expect(link.getAttribute("href")).toBe(
          "#patterns/" + name.toLowerCase(),
        );
        expect(link.querySelectorAll("svg")).toHaveLength(2);
        link.focus();
        await user.keyboard("{Enter}");
        const heading = await screen.findByRole("heading", {
          level: 1,
          name: title,
        });
        expect(heading.tabIndex).toBe(-1);
        expect(heading.closest(".pattern-page")).toBeTruthy();
        expect(screen.queryByRole("link")).toBeNull();
        expect(
          document.querySelector(
            ".pattern-stage, .lu-card, .inspect-title, .lu-canvas, header",
          ),
        ).toBeNull();
        navigate("");
      }
    },
  );
  it("loads and refreshes files on a deep link in " + theme, () => {
    vi.useFakeTimers();
    mount("/loading");
    const heading = screen.getByRole("heading", { name: "Files" });
    expect(screen.getByText("Loading files…")).toBeTruthy();
    act(() => vi.advanceTimersByTime(3000));
    expect(screen.getByText("Project brief")).toBeTruthy();
    fireEvent.click(screen.getByText("Reload files"));
    expect(screen.getByText("Loading files…")).toBeTruthy();
    act(() => vi.advanceTimersByTime(3000));
    expect(screen.getByText("3 files loaded")).toBeTruthy();
    expect(heading.isConnected).toBe(true);
  });
  it("creates a list and recovers from a failed connection in " + theme, () => {
    vi.useFakeTimers();
    mount("/empty");
    fireEvent.click(screen.getByText("Create list"));
    expect(document.activeElement).toBe(screen.getByLabelText("List name"));
    expect(screen.getByText("Save list").hasAttribute("disabled")).toBe(true);
    fireEvent.change(screen.getByLabelText("List name"), {
      target: { value: "Weekend plans" },
    });
    fireEvent.click(screen.getByText("Save list"));
    expect(screen.getByText("Weekend plans")).toBeTruthy();
    expect(screen.queryByText("Start over")).toBeNull();
    navigate("/error");
    expect(screen.queryByText("Weekend plans")).toBeNull();
    fireEvent.click(screen.getByText("Try again"));
    expect(screen.getByText("Refreshing activity…")).toBeTruthy();
    expect(screen.queryByText("Try again")).toBeNull();
    act(() => vi.advanceTimersByTime(1200));
    expect(screen.getByText("Activity updated")).toBeTruthy();
    expect(screen.queryByText("Simulate error")).toBeNull();
  });
}
