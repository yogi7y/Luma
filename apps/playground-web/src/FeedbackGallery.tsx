import { CodeBlock } from "./CodeBlock";
import {
  useState,
  useEffect,
  useCallback,
  type ComponentProps,
  type ReactNode,
} from "react";
import {
  Button,
  Canvas,
  CommandMenu,
  Row,
  Stack,
  Status,
  Field,
  Text,
  Select,
  Callout,
  Confirmation,
  ContentState,
  Icon,
  Progress,
  Shortcut,
  Skeleton,
  Toast,
  Tooltip,
} from "@luma/web";

import {
  FolderOpen,
  CloudOff,
  FileText,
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
const searchKeys = ["⌘", "K"];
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

function LoadingExample() {
  const [loading, start] = useState(true);
  useEffect(() => {
    if (!loading) return;
    const timer = setTimeout(() => start(false), 3000);
    return () => clearTimeout(timer);
  }, [loading]);
  if (!loading)
    return (
      <Stack gap={16}>
        <Row style={{ justifyContent: "space-between" }}>
          <Text role="status" kind="label-md">
            3 files loaded
          </Text>
          <Button variant="secondary" size="small" onPress={() => start(true)}>
            <RefreshCw size={16} />
            Reload files
          </Button>
        </Row>
        {[
          ["Project brief", "PDF · 840 KB"],
          ["Interview notes", "Document · 18 KB"],
          ["Release checklist", "Spreadsheet · 56 KB"],
        ].map(([title, meta]) => (
          <Row key={title}>
            <span className="pattern-file">
              <Icon icon={FileText} />
            </span>
            <Stack gap={4}>
              <Text kind="label-md">{title}</Text>
              <Text kind="caption" style={{ color: "var(--mute)" }}>
                {meta}
              </Text>
            </Stack>
          </Row>
        ))}
      </Stack>
    );

  return (
    <Stack gap={16} role="status" aria-label="Loading files">
      <Row style={{ justifyContent: "space-between" }}>
        <Text kind="label-md">Loading files…</Text>
        <Button size="small" variant="quiet" onPress={() => start(false)}>
          Show files
        </Button>
      </Row>
      {[86, 66, 76].map((width) => (
        <Row key={width} style={{ flexWrap: "nowrap" }} aria-hidden="true">
          <div
            className="lu-skeleton"
            style={{ height: 40, width: 40, flexShrink: 0 }}
          />
          <Stack gap={8} style={{ flex: 1 }}>
            <div style={{ width: width + "%" }}>
              <Skeleton lines={1} />
            </div>
            <div style={{ width: width - 28 + "%" }}>
              <Skeleton lines={1} />
            </div>
          </Stack>
        </Row>
      ))}
    </Stack>
  );
}

function EmptyExample() {
  const [mode, set] = useState<"empty" | "editing" | "saved">("empty");
  const [name, edit] = useState("");
  if (mode === "editing")
    return (
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (name.trim()) set("saved");
        }}
      >
        <Stack>
          <Field
            label="List name"
            autoFocus
            maxLength={60}
            value={name}
            onChange={(e) => edit(e.target.value)}
          />
          <Row>
            <Button size="small" type="submit" disabled={!name.trim()}>
              Save list
            </Button>
            <Button size="small" variant="quiet" onPress={() => set("empty")}>
              Cancel
            </Button>
          </Row>
        </Stack>
      </form>
    );
  if (mode === "saved")
    return (
      <Stack style={{ alignItems: "center", overflowWrap: "anywhere" }}>
        <Status tone="success">List created</Status>
        <Text kind="heading-sm">{name.trim()}</Text>
        <Button
          size="small"
          variant="secondary"
          onPress={() => {
            edit("");
            set("empty");
          }}
        >
          Start over
        </Button>
      </Stack>
    );
  return (
    <Stack gap={12} style={{ alignItems: "center" }}>
      <span className="pattern-symbol">
        <Icon icon={FolderOpen} size={32} />
      </span>
      <ContentState
        state="empty"
        title="No lists yet"
        description="Create a list to keep related tasks together."
        action={
          <Button size="small" onPress={() => set("editing")}>
            <Plus size={16} />
            Create list
          </Button>
        }
      />
    </Stack>
  );
}

