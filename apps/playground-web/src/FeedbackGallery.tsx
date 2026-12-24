import { useState, useEffect, useCallback, type ReactNode } from "react";
import {
  Button,
  Canvas,
  CommandMenu,
  Row,
  Stack,
  Status,
  Tabs,
  Text,
  Select,
} from "@luma/web";
import {
  Callout,
  Confirmation,
  ContentState,
  Icon,
  Progress,
  Shortcut,
  Skeleton,
  Toast,
  Tooltip,
} from "../../../packages/web/src/Feedback";
import {
  House,
  Hotel,
  Globe,
  DoorOpen,
  Wifi,
  CookingPot,
  Car,
  CircleCheck,
  TriangleAlert,
  Info,
  CircleAlert,
  Bookmark,
  Star,
  Search,
  RefreshCw,
  Plus,
  Check,
  ChevronRight,
  X,
  Mail,
  Copy,
  SlidersHorizontal,
  Moon,
  Sun,
  Heart,
  MousePointerClick,
  ListChecks,
  TextCursorInput,
  MessageSquare,
  Users,
  Type,
  Palette,
  MoveHorizontal,
  Calendar,
  Shapes,
  Loader,
  ChartColumn,
  Columns3,
  Workflow,
  ChevronLeft,
  ChevronDown,
  CornerDownLeft,
  ArrowDown,
  ArrowUp,
  PanelRight,
} from "lucide-react";

const icons = {
  home: House,
  hotel: Hotel,
  globe: Globe,
  door: DoorOpen,
  wifi: Wifi,
  kitchen: CookingPot,
  car: Car,
  success: CircleCheck,
  warn: TriangleAlert,
  info: Info,
  error: CircleAlert,
  bookmark: Bookmark,
  star: Star,
  search: Search,
  refresh: RefreshCw,
  plus: Plus,
  check: Check,
  right: ChevronRight,
  close: X,
  mail: Mail,
  copy: Copy,
  tune: SlidersHorizontal,
  moon: Moon,
  sun: Sun,
  heart: Heart,
  buttons: MousePointerClick,
  selection: ListChecks,
  fields: TextCursorInput,
  feedback: MessageSquare,
  members: Users,
  type: Type,
  color: Palette,
  spacing: MoveHorizontal,
  calendar: Calendar,
  symbols: Shapes,
  states: Loader,
  metrics: ChartColumn,
  board: Columns3,
  flow: Workflow,
  left: ChevronLeft,
  down: ChevronDown,
  "corner-down-left": CornerDownLeft,
  "arrow-down": ArrowDown,
  "arrow-up": ArrowUp,
  "panel-right": PanelRight,
};
const shortcuts = {
  Search: ["⌘", "K"],
  Navigate: ["↑", "↓"],
  Select: ["↵"],
  Close: ["Esc"],
  Submit: ["⌘", "↵"],
};
const tones = ["success", "warning", "info", "error"] as const;
const samples = {
  success: [
    "Approved",
    "Import complete",
    "48 contacts were added to your directory.",
  ],
  warning: [
    "In review",
    "Storage almost full",
    "You have 2 GB left on your plan.",
  ],
  info: [
    "Scheduled",
    "Maintenance scheduled",
    "Reports will pause for 15 minutes on Friday.",
  ],
  error: ["Blocked", "Upload failed", "Choose a file smaller than 10 MB."],
};
const states = ["Loading", "Empty", "Error", "Ready"] as const;
function Documents() {
  const [state, set] = useState<(typeof states)[number]>("Ready");
  useEffect(() => {
    if (state !== "Loading") return;
    const timer = setTimeout(() => set("Ready"), 1600);
    return () => clearTimeout(timer);
  }, [state]);
  const load = () => set("Loading");
  return (
    <Stack>
      <Row style={{ justifyContent: "space-between" }}>
        <h3>Shared documents</h3>
        <Tabs options={states} value={state} onChange={set} />
      </Row>
      <div
        style={{
          display: "grid",
          placeItems: "center",
          minHeight: 160,
          textAlign: "center",
        }}
      >
        {state === "Loading" ? (
          <ContentState state="loading" title="Loading documents…" />
        ) : state === "Error" ? (
          <ContentState
            state="error"
            title="Couldn’t load documents"
            description="Your local edits are safe."
            onRetry={load}
          />
        ) : state === "Empty" ? (
          <ContentState
            state="empty"
            title="No shared documents"
            description="Share a document to give your team access."
            action={
              <Button size="small" onPress={load}>
                Share sample
              </Button>
            }
          />
        ) : (
          <Stack role="status" gap={4}>
            <h3>Research notes</h3>
            <Text kind="caption">Shared with the project team</Text>
          </Stack>
        )}
      </div>
    </Stack>
  );
}

