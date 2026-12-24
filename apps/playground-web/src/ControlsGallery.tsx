import { useState } from "react";
import {
  Button,
  Canvas,
  Card,
  Field,
  Row,
  Select,
  Stack,
  Switch,
  Tabs,
} from "@luma/web";
import { PanelRight } from "lucide-react";
import {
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
} from "../../../packages/web/src/Controls";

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
  Checkbox: [
    "label, checked, onChange, indeterminate?, disabled?",
    "Checked, unchecked, mixed and disabled",
  ],
  RadioGroup: [
    "label, options, value, onChange, disabled?",
    "Choose one access level with the arrow keys.",
  ],
  Switch: ["label, checked, onChange", "On and off"],
  SegmentedControl: [
    "label, options, value, onChange",
    "Day, week and month. Use left and right arrows.",
  ],
  Chip: [
    "label, checked, onChange, disabled?",
    "Independent filters can be selected together.",
  ],
  Slider: [
    "label, value, onChange, min?, max?, step?, format?, disabled?",
    "Continuous range or stepped values with a formatted readout",
  ],
  Field: [
    "label, error?, value, onChange and native input attributes",
    "Text, invalid email and disabled workspace ID",
  ],
  Select: ["label, options, value, onChange", "Editor, viewer and admin"],
  TextArea: [
    "label, value, onChange, error?, rows?, maxLength?",
    "Resizable notes with an optional length limit",
  ],
  DatePicker: [
    "label?, value (Date), onChange (Date)",
    "Arrows move by day or week. Home and End move within a week. Page Up and Page Down change months. Hold Shift to change years. Enter selects.",
  ],
  Breadcrumbs: [
    "items ({ label, href }[]), current, label?",
    "Linked ancestors and current page",
  ],
  Tabs: ["options, value, onChange", "All files, shared and starred"],
  SearchField: [
    "label, value, onChange, placeholder?, disabled?",
    "Empty, filtered and no matches",
  ],
  Pagination: [
    "page, pages, onChange, label?",
    "One-based pages with first and last limits",
  ],
};
type Name = keyof typeof details;
export function ControlsGallery() {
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
        items={[
          { label: "Library", href: "#type" },
          { label: "Components", href: "#buttons" },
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
  function links(...names: Name[]) {
    return (
      <Row gap={4}>
        {names.map((name) => (
          <Button
            key={name}
            variant="quiet"
            size="small"
            aria-label={
              "Inspect " +
              name +
              (["Tabs", "Switch", "Field"].includes(name) ? " example" : "")
            }
            aria-expanded={detail === name}
            onPress={() => {
              inspect(name);
              show((n) => n + 1);
            }}
          >
            <PanelRight size={14} />
            {name}
          </Button>
        ))}
      </Row>
    );
  }
  return (
    <>
      <section id="selection">
        <div className="cap">
          <span>08</span>
          <h2>Selection &amp; input</h2>
          <span>Try Tab, Space and the arrow keys</span>
        </div>
        <div className="grid">
          <Card gap={20}>
            <h3>Selection controls</h3>
            {examples.Checkbox}
            {examples.RadioGroup}
            {examples.Switch}
            {examples.SegmentedControl}
            {examples.Chip}
            {examples.Slider}
            {links(
              "Checkbox",
              "RadioGroup",
              "Switch",
              "SegmentedControl",
              "Chip",
              "Slider",
            )}
          </Card>
          <Card>
            <h3>Text fields</h3>
            {examples.Field}
            {examples.Select}
            {workspace}
            {examples.TextArea}
            {links("Field", "Select", "TextArea")}
          </Card>
        </div>
      </section>
      <section id="calendar">
        <div className="cap">
          <span>09</span>
          <h2>Date picker &amp; navigation</h2>
          <span>Calendar · tabs · breadcrumbs · pagination</span>
        </div>
        <div className="grid">
          <Card>
            {examples.DatePicker}
            {links("DatePicker")}
          </Card>
          <Card>
            {examples.Breadcrumbs}
            {examples.Tabs}
            {examples.SearchField}
            {results}
            {matches.length > 0 && examples.Pagination}
            {links("Breadcrumbs", "Tabs", "SearchField", "Pagination")}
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
            <h3>Live preview</h3>
            {examples[detail]}
            {detail === "Field" && workspace}
            {["Tabs", "SearchField", "Pagination"].includes(detail) && results}
            <h3>Props</h3>
            <p>{details[detail][0]}</p>
            <h3>Variants</h3>
            <p>{details[detail][1]}</p>
          </Stack>
        </Canvas>
      )}
    </>
  );
}