function ErrorExample() {
  const [phase, set] = useState<"error" | "loading" | "ready">("error");
  useEffect(() => {
    if (phase !== "loading") return;
    const timer = setTimeout(() => set("ready"), 1200);
    return () => clearTimeout(timer);
  }, [phase]);
  if (phase === "loading")
    return <ContentState state="loading" title="Refreshing activity…" />;
  if (phase === "ready")
    return (
      <Stack style={{ alignItems: "center" }}>
        <Status tone="success">Activity updated</Status>
        <Row>
          <Icon icon={FileText} />
          Research notes edited
        </Row>
        <Button size="small" variant="secondary" onPress={() => set("error")}>
          Simulate error
        </Button>
      </Stack>
    );
  return (
    <Stack style={{ alignItems: "center" }} gap={12}>
      <span className="pattern-symbol pattern-offline">
        <Icon icon={CloudOff} size={32} />
      </span>
      <ContentState
        state="error"
        title="Activity unavailable"
        description="Check your connection and try again. Your edits are saved locally."
        onRetry={() => set("loading")}
      />
    </Stack>
  );
}

export function PatternDemo({ name }: { name: "Loading" | "Empty" | "Error" }) {
  if (name === "Loading") return <LoadingExample />;
  if (name === "Empty") return <EmptyExample />;
  return <ErrorExample />;
}
function ImportExample() {
  const [count, set] = useState(3);
  return (
    <Stack gap={12}>
      <Text kind="label-md">{count} of 5 files imported</Text>
      <Progress label="Files imported" value={count * 20} />
      <Row>
        <Button
          size="small"
          variant="secondary"
          onPress={() => set(count === 5 ? 0 : count + 1)}
        >
          {count === 5 ? "Restart import" : "Import next file"}
        </Button>
      </Row>
    </Stack>
  );
}
type State = ComponentProps<typeof ContentState>;
type PublicProps = {
  Status: ComponentProps<typeof Status>;
  Callout: ComponentProps<typeof Callout>;
  Toast: ComponentProps<typeof Toast>;
  Tooltip: ComponentProps<typeof Tooltip>;
  Confirmation: ComponentProps<typeof Confirmation>;
  CommandMenu: ComponentProps<typeof CommandMenu>;
  Icon: ComponentProps<typeof Icon>;
  Shortcut: ComponentProps<typeof Shortcut>;
  Progress: ComponentProps<typeof Progress>;
  Skeleton: ComponentProps<typeof Skeleton>;
} & { [S in State["state"] as Capitalize<S>]: Extract<State, { state: S }> };
type Example = keyof PublicProps;
type PropGuide<Props> = {
  [K in keyof Props]-?: {} extends Pick<Props, K>
    ? readonly [type: string, defaultValue: string]
    : readonly [type: string];
};
const tone = ['Tone ("success" | "warning" | "info" | "error")'] as const;
const callback = ["() => void"] as const;
const lines = ["number", "2"] as const;
const props = {
  Status: { tone, children: ["ReactNode"] },
  Callout: { tone, title: ["string"], children: ["ReactNode"] },
  Toast: {
    message: ["string"],
    onDismiss: callback,
    duration: ["number", "4000 ms"],
  },
  Tooltip: {
    label: ["string"],
    children: ['ReactElement<{ "aria-describedby"?: string }>'],
  },
  Confirmation: {
    title: ["string"],
    children: ["ReactNode"],
    confirmLabel: ["string"],
    onConfirm: callback,
    onClose: callback,
    destructive: ["boolean", "false"],
  },
  CommandMenu: { commands: ["Record<string, () => void>"], onClose: callback },
  Icon: {
    icon: ["LucideIcon"],
    size: ["number", "20 px"],
    label: ["string", "undefined"],
  },
  Shortcut: { keys: ["readonly string[]"], label: ["string", "undefined"] },
  Loading: { state: ['"loading"'], title: ["string"], lines },
  Empty: {
    state: ['"empty"'],
    title: ["string"],
    description: ["string"],
    action: ["ReactNode", "undefined"],
  },
  Error: {
    state: ['"error"'],
    title: ["string"],
    description: ["string"],
    onRetry: callback,
  },
  Progress: { label: ["string"], value: ["number"] },
  Skeleton: { lines },
} satisfies { [Name in Example]: PropGuide<PublicProps[Name]> };