const details = {
  Status: ["tone: Tone, children: ReactNode", "success, warning, info, error"],
  Callout: [
    "tone: Tone, title: string, children: ReactNode",
    "success, warning, info, error",
  ],
  Toast: [
    "message: string, onDismiss: () => void, duration?: number",
    "Timed (4000 ms) or persistent (0)",
  ],
  Tooltip: [
    "label: string, children: ReactElement",
    "Hover or focus, Escape to hide",
  ],
  Confirmation: [
    "title, confirmLabel: string, children: ReactNode, destructive?: boolean, onConfirm, onClose: () => void",
    "Primary or destructive",
  ],
  CommandMenu: [
    "commands: Record<string, () => void>, onClose: () => void",
    "Search, arrow navigation and Enter to run",
  ],
  Icon: [
    "icon: LucideIcon, size?: number, label?: string",
    "Decorative or labeled",
  ],
  Shortcut: [
    "keys: readonly string[], label?: string",
    "Keys alone or with an action",
  ],
  ContentState: [
    "state, title: string, lines?: number, description: string for empty and error, action?: ReactNode for empty, onRetry: () => void for error",
    "Loading, empty and error. Render your content when ready.",
  ],
  Progress: ["label: string, value: number", "Determinate, 0–100%"],
  Skeleton: ["lines?: number", "Single or multiple lines (default 2)"],
};
type Example = keyof typeof details;
function Preview({ name }: { name: Example }) {
  const [tone, choose] = useState<(typeof tones)[number]>("success");
  const [amount, change] = useState(name === "Skeleton" ? 3 : 60);
  const [primary, toggle] = useState(false);
  const [label, title, body] = samples[tone];
  switch (name) {
    case "Status":
    case "Callout":
      return (
        <Stack>
          <Select label="Tone" value={tone} options={tones} onChange={choose} />
          {name === "Status" ? (
            <Row>
              <Status tone={tone}>{label}</Status>
            </Row>
          ) : (
            <Callout tone={tone} title={title}>
              {body}
            </Callout>
          )}
        </Stack>
      );
    case "ContentState":
      return <Documents />;
    case "Progress":
    case "Skeleton":
    case "Icon":
      return (
        <Stack>
          {name === "Progress" ? (
            <Progress value={amount} label="Import" />
          ) : name === "Skeleton" ? (
            <Skeleton lines={amount} />
          ) : (
            <Icon icon={Heart} size={amount} label="Favorite" />
          )}
          <label>
            {name === "Progress"
              ? "Percent"
              : name === "Skeleton"
                ? "Lines"
                : "Size"}{" "}
            <input
              type="range"
              min={name === "Progress" ? 0 : 1}
              max={name === "Skeleton" ? 5 : 100}
              value={amount}
              onChange={(e) => change(e.target.valueAsNumber)}
            />{" "}
            {amount}
          </label>
        </Stack>
      );
    case "Shortcut":
      return (
        <Row>
          <Shortcut
            keys={shortcuts.Search}
            label={primary ? undefined : "Search"}
          />
          <Button variant="secondary" onPress={() => toggle(!primary)}>
            Toggle label
          </Button>
        </Row>
      );
    default:
      return (
        <Stack>
          {name === "Confirmation" && (
            <label>
              <input
                type="checkbox"
                checked={primary}
                onChange={() => toggle(!primary)}
              />{" "}
              Use primary action
            </label>
          )}
          <Overlays only={name} primary={primary} />
        </Stack>
      );
  }
}
function Overlays({
  only,
  primary = false,
}: {
  only?: Example;
  primary?: boolean;
}) {
  const [modal, open] = useState<"confirm" | "menu" | null>(null);
  const [message, notify] = useState("");
  const dismiss = useCallback(() => notify(""), []);
  const close = () => open(null);
  const save = () => notify("Changes saved");
  const confirm = () => open("confirm");
  return (
    <Row>
      {(!only || only === "Toast" || only === "Tooltip") && (
        <Tooltip label="Save changes">
          <Button variant="secondary" onPress={save}>
            Show notification
          </Button>
        </Tooltip>
      )}
      {(!only || only === "Confirmation") && (
        <Button variant="secondary" onPress={confirm}>
          Open confirmation
        </Button>
      )}
      {(!only || only === "CommandMenu") && (
        <Button variant="quiet" onPress={() => open("menu")}>
          Command menu <Shortcut keys={shortcuts.Search} />
        </Button>
      )}
      {modal === "confirm" && (
        <Confirmation
          title={primary ? "Save draft?" : "Delete draft?"}
          confirmLabel={primary ? "Save draft" : "Delete draft"}
          destructive={!primary}
          onClose={close}
          onConfirm={() => {
            close();
            notify(primary ? "Draft saved · Demo" : "Draft deleted · Demo");
          }}
        >
          This example shows the confirmation step. Your work is safe.
        </Confirmation>
      )}
      {modal === "menu" && (
        <CommandMenu
          commands={{ "Save changes": save, "Delete draft": confirm }}
          onClose={close}
        />
      )}
      {message && <Toast message={message} onDismiss={dismiss} />}
    </Row>
  );
}

