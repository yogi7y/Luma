import { ViewCode } from "./ViewCode";
import { Approval, approvalDescription } from "./Approval";
import { ChartsGallery, chartTitles } from "./ChartsGallery";

import { Patterns, patterns, GalleryIndex, applications } from "./Patterns";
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
import {
  SunMedium,
  Search,
  PanelRight,
  Layers,
  Component,
  LayoutTemplate,
  AppWindow,
  Palette,
} from "lucide-react";
import {
  LumaProvider,
  Text,
  Stack,
  Row,
  Card,
  Button,
  Dropdown,
  CurrencyField,
  Canvas,
  dismissCanvasGroup,
  CommandMenu,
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
        <ViewCode name={"Spacing"} />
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
        <ViewCode name={"Border radius"} />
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
        <ViewCode name={"Elevation"} />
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
      <FeedbackGallery iconsOnly />
    </FoundationGuide>
  );
}
function ApplicationTheme({
  theme,
  choose,
}: {
  theme: Theme;
  choose: (t: Theme) => void;
}) {
  const [open, show] = useState(false),
    root = React.useRef<HTMLDivElement>(null);
  function close() {
    show(false);
    root.current?.querySelector("button")?.focus({ preventScroll: true });
  }
  React.useLayoutEffect(() => {
    if (open) root.current?.querySelector("input")?.click();
  }, [open]);
  return (
    <div
      ref={root}
      className="application-theme"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null))
          show(false);
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          e.preventDefault();
          e.stopPropagation();
          close();
        }
      }}
    >
      <Button
        variant="secondary"
        className="code-float code-fixed"
        title="Change theme"
        aria-label="Change theme"
        aria-expanded={open}
        onPress={() => show(!open)}
      >
        <Palette size={18} />
      </Button>
      {open && (
        <ThemeSelect
          theme={theme}
          label="Theme"
          onChange={(t) => {
            choose(t);
            close();
          }}
        />
      )}
    </div>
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
    [panel, open] = useState<
      ComponentName | "Button" | "Floating" | "Flush" | ""
    >(""),
    [flush, setFlush] = useState(false),
    [request, requestOpen] = useState(0),
    [collapsed, collapse] = useState(false);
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
      {sample(
        "CurrencyField",
        <CurrencyField label="Amount (USD)" value={amount} onChange={set} />,
      )}
      <section id="canvas-example">
        <ViewCode name={"Canvas"} />
        <div className="cap">
          <h2>
            <button
              type="button"
              className="inspect-title"
              aria-description={approvalDescription("Canvas")}
              aria-expanded={panel === "Canvas" && !collapsed}
              onClick={(e) => {
                e.currentTarget.focus({ preventScroll: true });
                reveal("Canvas");
              }}
            >
              Canvas
              <Approval name={"Canvas"} />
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
  return [
    "#buttons",
    "#tabs",
    "#calendar",
    "#cards",
    "#checkbox",
    "#switch",
    "#slider",
    "#dropdown",
  ].includes(hash);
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
  "Dropdown",
  "TextArea",
  "Tabs",
  "DatePicker",
  "Breadcrumbs",
  "CurrencyField",
  "Canvas",
  "Status",
  "Callout",
  "Toast",
  "Confirmation",
  "Progress",
  "Card",
  "ListItem",
  "Avatar",
  "Accordion",
  "Divider",
];
const patternNames = patterns.map((pattern) => pattern.name);
const isPatternPage = () =>
  patterns.find(({ slug }) => location.hash === "#patterns/" + slug);
const currentApplication = () =>
  applications.find(({ slug }) => location.hash === "#applications/" + slug);
const commandIcons = {
  Foundations: Layers,
  Icons: Layers,
  Components: Component,
  Patterns: LayoutTemplate,
  Applications: AppWindow,
  ...Object.fromEntries(applications.map(({ name, icon }) => [name, icon])),
  ...Object.fromEntries(
    patternNames.map((name) => [name + " pattern", LayoutTemplate]),
  ),
  ...Object.fromEntries(componentNames.map((name) => [name, Component])),
  ...Object.fromEntries(themeNames.map((name) => [name, Palette])),
};
function initialTheme(): Theme {
  try {
    const saved = localStorage.getItem("theme");
    return themeNames.find((name) => name === saved) ?? "Sage Light";
  } catch {
    return "Sage Light";
  }
}
export function App() {
  const application = currentApplication();
  const fullPage = application || isPatternPage();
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
    if (navigation || fullPage) {
      const from = previousRoute.current;
      previousRoute.current = location.hash;
      if (
        (location.hash === "#patterns" && from.startsWith("#patterns/")) ||
        (location.hash === "#applications" && from.startsWith("#applications/"))
      ) {
        const link = Array.from(
          document.querySelectorAll<HTMLAnchorElement>("main a.pattern-link"),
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
          if (group) dismissCanvasGroup(group);
          trigger.scrollIntoView?.({ block: "start" });
          trigger.focus({ preventScroll: true });
          return;
        }
      }
      scrollTo(0, 0);
      (
        heading.current ??
        document.querySelector<HTMLElement>(".full-pattern h1")
      )?.focus({ preventScroll: true });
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
      if (
        e.key === "Escape" &&
        (isPatternPage() || currentApplication()) &&
        !e.defaultPrevented &&
        !document.querySelector(
          'dialog[open],.lu-canvas:not([data-state="closed"])',
        )
      ) {
        e.preventDefault();
        navigate(currentApplication() ? 3 : 2);
        return;
      }
      if (e.defaultPrevented || !(e.metaKey || e.ctrlKey)) return;
      if (e.key.toLowerCase() === "k") {
        e.preventDefault();
        open((v) => !v);
      } else if (
        /^[1-4]$/.test(e.key) &&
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
      {!fullPage && (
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
                title={"⌘ / Ctrl + " + (i + 1)}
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
      )}
      {fullPage && (
        <main
          className="full-pattern"
          aria-label={application ? "Application preview" : "Pattern preview"}
          tabIndex={-1}
        >
          {application && <ApplicationTheme theme={theme} choose={setTheme} />}
          <ViewCode
            key={location.hash}
            name={(application ?? isPatternPage())!.name}
            fixed
          />
          {application ? (
            <application.Demo key={application.slug} />
          ) : (
            <Patterns />
          )}
        </main>
      )}
      {!fullPage && (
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
              <GalleryIndex section="Applications" />,
            ][page]
          }
        </main>
      )}
      {menu && (
        <CommandMenu
          icons={commandIcons}
          commands={Object.fromEntries([
            ...pages.map((p, i) => [p, () => navigate(i)]),
            ...applications.map(({ name, slug }) => [
              name,
              () => {
                location.hash = "#applications/" + slug;
              },
            ]),
            ...patterns.map(({ name, slug }) => [
              name + " pattern",
              () => {
                location.hash = "#patterns/" + slug;
              },
            ]),
            [
              "Icons",
              () => {
                destination.current = "Icons";
                navigate(0);
              },
            ],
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
