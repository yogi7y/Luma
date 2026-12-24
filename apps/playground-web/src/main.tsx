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
import { SunMedium, Search, PanelRight, ChevronDown } from "lucide-react";
import {
  LumaProvider,
  Text,
  Stack,
  Row,
  Card,
  Button,
  Tabs,
  Select,
  Field,
  CurrencyField,
  OTPField,
  DateRange,
  Switch,
  Canvas,
  CommandMenu,
  Chart,
} from "@luma/web";
import { themeNames, spacing, radii, type Theme } from "@luma/core";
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
export function Cap({ title, tail }: { title: Topic; tail?: string }) {
  return (
    <div className="cap">
      <FoundationTitle topic={title} />
      <span>{tail}</span>
    </div>
  );
}
export function Measures() {
  return (
    <>
      <section id="space">
        <Cap title="Spacing" tail="4 px base · 2 px adjustment" />
        <div className="frame">
          <ul className="dimensions">
            {spacing.map((n) => (
              <li key={n}>
                <i style={{ width: n }} />
                {n} px
              </li>
            ))}
          </ul>
        </div>
      </section>
      <section id="radius">
        <Cap title="Border radius" tail="Continuous corners · Squircle" />
        <div className="frame">
          <ul className="dimensions">
            {radii.map((n) => (
              <li key={n}>
                <i style={{ borderRadius: n }} />
                <span>
                  {n} px{n === 17 && <strong>Default</strong>}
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
export function Foundations({
  theme,
  onTheme,
}: {
  theme: Theme;
  onTheme: (theme: Theme) => void;
}) {
  return (
    <FoundationGuide
      themeControl={
        <ThemeSelect label="Canvas theme" theme={theme} onChange={onTheme} />
      }
    >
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
      <Select
        label={label}
        options={themeNames}
        value={theme}
        onChange={onChange}
      />
      <ChevronDown aria-hidden="true" size={16} />
    </div>
  );
}
export function Components({
  onNavigate,
  theme,
  onTheme,
}: {
  theme: Theme;
  onTheme: (t: Theme) => void;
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
        <div className="canvas-theme">
          <ThemeSelect label="Canvas theme" theme={theme} onChange={onTheme} />
        </div>
        {panel === "Button" ? (
          <ButtonDetails />
        ) : panel && panel !== "Floating" && panel !== "Flush" ? (
          <Inspector name={panel} flush={flush} setFlush={setFlush} />
        ) : null}
      </Canvas>
    </>
  );
}
function pageIndex(hash: string) {
  return Math.max(
    0,
    pages.findIndex((p) => p.toLowerCase() === hash.slice(1)),
  );
}
export function App() {
  const heading = React.useRef<HTMLHeadingElement>(null);
  const [navigation, requestFocus] = useState(0);
  useEffect(() => {
    if (navigation) {
      scrollTo(0, 0);
      heading.current?.focus({ preventScroll: true });
    }
  }, [navigation]);
  const [theme, setTheme] = useState<Theme>(
      themeNames.find((n) => n === localStorage.getItem("theme")) ||
        "Sage Light",
    ),
    [page, go] = useState(() => pageIndex(location.hash)),
    [menu, open] = useState(false);
  function navigate(i: number) {
    go(i);
    history.replaceState(null, "", "#" + pages[i].toLowerCase());
    requestFocus((n) => n + 1);
  }
  useEffect(() => {
    localStorage.setItem("theme", theme);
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
        /^[1-2]$/.test(e.key) &&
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
              title={i < 2 ? "⌘ / Ctrl + " + (i + 1) : undefined}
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
      {page < 2 && (
        <main data-canvas-group="">
          <Stack gap={8}>
            <h1 ref={heading} tabIndex={-1}>
              {pages[page]}
            </h1>
            <p>{descriptions[page]}</p>
          </Stack>
          {
            [
              <Foundations theme={theme} onTheme={setTheme} />,
              <Components
                theme={theme}
                onTheme={setTheme}
                onNavigate={(href) => navigate(pageIndex(href))}
              />,
            ][page]
          }
        </main>
      )}
      {menu && (
        <CommandMenu
          commands={Object.fromEntries([
            ...pages.slice(0, 2).map((p, i) => [p, () => navigate(i)]),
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
