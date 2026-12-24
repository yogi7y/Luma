// @vitest-environment jsdom
import { expect, it, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { Tabs, OTPField, LumaProvider, Switch } from "@luma/web";
import {
  themeNames,
  roleNames,
  typography,
  series,
  cleanAmount,
} from "@luma/core";
afterEach(cleanup);
it("ships the complete theme and role sets", () => {
  expect(themeNames).toHaveLength(8);
  expect(roleNames).toHaveLength(17);
  expect(typography("display", true).fontSize).toBe(34);
  expect(cleanAmount("$54.300")).toBe("54.30");
});
it("breaks the curve across missing measurements", () => {
  expect(
    series(
      [2, null, 4].map((value) => ({ value, label: "" })),
      100,
      50,
    ).path,
  ).toEqual("M0 25M100 0");
});
it("supports arrow navigation and keyboard activation", async () => {
  function Demo() {
    const [v, set] = useState("One"),
      [on, toggle] = useState(false);
    return (
      <LumaProvider>
        <Tabs options={["One", "Two"]} value={v} onChange={set} />
        <Switch checked={on} label="Enabled" onChange={toggle} />
      </LumaProvider>
    );
  }
  render(<Demo />);
  const user = userEvent.setup();
  await user.tab();
  await user.keyboard("{ArrowRight}");
  expect(document.activeElement).toBe(screen.getByText("Two"));
  expect(document.activeElement?.getAttribute("aria-pressed")).toBe("true");
  await user.tab();
  await user.keyboard(" ");
  expect((screen.getByRole("switch") as HTMLInputElement).checked).toBe(true);
});
it("accepts only six digits in a pasted code", async () => {
  function Demo() {
    const [v, set] = useState("");
    return <OTPField label="Code" value={v} onChange={set} />;
  }
  render(<Demo />);
  const user = userEvent.setup();
  await user.click(screen.getByLabelText("Code"));
  await user.paste("12-34567");
  expect(screen.getByDisplayValue("123456")).toBeTruthy();
});
