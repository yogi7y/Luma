import { ChartsGallery, chartTitles } from "./ChartsGallery";
import { Patterns } from "./Patterns";
import {
  FoundationGuide,
  FoundationTitle,
  type Topic,
} from "./FoundationGuide";
import { CollectionsGallery } from "./CollectionsGallery";
import { ControlsGallery } from "./ControlsGallery";
import { FeedbackGallery } from "./FeedbackGallery";
import { Inspector, Sample, type ComponentName } from "./Inspector";
import { Buttons, ButtonDetails, Motion } from "./Buttons";
import { TypeScale } from "./TypeScale";
import { ColorGuide } from "./ColorGuide";
import React, { useState, useEffect, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { SunMedium, Search, PanelRight } from "lucide-react";
import {
  LumaProvider,
  Text,
  Stack,
  Row,
  Card,
  Button,
  Tabs,
  Dropdown,
  Field,
  CurrencyField,
  OTPField,
  DateRange,
  Switch,
  Canvas,
  dismissCanvasGroup,
  CommandMenu,
  Chart,
} from "@luma/web";
import {
  themeNames,
  spacing,
  radii,
  defaultRadius,
  palette,
  type Theme,
} from "@luma/core";
import "@luma/web/style.css";
import "./style.css";
const pages = ["Foundations", "Components", "Patterns", "Applications"];
const descriptions = [
  "Explore color, typography, spacing and shape.",
  "Try the controls, resize a panel and inspect the data.",
];
const data = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(
  (label, i) => ({ label, value: [12, 27, 21, 43, 39, 54, 42][i] }),
);
function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2>{title}</h2>
      {children}
    </section>
  );
}
export function Cap({ title }: { title: Topic }) {
  return (
    <div className="cap">
      <FoundationTitle topic={title} />
    </div>
  );
}
export function Measures() {
  return (
    <>
      <section id="space">
        <Cap title="Spacing" />
        <div className="frame">
          <ul className="dimensions">
            {spacing.map((n) => (
              <li key={n}>
                <i
                  style={{
                    width: n,
                    borderRadius: Math.min(4, Math.min(12, n) / 5),
                  }}
                />
                {n} px
              </li>
            ))}
          </ul>
        </div>
      </section>
      <section id="radius">
        <Cap title="Border radius" />
        <div className="frame">
          <ul className="dimensions">
            {radii.map((n) => (
              <li key={n}>
                <i style={{ borderRadius: n }} />
                <span>
                  {n} px{n === defaultRadius && <strong>Default</strong>}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <section id="elevation">
        <Cap title="Elevation" />
        <div className="frame elevations">
          {["Surface", "Control", "Menu", "Dialog"].map((n) => (
            <span key={n}>{n}</span>
          ))}
        </div>
      </section>
    </>
  );
}
export function Foundations({ theme }: { theme: Theme }) {
  return (
    <FoundationGuide>
      <TypeScale />
      <ColorGuide theme={theme} />
      <Measures />
      <Motion />
    </FoundationGuide>
  );
}
function ThemeSelect({
  label,
  theme,
  onChange,
}: {
  label: string;
  theme: Theme;
  onChange: (theme: Theme) => void;
}) {
  return (
    <div className="theme-select">
      <Dropdown
        clearable={false}
        label={label}
        options={themeNames}
        value={theme}
        onChange={(value) => {
          if (value) onChange(value);
        }}
      />
    </div>
  );
}
export function Components({
  onNavigate,
}: {
  onNavigate: (href: string) => void;
}) {
  const [amount, set] = useState("128.50"),
    [code, enter] = useState(""),
    [range, dates] = useState<[string, string]>(["2026-10-12", "2026-10-17"]),
    [on, toggle] = useState(true),
    [panel, open] = useState<
      ComponentName | "Button" | "Floating" | "Flush" | ""
    >(""),
    [flush, setFlush] = useState(false),
    [request, requestOpen] = useState(0),
    [collapsed, collapse] = useState(false),
    [tab, select] = useState("Week");
  function sample(name: ComponentName, children: ReactNode) {
    return (
      <Sample
        name={name}
        expanded={panel === name && !collapsed}
        reveal={() => reveal(name)}
      >
        {children}
      </Sample>
    );
  }
  function reveal(name: typeof panel) {
    open(name);
    requestOpen((n) => n + 1);
  }
  return (
    <>
      <Buttons
        expanded={panel === "Button" && !collapsed}
        inspect={() => reveal("Button")}
      />
      <ControlsGallery onNavigate={onNavigate} />
      <div className="grid">
        <Section title="Inputs">
          <Card gap={24} className="sample-group">
            {sample(
              "Field",
              <Field label="Receipt note" defaultValue="Studio supplies" />,
            )}
            {sample(
              "CurrencyField",
              <CurrencyField
                label="Amount (USD)"
                value={amount}
                onChange={set}
              />,
            )}
            {sample(
              "OTPField",
              <OTPField
                label="Verification code"
                value={code}
                onChange={enter}
              />,
            )}
            {sample("DateRange", <DateRange value={range} onChange={dates} />)}
            {sample(
              "Switch",
              <Switch label="Email receipt" checked={on} onChange={toggle} />,
            )}
          </Card>
        </Section>
        <Section title="Activity">
          <Card gap={24} className="sample-group">
            {sample(
              "Tabs",
              <Tabs
                options={["Week", "Month"]}
                value={tab}
                onChange={select}
              />,
            )}
            {sample(
              "Chart",
              <Chart
                data={
                  tab === "Week"
                    ? data
                    : data.slice(0, 4).map((p, i) => ({
                        ...p,
                        label: "W" + (i + 1),
                        value: p.value * 7,
                      }))
                }
                unit="tasks"
              />,
            )}
          </Card>
        </Section>
      </div>
      <section id="canvas-example">
        <div className="cap">
          <h2>
            <button
              type="button"
              className="inspect-title"
              aria-expanded={panel === "Canvas" && !collapsed}
              onClick={(e) => {
                e.currentTarget.focus({ preventScroll: true });
                reveal("Canvas");
              }}
            >
              Canvas
            </button>
          </h2>
        </div>
        <Card>
          <Row>
            {(["Floating", "Flush"] as const).map((v) => (
              <Button
                key={v}
                aria-expanded={panel === v && !collapsed}
                onPress={() => reveal(v)}
              >
                <PanelRight size={16} />
                {v}
              </Button>
            ))}
          </Row>
          <p>Drag the divider or focus it and use the left and right arrows.</p>
        </Card>
      </section>
      <FeedbackGallery />
      <CollectionsGallery />
      <ChartsGallery />
      <Canvas
        title={
          panel && panel !== "Floating" && panel !== "Flush"
            ? panel + " details"
            : "Canvas"
        }
        requestKey={request}
        open={!!panel}
        flush={panel === "Flush" || (panel === "Canvas" && flush)}
        onCollapsedChange={collapse}
        onClose={() => open("")}
      >
        {panel === "Button" ? (
          <ButtonDetails />
        ) : panel && panel !== "Floating" && panel !== "Flush" ? (
          <Inspector name={panel} flush={flush} setFlush={setFlush} />
        ) : null}
      </Canvas>
    </>
  );
}
function isCollectionLink(hash: string) {
  return hash === "#table" || hash === "#filters";
}
function pageIndex(hash: string) {
  if (isCollectionLink(hash)) return pages.indexOf("Components");
  return Math.max(
    0,
    pages.findIndex((p) => p.toLowerCase() === hash.slice(1).split("/")[0]),
  );
}
const componentNames = [
  ...chartTitles,
  "Buttons",
  "Checkbox",
  "RadioGroup",
  "Switch",
  "SegmentedControl",
  "Chip",
  "Slider",
  "Field",
  "Select",
  "Dropdown",
  "TextArea",
  "Tabs",
  "DatePicker",
  "Breadcrumbs",
  "SearchField",
  "Pagination",
  "CurrencyField",
  "OTPField",
  "DateRange",
  "Chart",
  "Canvas",
  "Status",
  "Callout",
  "Toast",
  "Tooltip",
  "Confirmation",
  "Command menu",
  "Icons",
  "Progress",
  "Skeleton",
  "Card",
  "List",
  "ListItem",
  "Avatar",
  "Accordion",
  "Divider",
  "Table",
  "DataTable",
  "Filters",
];
function initialTheme(): Theme {
  try {
    const saved = localStorage.getItem("theme");
    return themeNames.find((name) => name === saved) ?? "Sage Light";
  } catch {
    return "Sage Light";
  }
}
export function App() {
  const destination = React.useRef<string | null>(null);
  const previousRoute = React.useRef(location.hash);
  const heading = React.useRef<HTMLHeadingElement>(null);
  const [navigation, requestFocus] = useState(0);
  useEffect(() => {
    const group = heading.current?.closest("[data-canvas-group]");
    if (group && isCollectionLink(location.hash)) {
      previousRoute.current = location.hash;
      dismissCanvasGroup(group);
      const target = group.querySelector<HTMLButtonElement>(
        location.hash + " h2 .inspect-title",
      );
      target?.scrollIntoView?.({ block: "start" });
      target?.focus({ preventScroll: true });
      return;
    }
    if (navigation) {
      const from = previousRoute.current;
      previousRoute.current = location.hash;
      if (location.hash === "#patterns" && from.startsWith("#patterns/")) {
        const link = Array.from(
          document.querySelectorAll<HTMLAnchorElement>("main .pattern-link"),
        ).find((a) => a.hash === from);
        if (link) {
          link.focus();
          return;
        }
      }
      const name = destination.current;
      destination.current = null;
      if (name) {
        const trigger = Array.from(
          document.querySelectorAll<HTMLButtonElement>("main .inspect-title"),
        ).find((button) => button.textContent?.split(" · ")[0].trim() === name);
        if (trigger) {
          trigger.scrollIntoView?.({ block: "center" });
          trigger.focus({ preventScroll: true });
          trigger.click();
          return;
        }
      }
      scrollTo(0, 0);
      heading.current?.focus({ preventScroll: true });
    }
  }, [navigation]);
  const [theme, setTheme] = useState<Theme>(initialTheme),
    [page, go] = useState(() => pageIndex(location.hash)),
    [menu, open] = useState(false);
  function navigate(i: number, path = "") {
    const oldURL = location.href;
    history.replaceState(null, "", "#" + pages[i].toLowerCase() + path);
    window.dispatchEvent(
      new HashChangeEvent("hashchange", { oldURL, newURL: location.href }),
    );
  }
  useEffect(() => {
    document.documentElement.style.backgroundColor = palette(theme).desk;
    try {
      localStorage.setItem("theme", theme);
    } catch {
      /* Storage may be blocked in an embedded preview. */
    }
  }, [theme]);
  useEffect(() => {
    const sync = () => {
      go(pageIndex(location.hash));
      requestFocus((n) => n + 1);
    };
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (!(e.metaKey || e.ctrlKey)) return;
      if (e.key.toLowerCase() === "k") {
        e.preventDefault();
        open((v) => !v);
      } else if (
        /^[1-3]$/.test(e.key) &&
        !document.querySelector("dialog[open]")
      ) {
        e.preventDefault();
        navigate(+e.key - 1);
      }
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);
  return (
    <LumaProvider theme={theme}>
      <header>
        <Row gap={8}>
          <SunMedium size={32} color="var(--brand)" />
          <Text kind="heading-lg">Luma</Text>
        </Row>
        <nav>
          {pages.map((p, i) => (
            <Button
              variant="quiet"
              key={p}
              aria-pressed={page === i}
              title={i < 3 ? "⌘ / Ctrl + " + (i + 1) : undefined}
              onPress={() => navigate(i)}
            >
              {p}
            </Button>
          ))}
        </nav>
        <Row gap={4} data-canvas-access="">
          <Button
            aria-label="Search playground"
            variant="quiet"
            onPress={() => open(true)}
          >
            <Search size={17} />
            <span className="shortcut">⌘ K</span>
          </Button>
          <ThemeSelect label="Theme" theme={theme} onChange={setTheme} />
        </Row>
      </header>
      {page < 3 && (
        <main
          data-canvas-group=""
          onClick={(event) => {
            if (
              event.defaultPrevented ||
              event.button !== 0 ||
              event.metaKey ||
              event.ctrlKey ||
              event.shiftKey ||
              event.altKey
            )
              return;
            const link =
              event.target instanceof Element
                ? event.target.closest("a")
                : null;
            // Re-activating the current fragment does not dispatch hashchange.
            if (
              link &&
              link.getAttribute("href") === location.hash &&
              isCollectionLink(location.hash)
            ) {
              event.preventDefault();
              requestFocus((n) => n + 1);
            }
          }}
        >
          <Stack gap={8}>
            <h1 ref={heading} tabIndex={-1}>
              {pages[page]}
            </h1>
            {descriptions[page] && <p>{descriptions[page]}</p>}
          </Stack>
          {
            [
              <Foundations theme={theme} />,
              <Components onNavigate={(href) => navigate(pageIndex(href))} />,
              <Patterns />,
            ][page]
          }
        </main>
      )}
      {menu && (
        <CommandMenu
          commands={Object.fromEntries([
            ...pages.slice(0, 3).map((p, i) => [p, () => navigate(i)]),
            ...["Loading", "Empty", "Error"].map((name) => [
              name + " pattern",
              () => navigate(2, "/" + name.toLowerCase()),
            ]),
            ...componentNames.map((name) => [
              name,
              () => {
                destination.current = name;
                navigate(1);
              },
            ]),
            ...themeNames.map((t) => [t, () => setTheme(t)]),
          ])}
          onClose={() => open(false)}
        />
      )}
    </LumaProvider>
  );
}
const root = document.getElementById("root");
if (root) createRoot(root).render(<App />);
