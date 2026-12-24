import React, { useState, useEffect, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import {
  SunMedium,
  Search,
  Plus,
  ArrowRight,
  Check,
  PanelRight,
  Smartphone,
  Monitor,
  Mail,
} from "lucide-react";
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
  Status,
  Canvas,
  CommandMenu,
  Chart,
} from "@luma/web";
import {
  themeNames,
  colorGuide,
  roleNames,
  typography,
  spacing,
  radii,
  currency,
  type Theme,
} from "@luma/core";
import "@luma/web/style.css";
import "./style.css";
const pages = ["Foundations", "Components", "Patterns", "Applications"];
const descriptions = [
  "Explore color, typography, spacing and shape.",
  "Try the controls, resize a panel and inspect the data.",
  "Walk through everyday tasks and recovery states.",
  "Explore the same workflow on desktop and phone.",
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
function Foundations({ theme }: { theme: Theme }) {
  const [sample, write] = useState(""),
    [scale, setScale] = useState("Desktop"),
    [all, show] = useState(false),
    [expanded, expand] = useState(false),
    [copied, copy] = useState("");
  const colors = colorGuide(theme);
  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => copy(""), 3000);
    return () => clearTimeout(timer);
  }, [copied]);
  async function copyColor(value: string) {
    try {
      await navigator.clipboard.writeText(value);
      copy("Copied " + value);
    } catch {
      copy("Copy manually · " + value);
    }
  }
  return (
    <>
      <section>
        <Row className="between" style={{ marginBottom: 16 }}>
          <h2>Colors</h2>
          <Button
            variant="secondary"
            aria-expanded={expanded}
            onPress={() => expand(!expanded)}
          >
            {expanded ? "Show fewer colors" : "Show all colors"}
          </Button>
        </Row>
        <Card gap={20}>
          <Row className="between">
            <h3>{theme}</h3>
            <small role="status">
              {copied || "Select any swatch to copy its value"}
            </small>
          </Row>
          {colors.ramps.map((r) => (
            <Stack key={r.name} gap={8}>
              <Text kind="label-md">{r.name}</Text>
              <div className="swatches">
                {r.swatches.map(({ label, color, reference }) => (
                  <button
                    key={label}
                    title={"Copy " + reference + " (" + color + ")"}
                    aria-label={"Copy " + reference + " " + color}
                    onClick={() => copyColor(color)}
                  >
                    <i style={{ background: color }} />
                    {label}
                  </button>
                ))}
              </div>
            </Stack>
          ))}
          {expanded &&
            colors.groups.map((g) => (
              <Stack key={g.name} gap={8}>
                <h3>{g.name}</h3>
                {g.items.map((item) => (
                  <div key={item.key} className="role-row">
                    <button
                      title={"Copy " + item.color}
                      onClick={() => copyColor(item.color)}
                    >
                      <i style={{ background: item.color }} />
                      {item.label}
                    </button>
                    <small>{item.description}</small>
                    <Text kind="code-sm">{item.reference}</Text>
                  </div>
                ))}
              </Stack>
            ))}
        </Card>
        {copied && (
          <button className="copy-note" onClick={() => copy("")}>
            {copied}
          </button>
        )}
      </section>
      <Section title="Typography">
        <Card gap={24}>
          <Row className="between">
            <Text kind="heading-md">Figtree</Text>
            <Row>
              <input
                className="lu-field"
                placeholder="Type a sample"
                aria-label="Sample text"
                value={sample}
                onChange={(e) => write(e.target.value)}
              />
              <Tabs
                options={["Desktop", "Mobile"]}
                value={scale}
                onChange={setScale}
              />
            </Row>
          </Row>
          {roleNames
            .filter((r, i) => all || [0, 2, 6, 9, 11, 13, 15].includes(i))
            .map((r) => {
              const t = typography(r, scale === "Mobile");
              return (
                <Row
                  key={r}
                  className="between"
                  style={{ borderTop: "1px solid var(--edge)", paddingTop: 20 }}
                >
                  <span
                    style={{
                      ...t,
                      lineHeight: t.lineHeight + "px",
                      overflowWrap: "anywhere",
                    }}
                  >
                    {sample ||
                      (r.startsWith("metric")
                        ? "$24,680.50"
                        : r.startsWith("code")
                          ? "INV-2048"
                          : r.startsWith("label")
                            ? "Save changes"
                            : r === "caption"
                              ? "Updated today at 9:41"
                              : r.startsWith("body")
                                ? "Your next trip is just around the corner."
                                : r === "display"
                                  ? "A weekend in Kyoto"
                                  : "Stay a little longer")}
                  </span>
                  <small>
                    {r} · {t.fontSize}/{t.lineHeight} · {t.fontWeight}
                  </small>
                </Row>
              );
            })}
          <Button variant="secondary" onPress={() => show(!all)}>
            {all ? "Show fewer styles" : "Show all 17 styles"}
          </Button>
        </Card>
      </Section>
      <Section title="Spacing">
        <Card gap={10}>
          {spacing.map((n) => (
            <Row key={n}>
              <Text kind="code-md" style={{ width: 48, textAlign: "right" }}>
                {n} px
              </Text>
              <div
                style={{ width: n, height: 6, background: "var(--brand)" }}
              />
            </Row>
          ))}
        </Card>
      </Section>
      <Section title="Corner radius">
        <Card>
          <div className="radius-grid">
            {radii.map((n) => (
              <Stack key={n} gap={8}>
                <div
                  className="lu-surface"
                  style={{
                    height: 104,
                    background: "var(--accent)",
                    borderRadius: n,
                  }}
                />
                <Text kind="code-md">{n} px</Text>
              </Stack>
            ))}
          </div>
        </Card>
      </Section>
    </>
  );
}
function Components() {
  const [amount, set] = useState("128.50"),
    [code, enter] = useState(""),
    [range, dates] = useState<[string, string]>(["2026-10-12", "2026-10-17"]),
    [on, toggle] = useState(true),
    [panel, open] = useState(""),
    [message, say] = useState(""),
    [tab, select] = useState("Week");
  return (
    <>
      <Section title="Buttons">
        <Card>
          <Row>
            <Button onPress={() => say("Project added")}>
              <Plus size={16} />
              New project
            </Button>
            <Button variant="secondary" onPress={() => say("Draft saved")}>
              Save draft
            </Button>
            <Button variant="quiet" onPress={() => say("Cancelled")}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onPress={() => say("Example removed")}
            >
              Delete
            </Button>
            <Button disabled>Disabled</Button>
            <Button loading>Saving</Button>
          </Row>
          {message && <Status tone="info">{message}</Status>}
        </Card>
      </Section>
      <div className="grid">
        <Section title="Inputs">
          <Card>
            <CurrencyField label="Amount (USD)" value={amount} onChange={set} />
            <OTPField label="Verification code" value={code} onChange={enter} />
            <DateRange value={range} onChange={dates} />
            <Switch label="Email receipt" checked={on} onChange={toggle} />
          </Card>
        </Section>
        <Section title="Activity">
          <Card>
            <Tabs options={["Week", "Month"]} value={tab} onChange={select} />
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
            />
          </Card>
        </Section>
      </div>
      <Section title="Canvas">
        <Card>
          <Row>
            {["Floating", "Flush"].map((v) => (
              <Button key={v} onPress={() => open(v)}>
                <PanelRight size={16} />
                {v}
              </Button>
            ))}
          </Row>
          <p>Drag the divider or focus it and use the left and right arrows.</p>
        </Card>
      </Section>
      {panel && (
        <Canvas
          title="Receipt details"
          flush={panel === "Flush"}
          onClose={() => open("")}
        >
          <CurrencyField label="Amount (USD)" value={amount} onChange={set} />
          <Button onPress={() => open("")}>Done</Button>
        </Canvas>
      )}
    </>
  );
}
function Patterns() {
  const [email, write] = useState(""),
    [sent, set] = useState(false),
    [stage, save] = useState(""),
    [note, edit] = useState(""),
    [on, toggle] = useState(true);
  return (
    <div className="grid">
      <Section title="Sign in">
        <Card>
          <Mail />
          <h3>Welcome back</h3>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              set(true);
            }}
          >
            <Stack>
              <Field
                required
                type="email"
                label="Email address"
                value={email}
                onChange={(e) => {
                  write(e.target.value);
                  set(false);
                }}
              />
              <Button type="submit">
                Preview sign-in link <ArrowRight size={16} />
              </Button>
              {sent && <Status tone="success">Link ready for {email}</Status>}
            </Stack>
          </form>
        </Card>
      </Section>
      <Section title="Settings">
        <Card>
          <h3>Notifications</h3>
          <Switch label="Weekly summary" checked={on} onChange={toggle} />
          <p>{on ? "Every Monday at 9 am" : "Paused"}</p>
        </Card>
      </Section>
      <Section title="Save and retry">
        <Card>
          <Field
            label="Expense note"
            value={note}
            onChange={(e) => edit(e.target.value)}
          />
          <Button
            loading={stage === "pending"}
            disabled={!note}
            onPress={() => {
              save("pending");
              setTimeout(
                () => save(stage === "error" ? "saved" : "error"),
                600,
              );
            }}
          >
            {stage === "error" ? "Retry" : "Save expense"}
          </Button>
          {stage === "error" ? (
            <Status tone="error">Offline. Your note is safe.</Status>
          ) : stage === "saved" ? (
            <Status tone="success">Expense saved locally</Status>
          ) : (
            <small>The first save simulates a connection failure.</small>
          )}
        </Card>
      </Section>
    </div>
  );
}
const examples = [
  [
    "Inbox",
    "Customer requests",
    "Change my reservation",
    "Refund for duplicate charge",
    "Add a guest",
  ],
  ["Analytics", "Weekly visitors", "Direct", "Search", "Social"],
  ["Finance", "Accounts", "Everyday checking", "Savings", "Travel card"],
  ["Budget", "Monthly budget", "Groceries", "Transport", "Dining"],
  ["Family", "Family portfolio", "Real estate", "Equities", "Cash"],
  ["Planner", "Today", "09:30 Design review", "11:00 Team sync", "15:30 Walk"],
  [
    "Tasks",
    "My tasks",
    "Draft release notes",
    "Review proposal",
    "Book tickets",
  ],
  ["Board", "Product roadmap", "Backlog", "In progress", "Shipped"],
  ["Sales", "Open deals", "Juniper Studio", "Northwind", "Fieldwork"],
  ["Editor", "Writing desk", "The quiet city", "Letter from Kyoto", "On craft"],
  [
    "Reading",
    "Reading list",
    "The art of noticing",
    "Small spaces",
    "City walks",
  ],
  [
    "Travel",
    "Explore stays",
    "Kyoto garden house",
    "Arashiyama retreat",
    "Gion townhouse",
  ],
  [
    "Booking",
    "Your stay",
    "Arrival · 12 Oct",
    "Departure · 17 Oct",
    "2 guests",
  ],
];
function Applications() {
  const [app, choose] = useState("Inbox"),
    [mode, set] = useState("Desktop"),
    [q, search] = useState(""),
    [selected, pick] = useState("");
  const [name, title, ...items] = examples.find((a) => a[0] === app)!;
  const phone = mode === "Phone";
  return (
    <Section title={name}>
      <Row className="between">
        <Select
          label="Application"
          options={examples.map((a) => a[0])}
          value={app}
          onChange={(v) => {
            choose(v);
            search("");
            pick("");
          }}
        />
        <Row>
          {phone ? <Smartphone /> : <Monitor />}
          <Tabs options={["Desktop", "Phone"]} value={mode} onChange={set} />
        </Row>
      </Row>
      <Card
        style={{
          maxWidth: phone ? 390 : 1088,
          margin: "24px auto",
          minHeight: 480,
        }}
      >
        <Text kind="heading-xl">{title}</Text>
        {["Finance", "Analytics", "Budget", "Family"].includes(name) && (
          <Chart data={data} unit={name === "Analytics" ? "visits" : "USD"} />
        )}
        <Field
          label="Search"
          value={q}
          onChange={(e) => search(e.target.value)}
        />
        {items
          .filter((x) => x.toLowerCase().includes(q.toLowerCase()))
          .map((x, i) => (
            <Button
              key={x}
              variant={selected === x ? "primary" : "secondary"}
              style={{ justifyContent: "space-between" }}
              onPress={() => pick(x)}
            >
              {x}
              {["Finance", "Budget", "Family", "Sales"].includes(name) ? (
                currency([4800, 2300, 748][items.indexOf(x)])
              ) : selected === x ? (
                <Check size={16} />
              ) : (
                <ArrowRight size={16} />
              )}
            </Button>
          ))}
        {selected && <Status tone="info">{selected} selected</Status>}
      </Card>
    </Section>
  );
}
function App() {
  const [theme, setTheme] = useState<Theme>(
      themeNames.find((n) => n === localStorage.getItem("theme")) ||
        "Sage Light",
    ),
    [page, go] = useState(
      Math.max(
        0,
        pages.findIndex((p) => p.toLowerCase() === location.hash.slice(1)),
      ),
    ),
    [menu, open] = useState(false);
  function navigate(i: number) {
    go(i);
    history.replaceState(null, "", "#" + pages[i].toLowerCase());
    scrollTo(0, 0);
  }
  useEffect(() => {
    localStorage.setItem("theme", theme);
  }, [theme]);
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (!(e.metaKey || e.ctrlKey)) return;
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
        <Row gap={4}>
          <Button
            aria-label="Search playground"
            variant="quiet"
            onPress={() => open(true)}
          >
            <Search size={17} />
            <span className="shortcut">⌘ K</span>
          </Button>
          <Select
            label="Theme"
            options={themeNames}
            value={theme}
            onChange={setTheme}
          />
        </Row>
      </header>
      <main>
        <Stack gap={8}>
          <h1>{pages[page]}</h1>
          <p>{descriptions[page]}</p>
        </Stack>
        {
          [
            <Foundations theme={theme} />,
            <Components />,
            <Patterns />,
            <Applications />,
          ][page]
        }
      </main>
      {menu && (
        <CommandMenu
          commands={Object.fromEntries([
            ...pages.map((p, i) => [p, () => navigate(i)]),
            ...themeNames.map((t) => [t, () => setTheme(t)]),
          ])}
          onClose={() => open(false)}
        />
      )}
    </LumaProvider>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
