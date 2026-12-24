import { useState, type ComponentProps } from "react";
import {
  Dropdown,
  Canvas,
  Card,
  Field,
  Row,
  Select,
  Stack,
  Switch,
  Tabs,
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
const filters = ["All files", "Shared", "Starred"];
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
    purpose: "Switch between file views.",
    usage: "Reset pagination when the active view changes.",
    code: '<Tabs options={["All", "Shared"]} value={view} onChange={setView} />',
    variants: "Active and inactive views",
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
    usage: "Start at page one and update the page count after filtering.",
    code: "<Pagination page={page} pages={3} onChange={setPage} />",
    variants: "First, middle and last pages",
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
  Tabs: choice,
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
    [filter, select] = useState(filters[0]),
    [page, go] = useState(1),
    [query, search] = useState("");
  const matches = files.filter(
    (name, i) =>
      (filter === filters[0] || i % 2 === filters.indexOf(filter) - 1) &&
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
      <Tabs
        options={filters}
        value={filter}
        onChange={(next) => {
          select(next);
          go(1);
        }}
      />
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
        pages={Math.max(1, Math.ceil(matches.length / 3))}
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
  function sample(name: Name) {
    return (
      <Stack gap={8} key={name}>
        <h3>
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
        </h3>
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
          <span>Try Tab, Space and the arrow keys</span>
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
      <section id="calendar">
        <div className="cap">
          <h2>Date picker &amp; navigation</h2>
          <span>Calendar · tabs · breadcrumbs · pagination</span>
        </div>
        <div className="grid">
          <Card gap={24}>
            {sample("DatePicker")}
            {sample("Breadcrumbs")}
          </Card>
          <Card gap={24}>
            {sample("Tabs")}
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
            {examples[detail]}
            {detail === "Field" && workspace}
            {["Tabs", "SearchField", "Pagination"].includes(detail) && results}
            <Stack gap={8}>
              <h3>Usage</h3>
              <p>{details[detail].usage}</p>
              <pre
                style={{
                  whiteSpace: "pre-wrap",
                  overflowWrap: "anywhere",
                  padding: 16,
                  margin: 0,
                  background: "var(--soft)",
                  borderRadius: 17,
                  cornerShape: "squircle",
                }}
              >
                <code style={{ font: "var(--code-sm)" }}>
                  {details[detail].code}
                </code>
              </pre>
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
