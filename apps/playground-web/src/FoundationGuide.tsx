import { Approval, approvalDescription } from "./Approval";
import { CodeBlock } from "./CodeBlock";
import { createContext, useContext, useState, type ReactNode } from "react";
import { Canvas, Stack, Text, useTheme } from "@luma/web";
import {
  colorGuide,
  palette,
  spacing,
  radii,
  roleNames,
  themeNames,
} from "@luma/core";

function guide(theme: ReturnType<typeof useTheme>) {
  const colors = palette(theme);
  const { ramps, groups } = colorGuide(theme);
  return {
    "Type scale": {
      summary:
        "A type role sets the size, line height, weight and tracking for a piece of text.",
      rules:
        "Use Figtree throughout, including code. Keep metrics tabular. Headings, display and metrics tighten by 2% at 18–24 px and 3.5% above 24 px.",
      config:
        "Text defaults to body-md. Choose a kind from the " +
        roleNames.length +
        " roles. The desktop scale is the default. The mobile scale is available through the provider.",
      usage:
        "Pair a short heading with body text. Keep the label smaller than the value it describes.",
      code: `import { Stack, Text } from "@luma/web";

export function Total() {
  return <Stack gap={4}>
    <Text kind="label-md">Total</Text>
    <Text kind="metric-md">$84.00</Text>
  </Stack>;
}`,
    },
    Colors: {
      summary:
        "The provider applies one theme to all nested controls and surfaces.",
      rules:
        "Use role names for text, backgrounds and actions. Check the same interaction in Sage Light and Rose Dark.",
      config:
        "LumaProvider defaults to Sage Light. Its theme prop accepts " +
        themeNames.length +
        " built-in themes. The current theme is " +
        theme +
        ".",
      usage:
        "Set the theme once at the app root. Change the prop in place to preserve form state.",
      code: `import { LumaProvider, Button } from "@luma/web";
import "@luma/web/style.css";

export function App() {
  return <LumaProvider theme="${theme}">
    <Button>Save changes</Button>
  </LumaProvider>;
}`,
    },
    "Color palette": {
      summary:
        "The palette shows the individual colors behind the current theme.",
      rules:
        "Each theme has nine neutral shades, nine accent shades and four feedback colors. Lower shade numbers are lighter.",
      config:
        "Changing the theme updates the ramps. In " +
        theme +
        ", the accent family is " +
        ramps[1].name +
        ". The shade steps are fixed.",
      usage:
        "Use the ramps to compare shades or document a palette. For interface elements, choose a semantic role.",
      code: `import { colorGuide } from "@luma/core";

const { ramps } = colorGuide("${theme}");
const accents = ramps[1].swatches;
const signature = accents.find(s => s.label === "500");`,
    },
    "Semantic colors": {
      summary:
        "Semantic roles map a color to a job, such as separating rows or confirming a save.",
      rules:
        "Pair action fills with their matching foreground. Keep feedback colors consistent and include an icon and explicit text.",
      config:
        "The " +
        groups.length +
        " groups keep the same role names across themes. In " +
        theme +
        ", action uses " +
        colors.brand +
        " and on action uses " +
        colors.on +
        ".",
      usage:
        "Use a status for an outcome. Choose its tone and message, and let the component apply the matching tint and icon.",
      code: `import { Status } from "@luma/web";

export function SaveResult() {
  return <Status tone="success">Changes saved</Status>;
}`,
    },
    Spacing: {
      summary: "Space tells readers which controls belong together.",
      rules:
        "Work on a 4 px grid with 2 px adjustments. Use the shared steps of " +
        spacing.join(", ") +
        " px.",
      config:
        "Stack defaults to a 16 px gap and Row to 12 px. Both accept a numeric gap. Card supplies its own padding.",
      usage:
        "Keep related controls close and leave more space between field groups. Avoid adding a second layer of card padding.",
      code: `import { Stack, Field } from "@luma/web";

export function Contact() {
  return <Stack gap={24}>
    <Field label="Name" />
    <Field label="Email" type="email" />
  </Stack>;
}`,
    },
    "Border radius": {
      summary:
        "Continuous corners soften the transition between a straight edge and a curve.",
      rules:
        "Choose from " +
        radii.join(", ") +
        " px. Use 4 or 8 px for small details and 12 or 14 px for compact surfaces. Reserve circles and pills for intentional shapes. Rounded corners provide a fallback where continuous curves are unavailable.",
      config:
        "Standard fields and buttons use 17 px. Cards use 24 px. A custom surface can use the shared radius tokens through style.",
      usage:
        "Use a Card for a grouped surface. Apply the same corner treatment to custom surfaces with the lu-surface class.",
      code: `import { defaultRadius } from "@luma/core";
import { Stack } from "@luma/web";

export function Surface() {
  return <Stack className="lu-surface"
    style={{ borderRadius: defaultRadius, padding: 16,
      background: "var(--paper)" }}>
    Saved items
  </Stack>;
}`,
    },
    Elevation: {
      summary: "Elevation shows which surfaces sit above the current page.",
      rules:
        "Use a subtle divider on a resting surface, a light shadow on a control and a stronger shadow on a menu or dialog.",
      config:
        "Card is flat by default. Dialog supplies a shadow and backdrop. Neither exposes a numeric elevation prop.",
      usage:
        "Use a dialog for a decision that needs attention. Keep ordinary content in the page flow.",
      code: `import { Dialog } from "@luma/web";

export function Notice({ close }: { close: () => void }) {
  return <Dialog title="Review changes" onClose={close}>
    Check the delivery address before saving.
  </Dialog>;
}`,
    },
    Motion: {
      summary: "Local movement connects an action to its result.",
      rules:
        "Keep a press interruptible. Let a switch follow its new state. Respect reduced motion and keep the final state visible.",
      config:
        "The web switch uses a 285 ms spring. The component owns timing and easing. Pass checked and onChange to control the value.",
      usage:
        "Use a switch when the preference takes effect immediately. Test pointer and keyboard activation with motion both enabled and reduced.",
      code: `import { useState } from "react";
import { Switch } from "@luma/web";

export function Alerts() {
  const [enabled, setEnabled] = useState(false);
  return <Switch label="Alerts" checked={enabled}
    onChange={setEnabled} />;
}`,
    },
  };
}
export type Topic = keyof ReturnType<typeof guide>;
const Context = createContext<{
  active: Topic | null;
  show: (topic: Topic) => void;
} | null>(null);
export function FoundationTitle({
  topic,
  level: Heading = "h2",
  id,
}: {
  topic: Topic;
  level?: "h2" | "h3";
  id?: string;
}) {
  const ctx = useContext(Context);
  return (
    <Heading id={id}>
      {ctx ? (
        <button
          type="button"
          className="inspect-title"
          aria-description={approvalDescription(topic)}
          aria-expanded={ctx.active === topic}
          onClick={(event) => {
            event.currentTarget.focus({ preventScroll: true });
            ctx.show(topic);
          }}
        >
          {topic}
          <Approval name={topic} />
        </button>
      ) : (
        topic
      )}
    </Heading>
  );
}
export function FoundationGuide({ children }: { children: ReactNode }) {
  const theme = useTheme();
  const [active, set] = useState<Topic | null>(null),
    [request, bump] = useState(0),
    [collapsed, collapse] = useState(false);
  const entry = active && guide(theme)[active];
  return (
    <Context.Provider
      value={{
        active: collapsed ? null : active,
        show: (topic) => {
          set(topic);
          bump((n) => n + 1);
        },
      }}
    >
      {children}
      <Canvas
        title={active ? active + " details" : "Foundation details"}
        open={!!entry}
        onClose={() => set(null)}
        requestKey={request}
        onCollapsedChange={collapse}
      >
        {entry && (
          <>
            <Stack key={active} gap={24}>
              <Stack gap={8}>
                <Text kind="heading-lg">{active}</Text>
                <p>{entry.summary}</p>
              </Stack>
              <Stack gap={8}>
                <h3>Rules</h3>
                <p>{entry.rules}</p>
              </Stack>
              <Stack gap={8}>
                <h3>Configuration</h3>
                <p>{entry.config}</p>
              </Stack>
              <Stack gap={8}>
                <h3>Usage</h3>
                <p>{entry.usage}</p>
                <CodeBlock code={entry.code} />
              </Stack>
            </Stack>
          </>
        )}
      </Canvas>
    </Context.Provider>
  );
}