function PropList({ name }: { name: Example }) {
  return (
    <dl style={{ margin: 0 }}>
      {Object.entries(props[name]).map(([key, [type, fallback]]) => (
        <div
          key={key}
          style={{ borderTop: "1px solid var(--edge)", paddingBlock: 12 }}
        >
          <dt style={{ font: "var(--label-md)" }}>{key}</dt>
          <dd style={{ margin: 0 }}>
            <Row
              gap={8}
              style={{ justifyContent: "space-between", marginTop: 4 }}
            >
              <code style={{ font: "var(--code-sm)" }}>{type}</code>
              <Text kind="caption" style={{ color: "var(--mute)" }}>
                {fallback === undefined
                  ? "Required"
                  : "Optional · Default " + fallback}
              </Text>
            </Row>
          </dd>
        </div>
      ))}
    </dl>
  );
}
const variants = {
  Status: "Success, warning, info and error",
  Callout: "Success, warning, info and error",
  Toast:
    "Timed or persistent. Set duration to 0 to keep the toast visible until dismissed.",
  Tooltip: "Hover or focus, Escape to hide",
  Confirmation: "Primary or destructive",
  CommandMenu: "Search, arrow navigation and Enter to run",
  Icon: "Decorative without a label. A labeled icon is exposed as an image.",
  Shortcut: "Keys alone or with an action",
  Loading: "Loading message with placeholder lines",
  Empty: "With or without a first action",
  Error: "Retry, loading and recovered content",
  Progress: "Determinate, 0–100%",
  Skeleton: "Single or multiple lines",
} satisfies Record<Example, string>;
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
    case "Loading":
      return <ContentState state="loading" title="Loading files…" lines={3} />;
    case "Empty":
      return <EmptyExample />;
    case "Error":
      return <ErrorExample />;
    case "Progress":
      return <ImportExample />;
    case "Skeleton":
      return (
        <Stack>
          <Skeleton lines={amount} />
          <Button
            variant="secondary"
            onPress={() => change(amount === 3 ? 1 : 3)}
          >
            Toggle lines
          </Button>
        </Stack>
      );
    case "Icon":
      return (
        <Row>
          <Icon icon={Heart} size={primary ? 32 : 20} label="Favorite" />
          <Button variant="secondary" onPress={() => toggle(!primary)}>
            Toggle size
          </Button>
        </Row>
      );
    case "Shortcut":
      return (
        <Row>
          <Shortcut keys={searchKeys} label={primary ? undefined : "Search"} />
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
  only: Example;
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
      {only === "Toast" && (
        <Button variant="secondary" onPress={save}>
          Show notification
        </Button>
      )}
      {only === "Tooltip" && (
        <Tooltip label="Save this draft">
          <Button variant="secondary" onPress={save}>
            Save changes
          </Button>
        </Tooltip>
      )}
      {only === "Confirmation" && (
        <Button variant="secondary" onPress={confirm}>
          Open confirmation
        </Button>
      )}
      {only === "CommandMenu" && (
        <Button variant="quiet" onPress={() => open("menu")}>
          Open command menu <Shortcut keys={searchKeys} />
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
        <Text>
          Lucide is the only icon pack. Import icons from lucide-react or choose
          one to copy its SVG.
        </Text>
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
          gap: 12,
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
                padding: "12px 4px",
                whiteSpace: "normal",
                overflowWrap: "anywhere",
              }}
              onClick={(e) => copy(e.currentTarget.querySelector("svg")!, name)}
            >
              <Icon icon={symbol} size={20} />
              <Text kind="caption" style={{ maxWidth: "100%" }}>
                {name}
              </Text>
            </Button>
          ))}
      </div>
      {message && <Toast message={message} onDismiss={dismiss} />}
    </Stack>
  );
}

