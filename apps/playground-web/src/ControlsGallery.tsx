import { Approval, approvalDescription } from "./Approval";
import { Editor } from "./Inspector";
import { CodeBlock } from "./CodeBlock";
import { useId, useState, type ComponentProps } from "react";
import {
  Tabs,
  Dropdown,
  Canvas,
  Card,
  Field,
  Row,
  Stack,
  Switch,
  Breadcrumbs,
  Checkbox,
  Chip,
  DatePicker,
  type DatePickerRange,
  RadioGroup,
  SegmentedControl,
  Slider,
  TextArea,
} from "@luma/web";

const modes = ["Single", "Multiple", "Range"] as const;
type CalendarMode = (typeof modes)[number];
const calendarExamples = {
  Single:
    "<DatePicker value={date} onChange={setDate} onClear={() => setDate(null)} />",
  Multiple: '<DatePicker mode="multiple" value={dates} onChange={setDates} />',
  Range: `import { useState } from "react";
import { DatePicker, type DatePickerRange } from "@luma/web";

export function ReportingPeriod() {
  const [range, setRange] = useState<DatePickerRange>([]);
  return (
    <DatePicker
      mode="range"
      value={range}
      onChange={setRange}
    />
  );
}`,
};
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
    purpose:
      "Choose a local date, independent dates or an inclusive date range.",
    usage:
      "Use arrows to move by day or week, Home and End for week boundaries, and Page Up or Page Down for months. Hold Shift to change years. Enter or Space selects the focused day.",
    code: calendarExamples.Single,
    variants:
      "Single replaces the date. Multiple toggles each day independently. Range accepts either endpoint first and returns ordered dates. Pick again to start a new range.",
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
};
const components = {
  Checkbox,
  RadioGroup,
  Switch,
  SegmentedControl,
  Chip,
  Slider,
  Field,
  Dropdown,
  TextArea,
  DatePicker,
  Breadcrumbs,
  Tabs,
};
type PropNames<T> = T extends unknown ? keyof T : never;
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
  DatePicker: {
    label: ["string", "Choose date"],
    mode: ['"single" | "multiple" | "range"', "single"],
    value: [
      "Single · Date | null. Multiple · Date[]. Range · [] | [Date] | [Date, Date].",
      "Required",
    ],
    onChange: [
      "Single · (date: Date) => void. Multiple · (dates: Date[]) => void. Range · (range: DatePickerRange) => void.",
      "Required",
    ],
    onClear: [
      "() => void",
      "Optional · Single only. Multiple and range emit [] on clear.",
    ],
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
} satisfies {
  [K in keyof typeof components]: Partial<
    Record<PropNames<ComponentProps<(typeof components)[K]>>, Prop>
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
    [notes, edit] = useState(""),
    [mode, setMode] = useState<CalendarMode>("Single"),
    [date, setDate] = useState<Date | null>(() => new Date()),
    [dates, setDates] = useState<Date[]>([]),
    [range, setRange] = useState<DatePickerRange>([]),
    [variant, setVariant] = useState<Variant>("segmented");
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
    DatePicker: (
      <Stack gap={20} style={{ maxWidth: 384 }}>
        <SegmentedControl
          label="Selection mode"
          options={modes}
          value={mode}
          onChange={setMode}
        />
        {mode === "Single" ? (
          <DatePicker
            value={date}
            onChange={setDate}
            onClear={() => setDate(null)}
          />
        ) : mode === "Multiple" ? (
          <DatePicker mode="multiple" value={dates} onChange={setDates} />
        ) : (
          <DatePicker mode="range" value={range} onChange={setRange} />
        )}
      </Stack>
    ),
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
        <Dropdown
          clearable={false}
          label="Variant"
          options={variants}
          value={variant}
          onChange={(option) => {
            if (option) setVariant(option);
          }}
        />
        <TabExample key={variant} variant={variant} />
      </Stack>
    ),
  };
  const workspace = <Field label="Workspace ID" disabled value="WS-1024" />;
  function trigger(name: Name) {
    return (
      <button
        type="button"
        className="inspect-title"
        aria-description={approvalDescription(name)}
        aria-expanded={detail === name}
        onClick={(e) => {
          e.currentTarget.focus({ preventScroll: true });
          inspect(name);
          show((n) => n + 1);
        }}
      >
        {name}
        <Approval name={name} />
      </button>
    );
  }
  const names = [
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
  ] as const satisfies readonly Name[];
  return (
    <>
      {names.map((name) => (
        <section
          key={name}
          id={name === "DatePicker" ? "calendar" : name.toLowerCase()}
        >
          <div className="cap">
            <h2>{trigger(name)}</h2>
          </div>
          <Card
            gap={16}
            style={name === "DatePicker" ? { maxWidth: 432 } : undefined}
          >
            {name === "Tabs" ? (
              <div className="grid">
                {variants.map((variant) => (
                  <Stack key={variant} gap={16}>
                    <strong>{tabExamples[variant].title}</strong>
                    <TabExample variant={variant} />
                  </Stack>
                ))}
              </div>
            ) : (
              <>
                {examples[name]}
                {name === "Field" && workspace}
              </>
            )}
          </Card>
        </section>
      ))}
      {detail && (
        <Canvas
          title={detail + " details"}
          requestKey={request}
          onClose={() => inspect(null)}
        >
          <Stack gap={20} key={detail}>
            <p>{details[detail].purpose}</p>
            {detail === "Field" || detail === "Switch" ? (
              <Editor name={detail} />
            ) : (
              <>
                <h3>Live preview</h3>
                {examples[detail]}
              </>
            )}
            <Stack gap={8}>
              <h3>Usage</h3>
              <p>{details[detail].usage}</p>
              {detail === "DatePicker" && mode === "Range" && (
                <p>
                  Choose either endpoint first. Hover or move focus to preview
                  the interval, then select the second day to confirm. Both
                  dates count. Clear range resets the value to an empty array.
                </p>
              )}
              <CodeBlock
                code={
                  detail === "Tabs"
                    ? details.Tabs.code.replace("segmented", variant)
                    : detail === "DatePicker"
                      ? calendarExamples[mode]
                      : details[detail].code
                }
              />
            </Stack>
            <div className="inspector-props">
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
            </div>
            <h3>Variants</h3>
            <p>{details[detail].variants}</p>
          </Stack>
        </Canvas>
      )}
    </>
  );
}