function Symbols() {
  const [all, expand] = useState(false);
  const [message, notify] = useState("");
  const dismiss = useCallback(() => notify(""), []);
  async function copy(svg: SVGSVGElement, name: string) {
    try {
      const node = svg.cloneNode(true) as SVGSVGElement;
      node.setAttribute("xmlns", "http://www.w3.org/2000/svg");
      await navigator.clipboard.writeText(node.outerHTML);
      notify("Copied " + name + " SVG");
    } catch {
      notify("Couldn’t copy SVG. Check clipboard access.");
    }
  }
  return (
    <Stack>
      <Row style={{ justifyContent: "space-between" }}>
        <Text>Choose an icon to copy its SVG</Text>
        <Button
          size="small"
          variant="secondary"
          aria-expanded={all}
          onPress={() => expand(!all)}
        >
          {all ? "Show fewer icons" : "Show all icons"}
        </Button>
      </Row>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit,minmax(min(92px,100%),1fr))",
          gap: 10,
        }}
      >
        {Object.entries(icons)
          .slice(0, all ? undefined : 11)
          .map(([name, symbol]) => (
            <Button
              key={name}
              variant="quiet"
              aria-label={"Copy " + name + " SVG"}
              style={{
                flexDirection: "column",
                padding: "10px 0",
                whiteSpace: "normal",
                overflowWrap: "anywhere",
              }}
              onClick={(e) => copy(e.currentTarget.querySelector("svg")!, name)}
            >
              <Icon icon={symbol} size={21} />
              <Text kind="caption" style={{ maxWidth: "100%" }}>
                {name}
              </Text>
            </Button>
          ))}
      </div>
      <Row gap={20}>
        {Object.entries(shortcuts).map(([label, keys]) => (
          <Shortcut key={label} keys={keys} label={label} />
        ))}
      </Row>
      {message && <Toast message={message} onDismiss={dismiss} />}
    </Stack>
  );
}

export function FeedbackGallery() {
  const [panel, set] = useState<{
    name: Example;
    request: number;
    open: boolean;
  }>({ name: "Status", request: 0, open: false });
  function section(
    id: string,
    number: string,
    title: string,
    examples: Example[],
    children: ReactNode,
  ) {
    return (
      <section id={id}>
        <div className="cap">
          <span>{number}</span>
          <h2>{title}</h2>
        </div>
        <Stack className="frame" gap={24}>
          {children}
          <Row gap={4}>
            <Text kind="caption">Details</Text>
            {examples.map((name) => (
              <Button
                key={name}
                variant="quiet"
                size="small"
                data-canvas-access=""
                aria-label={name + " details"}
                onPress={() =>
                  set((p) => ({ name, request: p.request + 1, open: true }))
                }
              >
                <PanelRight size={14} />
                {name}
              </Button>
            ))}
          </Row>
        </Stack>
      </section>
    );
  }
  return (
    <>
      {section(
        "feedback",
        "10",
        "Feedback & overlays",
        [
          "Status",
          "Callout",
          "Toast",
          "Tooltip",
          "Confirmation",
          "CommandMenu",
        ],
        <>
          <Row>
            {tones.map((tone) => (
              <Status key={tone} tone={tone}>
                {samples[tone][0]}
              </Status>
            ))}
          </Row>
          <Overlays />
          <div
            style={{
              display: "grid",
              gridTemplateColumns:
                "repeat(auto-fit,minmax(min(320px,100%),1fr))",
              gap: 16,
            }}
          >
            {tones.map((tone) => (
              <Callout key={tone} tone={tone} title={samples[tone][1]}>
                {samples[tone][2]}
              </Callout>
            ))}
          </div>
        </>,
      )}
      {section(
        "symbols",
        "11",
        "Icons & keyboard",
        ["Icon", "Shortcut"],
        <Symbols />,
      )}
      {section(
        "states",
        "15",
        "Loading, empty & error states",
        ["ContentState", "Progress", "Skeleton"],
        <>
          <Documents />
          <Preview name="Progress" />
          <Skeleton />
        </>,
      )}
      <Canvas
        title={panel.name + " details"}
        open={panel.open}
        requestKey={panel.request}
        onClose={() => set((p) => ({ ...p, open: false }))}
      >
        {panel.open && (
          <Stack style={{ overflowWrap: "anywhere" }}>
            <Text kind="heading-lg">{panel.name}</Text>
            <h3>Live preview</h3>
            <Preview key={panel.name} name={panel.name} />
            <h3>Props</h3>
            <Text>{details[panel.name][0]}</Text>
            <h3>Variants</h3>
            <Text>{details[panel.name][1]}</Text>
          </Stack>
        )}
      </Canvas>
    </>
  );
}
