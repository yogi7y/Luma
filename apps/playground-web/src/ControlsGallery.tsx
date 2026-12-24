import { CodeBlock } from "./CodeBlock";
import { useId, useState, type ComponentProps } from "react";
import {
  Tabs,
  Dropdown,
  Canvas,
  Card,
  Field,
  Row,
  Select,
  Stack,
  Switch,
  Breadcrumbs,
  Checkbox,
  Chip,
  DatePicker,
  Pagination,
  RadioGroup,
  SearchField,
  SegmentedControl,
  Slider,
  TextArea,
} from "@luma/web";

const files = [
  "Release checklist",
  "Research notes",
  "Customer interviews",
  "Roadmap",
  "Design review",
  "Project brief",
  "Launch copy",
  "Brand assets",
];
const variants = ["segmented", "underline", "pill"] as const;
type Variant = (typeof variants)[number];
const tabExamples = {
  segmented: {
    title: "Segmented",
    label: "Booking status",
    views: {
      Upcoming: "Studio visit · Friday, 10:00 am",
      Past: "Design review · Monday, 2:30 pm",
      Cancelled: "No cancelled bookings",
    },
  },
  underline: {
    title: "Underline",
    label: "Project details",
    views: {
      Overview: "Website refresh · 12 of 18 tasks complete",
      Updates: "Maya updated the launch checklist.",
      Files: "Launch checklist · Brand assets",
    },
  },
  pill: {
    title: "Pill",
    label: "Inbox",
    views: {
      All: "8 conversations",
      Unread: "3 unread conversations",
      Flagged: "2 flagged conversations",
    },
  },
};
function TabExample({ variant }: { variant: Variant }) {
  const panelId = useId();
  const { label, views } = tabExamples[variant];
  const options = Object.keys(views);
  const [value, setValue] = useState(options[0]);
  return (
    <Stack gap={16}>
      <Tabs
        label={label}
        panelId={panelId}
        variant={variant}
        options={options}
        value={value}
        onChange={setValue}
      />
      <div
        role="tabpanel"
        id={panelId}
        aria-label={value}
        tabIndex={0}
        style={{ font: "var(--body-sm)", color: "var(--mute)" }}
      >
        {(views as Record<string, string>)[value]}
      </div>
    </Stack>
  );
}
const details = {
  Checkbox: {
    purpose: "Choose independent preferences.",
    usage: "Use mixed state when only some files are selected.",
    code: '<Checkbox label="Email updates" checked={enabled} onChange={setEnabled} />',
    variants: "Checked, unchecked, mixed and disabled",
  },
  RadioGroup: {
    purpose: "Choose one access level.",
    usage:
      "Give related options one group label. Arrow keys change the selection.",
    code: '<RadioGroup label="Access" options={["Edit", "View"]} value={access} onChange={setAccess} />',
    variants: "Enabled and disabled",
  },
  Switch: {
    purpose: "Apply a setting immediately.",
    usage: "Label the setting so its meaning stays clear in either state.",
    code: '<Switch label="Auto-save" checked={enabled} onChange={setEnabled} />',
    variants: "On and off",
  },
  SegmentedControl: {
    purpose: "Change the visible time period.",
    usage: "Use short labels for a few mutually exclusive views.",
    code: '<SegmentedControl label="Period" options={["Day", "Week"]} value={period} onChange={setPeriod} />',
    variants: "Selected and unselected",
  },
  Chip: {
    purpose: "Toggle one filter in a set.",
    usage: "Track each filter independently to allow multiple selections.",
    code: '<Chip label="Design" checked={design} onChange={setDesign} />',
    variants: "Selected, unselected and disabled",
  },
  Slider: {
    purpose: "Adjust a numeric value within limits.",
    usage: "Keep the value within bounds and format the readout with its unit.",
    code: '<Slider label="Progress" value={progress} onChange={setProgress} format={n => n + "%"} />',
    variants: "Continuous range or fixed steps",
  },
  Field: {
    purpose: "Collect a short answer.",
    usage:
      "Read the value from the change event. Keep the input when validation fails.",
    code: '<Field label="Project" value={name} onChange={e => setName(e.target.value)} />',
    variants: "Text, invalid email and disabled workspace ID",
  },
  Select: {
    purpose: "Choose one item from a short list.",
    usage:
      "Supply the current value in the options. Use Dropdown for longer lists.",
    code: '<Select label="Role" options={["Editor", "Viewer"]} value={role} onChange={setRole} />',
    variants: "Native option menu",
  },
  Dropdown: {
    purpose: "Find and choose one item.",
    usage:
      "Pass unique labels and store null when cleared. Arrow keys skip disabled choices. Enter confirms and Escape cancels.",
    code: '<Dropdown label="Owner" options={["Maya", "Sam"]} value={owner} onChange={setOwner} />',
    variants: "Searchable, selection only, disabled and empty",
  },
  TextArea: {
    purpose: "Collect longer notes.",
    usage:
      "Use rows to set the initial height. The callback receives text directly.",
    code: '<TextArea label="Notes" value={notes} onChange={setNotes} />',
    variants: "Resizable input with optional length limit",
  },
  DatePicker: {
    purpose: "Choose a local calendar date.",
    usage:
      "Move by day or week with arrows. Home and End jump within a week. Page Up and Page Down change months. Hold Shift to change years. Enter selects.",
    code: "<DatePicker value={date} onChange={setDate} />",
    variants: "Today, focused and selected dates",
  },
  Breadcrumbs: {
    purpose: "Show the current location.",
    usage:
      "Link each ancestor to a real route and leave the current page as text.",
    code: '<Breadcrumbs items={[{ label: "Components", href: "#components" }]} current="Navigation" />',
    variants: "Linked ancestors and current page",
  },
  Tabs: {
    purpose: "Switch between related views without leaving the page.",
    usage:
      "Give the group a label. Use Left and Right to cycle through options, or Home and End to jump. Supply panelId when the tabs control a labelled tabpanel.",
    code: '<Tabs variant="segmented" label="Inbox" options={["All", "Unread"]} value={view} onChange={setView} />',
    variants:
      "Segmented for compact choices, underline for page sections and pill for filters.",
  },
  SearchField: {
    purpose: "Filter a collection as the user types.",
    usage:
      "Reset to the first page on each query and show all results when cleared.",
    code: '<SearchField label="Search files" value={query} onChange={setQuery} />',
    variants: "Empty, filtered and no matches",
  },
  Pagination: {
    purpose: "Browse a list one page at a time.",
    usage:
      "Start at page one and reset after filtering. For more than seven pages, enter a page number and press Enter to jump.",
    code: "<Pagination page={page} pages={48} onChange={setPage} />",
    variants:
      "Previous and Next, numbered pages, and a jump field for longer lists.",
  },
};
const components = {
  Checkbox,
  RadioGroup,
  Switch,
  SegmentedControl,
  Chip,
  Slider,
  Field,
  Select,
  Dropdown,
  TextArea,
  DatePicker,
  Breadcrumbs,
  Tabs,
  SearchField,
  Pagination,
};
type Prop = readonly [type: string, defaultValue: string];
const label = ["string", "Required"] as const;
const disabled = ["boolean", "false"] as const;
const toggle = {
  label,
  checked: ["boolean", "Required"],
  onChange: ["(checked: boolean) => void", "Required"],
} as const;
const choice = {
  options: ["readonly T[] (T extends string)", "Required"],
  value: ["T", "Required"],
  onChange: ["(value: T) => void", "Required"],
} as const;
const text = {
  label,
  value: ["string", "Required"],
  onChange: ["(value: string) => void", "Required"],
  disabled,
} as const;
const props = {
  Checkbox: { ...toggle, disabled, indeterminate: disabled },
  Switch: toggle,
  Chip: { ...toggle, disabled },
  RadioGroup: { ...choice, label, disabled },
  Tabs: {
    ...choice,
    label: ["string", "View"],
    variant: ['"segmented" | "underline" | "pill"', "segmented"],
    panelId: ["string", "Optional"],
  },
  SegmentedControl: { ...choice, label },
  Select: { ...choice, label },
  Slider: {
    label,
    value: ["number", "Required"],
    min: ["number", "0"],
    max: ["number", "100"],
    step: ["number", "1"],
    format: ["(value: number) => string", "String"],
    disabled,
    onChange: ["(value: number) => void", "Required"],
  },
  Field: {
    label,
    type: ["HTMLInputTypeAttribute", "text"],
    value: ["string | number | readonly string[]", "Optional"],
    error: ["string", "Optional"],
    disabled,
    onChange: ["ChangeEventHandler<HTMLInputElement>", "Optional"],
  },
  Dropdown: {
    label,
    options: choice.options,
    value: ["T | null", "Required"],
    onChange: ["(value: T | null) => void", "Required"],
    searchable: ["boolean", "true"],
    clearable: ["boolean", "true"],
    disabled,
    disabledOptions: ["readonly T[]", "[]"],
    placeholder: ["string", "Choose an option"],
  },
  TextArea: {
    ...text,
    rows: ["number", "3"],
    maxLength: ["number", "Optional"],
    error: ["string", "Optional"],
  },
  SearchField: { ...text, placeholder: ["string", "label"] },
  DatePicker: {
    label: ["string", "Choose date"],
    value: ["Date", "Required"],
    onChange: ["(value: Date) => void", "Required"],
  },
  Breadcrumbs: {
    label: ["string", "Breadcrumb"],
    items: ["readonly { label: string, href: string }[]", "Required"],
    current: label,
    onNavigate: [
      "(href: string) => void",
      "Optional · browser navigation by default",
    ],
  },
  Pagination: {
    label: ["string", "Pagination"],
    page: ["number", "Required"],
    pages: ["number", "Required"],
    onChange: ["(page: number) => void", "Required"],
  },
} satisfies {
  [K in keyof typeof components]: Partial<
    Record<keyof ComponentProps<(typeof components)[K]>, Prop>
  >;
};
type Name = keyof typeof details;
export function ControlsGallery({
  onNavigate,
}: {
  onNavigate?: (href: string) => void;
}) {
  const [detail, inspect] = useState<Name | null>(null),
    [request, show] = useState(0);
  const [emailUpdates, subscribe] = useState(true),
    [digest, weekly] = useState(false),
    [all, check] = useState<boolean | null>(null),
    [access, grant] = useState("Can edit"),
    [autosave, save] = useState(true),
    [offline, cache] = useState(false),
    [period, changePeriod] = useState("Day"),
    [topics, setTopics] = useState(["Design"]),
    [progress, adjust] = useState(65);
  const [project, rename] = useState("Studio library"),
    [email, write] = useState("alex@"),
    [owner, setOwner] = useState<string | null>("Maya Chen"),
    [role, assign] = useState("Editor"),
    [notes, edit] = useState(""),
    [date, pick] = useState(() => new Date()),
    [variant, setVariant] = useState<Variant>("segmented"),
    [page, go] = useState(1),
    [previewPage, previewGo] = useState(12),
    [query, search] = useState("");
  const matches = files.filter((name) =>
    name.toLowerCase().includes(query.trim().toLowerCase()),
  );
  const examples = {
    Checkbox: (
      <Row>
        <Checkbox
          label="Email updates"
          checked={emailUpdates}
          onChange={subscribe}
        />
        <Checkbox label="Weekly digest" checked={digest} onChange={weekly} />
        <Checkbox
          label="Select all files"
          checked={!!all}
          indeterminate={all === null}
          onChange={check}
        />
        <Checkbox label="Required" checked disabled onChange={() => {}} />
      </Row>
    ),
    RadioGroup: (
      <RadioGroup
        label="Access"
        options={["Can edit", "Can view"]}
        value={access}
        onChange={grant}
      />
    ),
    Switch: (
      <Row>
        <Switch label="Auto-save" checked={autosave} onChange={save} />
        <Switch label="Offline access" checked={offline} onChange={cache} />
      </Row>
    ),
    SegmentedControl: (
      <SegmentedControl
        label="Period"
        options={["Day", "Week", "Month"]}
        value={period}
        onChange={changePeriod}
      />
    ),
    Chip: (
      <Row gap={8}>
        {["Design", "Research", "Engineering"].map((topic) => (
          <Chip
            key={topic}
            label={topic}
            checked={topics.includes(topic)}
            onChange={(on) =>
              setTopics(
                on ? [...topics, topic] : topics.filter((t) => t !== topic),
              )
            }
          />
        ))}
      </Row>
    ),
    Slider: (
      <Slider
        label="Progress"
        value={progress}
        onChange={adjust}
        format={(n) => n + "%"}
      />
    ),
    Field: (
      <Stack>
        <Field
          label="Project name"
          value={project}
          onChange={(e) => rename(e.target.value)}
        />
        <Field
          label="Email address"
          type="email"
          value={email}
          required
          error={
            /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)
              ? undefined
              : "Enter a complete email address."
          }
          onChange={(e) => write(e.target.value)}
        />
      </Stack>
    ),
    Select: (
      <label className="lu-label">
        Default role
        <Select
          label="Default role"
          options={["Editor", "Viewer", "Admin"]}
          value={role}
          onChange={assign}
        />
      </label>
    ),
    Dropdown: (
      <Dropdown
        label="Project owner"
        options={["Maya Chen", "Alex Kim", "Sam Rivera", "Priya Rao"]}
        disabledOptions={["Alex Kim"]}
        value={owner}
        onChange={setOwner}
      />
    ),
    TextArea: (
      <TextArea
        label="Project notes"
        value={notes}
        onChange={edit}
        maxLength={500}
        placeholder="Add a note"
      />
    ),
    DatePicker: <DatePicker value={date} onChange={pick} />,
    Breadcrumbs: (
      <Breadcrumbs
        onNavigate={
          onNavigate
            ? (href) => {
                inspect(null);
                onNavigate(href);
              }
            : undefined
        }
        items={[
          { label: "Library", href: "#foundations" },
          { label: "Components", href: "#components" },
        ]}
        current="Navigation"
      />
    ),
    Tabs: (
      <Stack gap={20}>
        <label className="lu-label">
          Variant
          <Select
            label="Variant"
            options={variants}
            value={variant}
            onChange={setVariant}
          />
        </label>
        <TabExample key={variant} variant={variant} />
      </Stack>
    ),
    SearchField: (
      <SearchField
        label="Search files"
        value={query}
        onChange={(next) => {
          search(next);
          go(1);
        }}
      />
    ),
    Pagination: (
      <Pagination
        page={page}
        pages={Math.ceil(matches.length / 3)}
        onChange={go}
      />
    ),
  };
  const workspace = <Field label="Workspace ID" disabled value="WS-1024" />;
  const results = (
    <div aria-live="polite">
      {matches.length
        ? matches.slice((page - 1) * 3, page * 3).map((file) => (
            <div
              key={file}
              style={{
                paddingBlock: 10,
                borderBottom: "1px solid var(--edge)",
              }}
            >
              {file}
            </div>
          ))
        : "No matching files"}
    </div>
  );
  function trigger(name: Name) {
    return (
      <button
        type="button"
        className="inspect-title"
        aria-expanded={detail === name}
        onClick={(e) => {
          e.currentTarget.focus({ preventScroll: true });
          inspect(name);
          show((n) => n + 1);
        }}
      >
        {name}
      </button>
    );
  }
  function sample(name: Name) {
    return (
      <Stack gap={8} key={name}>
        <h3>{trigger(name)}</h3>
        {examples[name]}
        {name === "Field" && workspace}
      </Stack>
    );
  }
  return (
    <>
      <section id="selection">
        <div className="cap">
          <h2>Selection &amp; input</h2>
        </div>
        <div className="grid">
          <Card gap={24}>
            {sample("Checkbox")}
            {sample("RadioGroup")}
            {sample("Switch")}
            {sample("SegmentedControl")}
            {sample("Chip")}
            {sample("Slider")}
          </Card>
          <Card gap={24}>
            {sample("Field")}
            {sample("Select")}
            {sample("Dropdown")}
            {sample("TextArea")}
          </Card>
        </div>
      </section>
      <section id="tabs">
        <div className="cap">
          <h2>{trigger("Tabs")}</h2>
        </div>
        <div className="grid">
          {variants.map((mode) => (
            <Card key={mode} gap={16}>
              <strong>{tabExamples[mode].title}</strong>
              <TabExample variant={mode} />
            </Card>
          ))}
        </div>
      </section>
      <section id="calendar">
        <div className="cap">
          <h2>Date picker &amp; navigation</h2>
        </div>
        <div className="grid">
          <Card gap={24}>
            {sample("DatePicker")}
            {sample("Breadcrumbs")}
          </Card>
          <Card gap={24}>
            {sample("SearchField")}
            {results}
            {sample("Pagination")}
          </Card>
        </div>
      </section>
      {detail && (
        <Canvas
          title={detail + " details"}
          requestKey={request}
          onClose={() => inspect(null)}
        >
          <Stack gap={20} key={detail}>
            <p>{details[detail].purpose}</p>
            <h3>Live preview</h3>
            {detail === "Pagination" ? (
              <Pagination page={previewPage} pages={48} onChange={previewGo} />
            ) : (
              examples[detail]
            )}
            {detail === "Field" && workspace}
            {detail === "SearchField" && results}
            <Stack gap={8}>
              <h3>Usage</h3>
              <p>{details[detail].usage}</p>
              <CodeBlock
                code={
                  detail === "Tabs"
                    ? details.Tabs.code.replace("segmented", variant)
                    : details[detail].code
                }
              />
            </Stack>
            <h3>Props</h3>
            {Object.entries(props[detail]).map(([key, [type, status]]) => (
              <Stack
                key={key}
                gap={4}
                style={{
                  borderTop: "1px solid var(--edge)",
                  paddingTop: 12,
                  overflowWrap: "anywhere",
                }}
              >
                <Row style={{ justifyContent: "space-between" }}>
                  <strong>{key}</strong>
                  <small>
                    {["Required", "Optional"].includes(status)
                      ? status
                      : status.startsWith("Optional")
                        ? status
                        : "Optional · Default " + status}
                  </small>
                </Row>
                <code style={{ font: "var(--code-sm)" }}>{type}</code>
              </Stack>
            ))}
            <h3>Variants</h3>
            <p>{details[detail].variants}</p>
          </Stack>
        </Canvas>
      )}
    </>
  );
}