const guide = {
  Status: [
    "Identify the current state of one item.",
    "Pair a short label with a tone so color never carries the meaning alone.",
    '<Status tone="success">Approved</Status>',
  ],
  Callout: [
    "Keep important information beside the affected content.",
    "State what happened in the title and explain the next step below it.",
    '<Callout tone="error" title="Upload failed">Choose a smaller file.</Callout>',
  ],
  Confirmation: [
    "Pause before a consequential action.",
    "Name the action on the confirm button. Close the dialog on cancel or after success.",
    '<Confirmation title="Delete draft?" confirmLabel="Delete draft" destructive onClose={closeDialog} onConfirm={deleteDraft}>This removes the draft.</Confirmation>',
  ],
  Toast: [
    "Acknowledge a completed action briefly.",
    "Clear the toast on dismissal. Keep errors that require action visible in a callout.",
    '<Toast message="Changes saved" onDismiss={dismiss} />',
  ],
  Tooltip: [
    "Explain a control on hover or focus.",
    "Wrap one focusable control. Keep essential instructions visible.",
    '<Tooltip label="Save this draft"><Button onPress={save}>Save</Button></Tooltip>',
  ],
  CommandMenu: [
    "Find and run actions from the keyboard.",
    "Use distinct action names and close the menu when a command runs.",
    '<CommandMenu commands={{ "Save changes": save }} onClose={closeMenu} />',
  ],
  Icon: [
    "Lucide is the only icon pack in Luma.",
    "Import a named icon from lucide-react and pass it to Icon. Set label when the icon conveys meaning on its own.",
    '<Icon icon={Heart} size={20} label="Favorite" />',
  ],
  Shortcut: [
    "Show the keys for a frequent action.",
    "Keep the action reachable by pointer. Register the keyboard handler separately.",
    '<Shortcut keys={["⌘", "K"]} label="Search" />',
  ],
  Loading: [
    "Show that a request is in progress.",
    "Match the placeholder to the content it replaces. Show the result as soon as it arrives.",
    '<ContentState state="loading" title="Loading files…" lines={3} />',
  ],
  Empty: [
    "Help someone create their first item.",
    "Show this after a successful request returns no items. Offer one clear action.",
    '<ContentState state="empty" title="No lists yet" description="Group related tasks." action={<Button onPress={createList}>Create list</Button>} />',
  ],
  Error: [
    "Help someone recover from a failed request.",
    "Preserve local edits and replace retry with a loading state while the request runs.",
    '<ContentState state="error" title="Activity unavailable" description="Check your connection." onRetry={refresh} />',
  ],
  Progress: [
    "Show how much of a measurable task is complete.",
    "Use a descriptive label and compute the value from completed and total work.",
    '<Progress label="Files imported" value={(3 / 5) * 100} />',
  ],
  Skeleton: [
    "Reserve room for content during loading.",
    "Use the expected line count and put an accessible loading message beside the placeholder.",
    "<Skeleton lines={3} />",
  ],
} satisfies Record<Example, [string, string, string]>;
function snippet(name: Example) {
  const component = ["Loading", "Empty", "Error"].includes(name)
    ? "ContentState"
    : name;
  const imports = [component];
  if (name === "Tooltip" || name === "Empty") imports.push("Button");
  return (
    "import { " +
    imports.join(", ") +
    ' } from "@luma/web";\n' +
    (name === "Icon" ? 'import { Heart } from "lucide-react";\n' : "") +
    "\n" +
    guide[name][2]
  );
}
const grid = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit,minmax(min(240px,100%),1fr))",
  gap: 24,
};
export function FeedbackGallery() {
  const [panel, set] = useState<{
    name: Example;
    request: number;
    open: boolean;
  }>({ name: "Status", request: 0, open: false });
  function sample(name: Example, children: ReactNode, label: string = name) {
    return (
      <Stack key={name} gap={12} style={{ minWidth: 0 }}>
        <h3>
          <button
            className="inspect-title"
            style={{ minHeight: 36 }}
            data-canvas-access=""
            type="button"
            onClick={() =>
              set((p) => ({ name, request: p.request + 1, open: true }))
            }
          >
            {label}
          </button>
        </h3>
        {children}
      </Stack>
    );
  }
  const name = panel.name;
  return (
    <>
      <section id="feedback">
        <div className="cap">
          <h2>Feedback & overlays</h2>
        </div>
        <Stack className="frame" gap={32}>
          {sample(
            "Status",
            <Row>
              {tones.map((tone) => (
                <Status key={tone} tone={tone}>
                  {samples[tone][0]}
                </Status>
              ))}
            </Row>,
          )}
          {sample(
            "Callout",
            <div
              style={{
                ...grid,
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
            </div>,
          )}
          <div
            style={{
              ...grid,
              gridTemplateColumns:
                "repeat(auto-fit,minmax(min(212px,100%),1fr))",
            }}
          >
            {(["Toast", "Tooltip", "Confirmation", "CommandMenu"] as const).map(
              (item) =>
                sample(
                  item,
                  <Overlays only={item} />,
                  item === "CommandMenu" ? "Command menu" : item,
                ),
            )}
          </div>
        </Stack>
      </section>
      <section id="symbols">
        <div className="cap">
          <h2>Icons</h2>
        </div>
        <Stack className="frame">
          {sample("Icon", <Symbols />, "Icons · Lucide only")}
        </Stack>
      </section>
      <section id="progress">
        <div className="cap">
          <h2>Progress & placeholders</h2>
        </div>
        <div className="frame" style={grid}>
          {sample("Progress", <ImportExample />)}
          {sample("Skeleton", <Skeleton lines={3} />)}
        </div>
      </section>
      <FeedbackInspector
        name={name}
        request={panel.request}
        open={panel.open}
        onClose={() => set((p) => ({ ...p, open: false }))}
      />
    </>
  );
}
export function FeedbackInspector({
  name,
  request,
  open,
  onClose,
}: {
  name: Example;
  request?: number;
  open: boolean;
  onClose: () => void;
}) {
  return (
    <Canvas
      title={name + " details"}
      open={open}
      requestKey={request}
      onClose={onClose}
    >
      {open && (
        <Stack style={{ overflowWrap: "anywhere" }} gap={24}>
          <Stack gap={8}>
            <Text kind="heading-lg">
              {name === "Icon" ? "Icons · Lucide only" : name}
            </Text>
            <Text>{guide[name][0]}</Text>
          </Stack>
          <Stack gap={8}>
            <h3>Usage</h3>
            <Text>{guide[name][1]}</Text>
          </Stack>
          <Stack gap={12}>
            <h3>Live preview</h3>
            <Preview key={name} name={name} />
          </Stack>
          <Stack gap={8}>
            <h3>Props</h3>
            <PropList name={name} />
          </Stack>
          {name === "CommandMenu" && (
            <Stack gap={8}>
              <h3>Shortcut props</h3>
              <Text>{guide.Shortcut[1]}</Text>
              <PropList name="Shortcut" />
              <CodeBlock code={snippet("Shortcut")} />
            </Stack>
          )}
          <Stack gap={8}>
            <h3>Variants</h3>
            <Text>{variants[name]}</Text>
          </Stack>
          <Stack gap={8}>
            <h3>Example</h3>
            <CodeBlock code={snippet(name)} />
          </Stack>
        </Stack>
      )}
    </Canvas>
  );
}
