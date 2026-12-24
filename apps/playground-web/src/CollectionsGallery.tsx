import { ViewCode } from "./ViewCode";
import { activity, documents } from "../../playground-native/gallery-data";
import { Approval, approvalDescription } from "./Approval";
import { useState, type ComponentProps } from "react";
import {
  FileText,
  ToggleRight,
  SlidersHorizontal,
  ListFilter,
  CalendarDays,
  MousePointerClick,
  PanelsTopLeft,
  CreditCard,
  SquareCheck,
  ChevronRight,
  FilePlus,
  PencilLine,
  Circle,
  Square,
  Triangle,
  Hexagon,
} from "lucide-react";
import { CodeBlock } from "./CodeBlock";
import {
  Accordion,
  Avatar,
  Button,
  Canvas,
  Card,
  DataTable,
  Divider,
  Filter,
  List,
  ListItem,
  Pagination,
  SegmentedControl,
  Row,
  Stack,
  Table,
  Text,
} from "@luma/web";

const docs = {
  Card: {
    purpose:
      "Group a heading, related content and optional actions on one surface.",
    usage:
      "Lead with a short heading. Put actions after the body and omit the footer when there is nothing to do.",
  },
  List: {
    purpose: "Show a sequence of related items.",
    usage:
      "Use compact density for activity and regular density for navigation. Use one ListItem per entry. Give repeated lists distinct accessible names and use stable keys for changing data.",
  },
  ListItem: {
    purpose: "Align a label with supporting content in a list.",
    usage:
      "Place the main label in children. Use href for navigation or selection for a checkbox. Keep interactive children outside either type of row.",
  },
  Avatar: {
    purpose: "Identify a person by image or initials.",
    usage:
      "Provide a meaningful name for screen readers and the initials fallback. Keep one size within each group.",
  },
  Accordion: {
    purpose: "Keep optional explanations close to their topic.",
    usage:
      "Use a descriptive title. Keep essential instructions visible outside the collapsed panel.",
  },
  Divider: {
    purpose: "Mark a boundary between related groups.",
    usage:
      "Use spacing first. Place a vertical divider inside a row so it stretches to the content height.",
  },
  Table: {
    purpose: "Compare values across a small set of rows.",
    usage:
      "Name the table and mark each column header with scope. Use DataTable when people need to search or sort.",
  },
  DataTable: {
    purpose: "Search, sort and select rows in a larger collection.",
    usage:
      "Give each row a stable key. Supply compare for sortable columns and keep selected keys in state across pages.",
  },
  Filters: {
    purpose: "Narrow a collection by a single choice.",
    usage:
      "Name the criterion and include a choice that clears it. Apply the selected value to the displayed rows.",
  },
  Pagination: {
    purpose: "Move through a collection one page at a time.",
    usage:
      "Start at page one. Reset the page when filtering changes the result set. Give each navigation group a unique label.",
  },
};
type Example = keyof typeof docs;
type Fields<P, Prefix extends string = ""> = {
  [K in keyof P & string as `${Prefix}${K}`]-?: {} extends Pick<P, K>
    ? readonly [type: string, status: "Optional", defaultValue?: string]
    : readonly [type: string, status: "Required"];
};
type DataProps = ComponentProps<typeof DataTable>;
type NativeFields<P> = Fields<
  Pick<
    P,
    Extract<
      keyof P,
      | "children"
      | "style"
      | "className"
      | "aria-label"
      | "gap"
      | "leading"
      | "trailing"
      | "density"
      | "supporting"
      | "href"
      | "selection"
    >
  >
> & {
  "...attributes": readonly [string, "Optional"];
};
type CollectionProps = {
  Card: NativeFields<ComponentProps<typeof Card>>;
  List: NativeFields<ComponentProps<typeof List>>;
  ListItem: NativeFields<ComponentProps<typeof ListItem>> &
    Fields<
      NonNullable<ComponentProps<typeof ListItem>["selection"]>,
      "selection."
    >;
  Table: NativeFields<ComponentProps<typeof Table>>;
  Avatar: Fields<ComponentProps<typeof Avatar>>;
  Accordion: Fields<ComponentProps<typeof Accordion>>;
  Divider: Fields<ComponentProps<typeof Divider>>;
  Filters: Fields<ComponentProps<typeof Filter>>;
  Pagination: Fields<ComponentProps<typeof Pagination>>;
  DataTable: Fields<DataProps> &
    Fields<DataProps["columns"][number], "columns[]."> &
    Fields<NonNullable<DataProps["filters"]>[number], "filters[]."> &
    Fields<NonNullable<DataProps["selection"]>, "selection.">;
};
const native = {
  children: ["ReactNode", "Optional"],
  style: ["CSSProperties", "Optional"],
  className: ["string", "Optional"],
  "aria-label": ["string", "Optional"],
} as const;
const label = ["string", "Required"] as const;
const content = ["ReactNode", "Required"] as const;
const props: CollectionProps = {
  Card: {
    ...native,
    gap: ["number", "Optional", "16"],
    "...attributes": ["HTMLAttributes<HTMLDivElement>", "Optional"],
  },
  List: {
    ...native,
    density: ['"regular" | "compact"', "Optional", "regular"],
    className: ["string", "Optional", '""'],
    "...attributes": ['ComponentProps<"ul">', "Optional"],
  },
  ListItem: {
    ...native,
    leading: ["ReactNode", "Optional"],
    supporting: ["ReactNode", "Optional"],
    href: ["string", "Optional"],
    selection: ['ComponentProps<typeof ListItem>["selection"]', "Optional"],
    "selection.checked": ["boolean", "Required"],
    "selection.onChange": ["(checked: boolean) => void", "Required"],
    "selection.disabled": ["boolean", "Optional"],
    trailing: ["ReactNode", "Optional"],
    "...attributes": ['ComponentProps<"li">', "Optional"],
  },
  Table: {
    ...native,
    className: ["string", "Optional", '""'],
    "...attributes": ['ComponentProps<"table">', "Optional"],
  },
  Avatar: {
    name: label,
    src: ["string", "Optional"],
    size: ['"small" | "medium" | "large"', "Optional", "medium"],
  },
  Accordion: {
    title: label,
    children: content,
    defaultOpen: ["boolean", "Optional", "false"],
  },
  Divider: { vertical: ["boolean", "Optional", "false"] },
  Filters: {
    label,
    options: ["readonly T[] (T extends string)", "Required"],
    value: ["T", "Required"],
    onChange: ["(value: T) => void", "Required"],
  },
  Pagination: {
    label: ["string", "Optional", "Pagination"],
    page: ["number", "Required"],
    pages: ["number", "Required"],
    onChange: ["(page: number) => void", "Required"],
  },
  DataTable: {
    label,
    rows: ["readonly T[]", "Required"],
    rowKey: ["(row: T) => string", "Required"],
    columns: ["readonly Column<T>[]", "Required"],
    "columns[].id": label,
    "columns[].header": label,
    "columns[].cell": ["(row: T) => ReactNode", "Required"],
    "columns[].compare": ["(a: T, b: T) => number", "Optional"],
    pageSize: ["number", "Optional", "10"],
    searchText: ["(row: T) => string", "Optional"],
    searchLabel: ["string", "Optional", "Search"],
    empty: ["ReactNode", "Optional", "No results"],
    filters: ['DataTableProps<T>["filters"]', "Optional", "[]"],
    "filters[].label": label,
    "filters[].options": ["readonly string[]", "Required"],
    "filters[].matches": ["(row: T, value: string) => boolean", "Required"],
    selection: ['DataTableProps<T>["selection"]', "Optional"],
    "selection.keys": ["readonly string[]", "Required"],
    "selection.onChange": ["(keys: string[]) => void", "Required"],
    "selection.label": ["(row: T) => string", "Required"],
  },
};
function PropList({ name }: { name: Example }) {
  return (
    <Stack className="inspector-props" gap={8}>
      <h3>Props</h3>
      {name === "DataTable" && (
        <p>
          T is the row type. Nested fields apply only when you supply their
          parent option.
        </p>
      )}
      <List aria-label="Props">
        {Object.entries(props[name]).map(([key, [type, status, fallback]]) => (
          <ListItem key={key}>
            <Stack gap={4}>
              <Row className="between">
                <strong>{key}</strong>
                <small>
                  {status}
                  {fallback !== undefined && " · Default · " + fallback}
                </small>
              </Row>
              <code style={{ font: "var(--code-sm)" }}>{type}</code>
            </Stack>
          </ListItem>
        ))}
      </List>
    </Stack>
  );
}
const shapeIcons = { Square, Circle, Triangle, Hexagon, Oval: Circle };
const shapes: {
  name: keyof typeof shapeIcons;
  edges: string;
  corners: number;
}[] = [
  { name: "Square", edges: "Straight", corners: 4 },
  { name: "Circle", edges: "Curved", corners: 0 },
  { name: "Triangle", edges: "Straight", corners: 3 },
  { name: "Oval", edges: "Curved", corners: 0 },
  { name: "Hexagon", edges: "Straight", corners: 6 },
];
const options = ["All edges", "Curved", "Straight"];
const matches = (shape: (typeof shapes)[number], value: string) =>
  value === "All edges" || shape.edges === value;

function Cards({ variant }: { variant?: string }) {
  const [expanded, setExpanded] = useState(false);
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,240px),1fr))",
        gap: 16,
      }}
    >
      {variant !== "Action" && (
        <Card gap={12}>
          <h3>Circle</h3>
          <p>A circle has no corners.</p>
        </Card>
      )}
      {variant !== "Basic" && (
        <Card gap={12}>
          <h3>Square</h3>
          <p>A square has four equal sides.</p>
          {expanded && <p>Each corner is a right angle.</p>}
          <footer>
            <Button
              size="small"
              variant="secondary"
              aria-expanded={expanded}
              onPress={() => setExpanded(!expanded)}
            >
              {expanded ? "Show less" : "Show more"}
            </Button>
          </footer>
        </Card>
      )}
    </div>
  );
}
export function ShapeTable({ variant }: { variant?: string }) {
  const [selected, setSelected] = useState<string[]>([]);
  return (
    <DataTable
      label="Shapes"
      rows={shapes}
      rowKey={(shape) => shape.name}
      pageSize={3}
      searchLabel="Find a shape"
      searchText={(shape) => shape.name}
      filters={[{ label: "Filter shapes", options, matches }]}
      empty="No matching shapes"
      selection={
        variant === "Search"
          ? undefined
          : {
              keys: selected,
              onChange: setSelected,
              label: (shape) => shape.name,
            }
      }
      columns={[
        {
          id: "shape",
          header: "Shape",
          cell: (s) => <ShapeName name={s.name} />,
          compare: (a, b) => a.name.localeCompare(b.name),
        },
        {
          id: "edges",
          header: "Edges",
          cell: (s) => s.edges,
          compare: (a, b) => a.edges.localeCompare(b.edges),
        },
        {
          id: "corners",
          header: "Corners",
          cell: (s) => s.corners,
          compare: (a, b) => a.corners - b.corners,
        },
      ]}
    />
  );
}
function ShapeName({ name }: { name: keyof typeof shapeIcons }) {
  const Icon = shapeIcons[name];
  return (
    <Row gap={8} style={{ flexWrap: "nowrap" }}>
      <Icon
        aria-hidden
        size={18}
        style={{
          color: "var(--brand)",
          transform: name === "Oval" ? "scaleX(.75)" : undefined,
        }}
      />
      {name}
    </Row>
  );
}
function ListExample({ variant }: { variant: string }) {
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  if (variant === "Activity")
    return (
      <List density="compact" aria-label="Recent activity">
        {activity.map(([action, time]) => (
          <ListItem
            key={action}
            leading={
              action.startsWith("Added") ? (
                <FilePlus size={16} />
              ) : (
                <PencilLine size={16} />
              )
            }
            trailing={<small>{time}</small>}
          >
            {action}
          </ListItem>
        ))}
      </List>
    );
  if (variant === "Navigation")
    return (
      <List aria-label="Component links">
        {(
          [
            ["Buttons", "Trigger an action", "#buttons", MousePointerClick],
            [
              "Checkbox",
              "Choose one or more options",
              "#checkbox",
              SquareCheck,
            ],
            ["Tabs", "Move between views", "#tabs", PanelsTopLeft],
            ["DatePicker", "Pick dates or a range", "#calendar", CalendarDays],
            ["Card", "Group related content", "#cards", CreditCard],
            ["Switch", "Turn a setting on or off", "#switch", ToggleRight],
            ["Slider", "Adjust a numeric value", "#slider", SlidersHorizontal],
            ["Dropdown", "Find an option by name", "#dropdown", ListFilter],
          ] as const
        ).map(([title, description, href, Icon]) => (
          <ListItem
            key={href}
            href={href}
            leading={<Icon size={20} />}
            supporting={description}
            trailing={<ChevronRight size={16} />}
          >
            {title}
          </ListItem>
        ))}
      </List>
    );
  return (
    <List aria-label="Select documents">
      {documents.map((title) => (
        <ListItem
          key={title}
          selection={{
            checked: !!checked[title],
            onChange: (value) =>
              setChecked((current) => ({ ...current, [title]: value })),
          }}
          leading={<FileText size={18} />}
        >
          {title}
        </ListItem>
      ))}
    </List>
  );
}
function ShapeRows({
  rows,
  footer = false,
}: {
  rows: typeof shapes;
  footer?: boolean;
}) {
  return (
    <Table aria-label="Shape properties">
      <thead>
        <tr>
          <th scope="col">Shape</th>
          <th scope="col">Edges</th>
          <th scope="col">Corners</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((s) => (
          <tr key={s.name}>
            <td>
              <ShapeName name={s.name} />
            </td>
            <td>{s.edges}</td>
            <td>{s.corners}</td>
          </tr>
        ))}
      </tbody>
      {footer && (
        <tfoot>
          <tr>
            <th scope="row" colSpan={2}>
              Total corners
            </th>
            <td>{rows.reduce((n, s) => n + s.corners, 0)}</td>
          </tr>
        </tfoot>
      )}
    </Table>
  );
}
export function PagedShapes({
  initialPage = 1,
  initialEdge = options[0],
  showFilter = false,
}: {
  initialPage?: number;
  initialEdge?: string;
  showFilter?: boolean;
}) {
  const [edge, setEdge] = useState(initialEdge),
    [page, setPage] = useState(initialPage);
  const filtered = shapes.filter((s) => matches(s, edge));
  const pages = Math.ceil(filtered.length / 2);
  return (
    <Stack>
      {showFilter && (
        <Row>
          <Filter
            label="Edge type"
            options={options}
            value={edge}
            onChange={(value) => {
              setEdge(value);
              setPage(1);
            }}
          />
          <Text kind="caption" role="status">
            {filtered.length} shapes
          </Text>
        </Row>
      )}
      <ShapeRows rows={filtered.slice(2 * (page - 1), 2 * page)} />
      <Pagination
        label={showFilter ? "Filtered shapes" : "Examples"}
        page={page}
        pages={pages}
        onChange={setPage}
      />
    </Stack>
  );
}
const avatarNames: Record<string, string> = {
  Small: "Alex Chen",
  Medium: "John Doe",
  Large: "Jamie Kim",
};
function Preview({ name, variant }: { name: Example; variant?: string }) {
  switch (name) {
    case "Card":
      return <Cards variant={variant} />;
    case "List":
      return <ListExample variant={variant ?? "Activity"} />;
    case "ListItem":
      return <ListExample variant={variant ?? "Navigation"} />;
    case "Avatar":
      return variant ? (
        <Avatar
          name={avatarNames[variant]}
          size={variant.toLowerCase() as "small" | "medium" | "large"}
        />
      ) : (
        <Row gap={16}>
          <Avatar name={avatarNames.Small} size="small" />
          <Avatar name={avatarNames.Medium} />
          <Avatar name={avatarNames.Large} size="large" />
        </Row>
      );
    case "Accordion":
      return (
        <Accordion title="What is a polygon?" defaultOpen={variant === "Open"}>
          A closed shape with straight sides.
        </Accordion>
      );
    case "Divider":
      return variant === "Vertical" ? (
        <Row>
          Circle
          <Divider vertical />
          Square
        </Row>
      ) : (
        <Stack>
          Circle
          <Divider />
          Square
        </Stack>
      );
    case "Table":
      return (
        <ShapeRows rows={shapes.slice(0, 3)} footer={variant === "Totals"} />
      );
    case "DataTable":
      return <ShapeTable variant={variant} />;
    case "Filters":
      return <PagedShapes showFilter initialEdge={variant ?? options[0]} />;
    case "Pagination":
      return (
        <PagedShapes
          initialPage={variant === "Middle" ? 2 : variant === "Last" ? 3 : 1}
        />
      );
  }
}
export function CollectionsGallery() {
  const [detail, setDetail] = useState<Example>(),
    [request, setRequest] = useState(0);
  return (
    <>
      {(["Card", "ListItem", "Avatar", "Accordion", "Divider"] as const).map(
        (name) => (
          <section
            key={name}
            id={
              name === "Card"
                ? "cards"
                : name.toLowerCase().replaceAll(" ", "-")
            }
          >
            <ViewCode name={name} />
            <div className="cap" style={{ marginBottom: 12 }}>
              <h2>
                <button
                  className="inspect-title"
                  aria-description={approvalDescription(name)}
                  type="button"
                  style={{ minHeight: 36 }}
                  onClick={() => {
                    setDetail(name);
                    setRequest(request + 1);
                  }}
                >
                  {name}
                  <Approval name={name} />
                </button>
              </h2>
            </div>
            {name === "Card" ? (
              <Cards />
            ) : (
              <Card>
                <Preview name={name} />
              </Card>
            )}
          </section>
        ),
      )}
      <Canvas
        title={(detail ?? "Collection") + " details"}
        open={!!detail}
        requestKey={request}
        onClose={() => setDetail(undefined)}
      >
        {detail && <Guide key={detail} name={detail} />}
      </Canvas>
    </>
  );
}
const listExamples = {
  Activity: `<List density="compact" aria-label="Recent activity">
  <ListItem leading={<PencilLine size={16} />}
    trailing={<small>2 min ago</small>}>
    Updated project brief
  </ListItem>
</List>`,
  Navigation: `<List>
  <ListItem href="#calendar"
    leading={<CalendarDays size={20} />}
    supporting="Pick dates or a range"
    trailing={<ChevronRight size={16} />}>
    DatePicker
  </ListItem>
</List>`,
  Selectable: `const [checked, setChecked] = useState(false);
return (
  <List>
    <ListItem selection={{ checked, onChange: setChecked }}>
      Project brief
    </ListItem>
  </List>
);`,
};
function dataCode(selectable: boolean) {
  return `${selectable ? "const [keys, setKeys] = useState<string[]>([]);\n" : ""}return (
  <DataTable label="Shapes"
    rows={["Square", "Circle", "Triangle", "Oval"]}
    rowKey={name => name}
    pageSize={3}
    searchText={name => name}${selectable ? "\n    selection={{ keys, onChange: setKeys, label: name => name }}" : ""}
    columns={[{
      id: "shape", header: "Shape",
      cell: name => name,
      compare: (a, b) => a.localeCompare(b)
    }]}
  />
);`;
}
function filterCode(edge: string) {
  return `const [edge, setEdge] = useState("${edge}");
return (
  <Filter label="Edge type"
    options={["All edges", "Curved", "Straight"]}
    value={edge} onChange={setEdge} />
);`;
}
function paginationCode(page: number) {
  return `const [page, setPage] = useState(${page});
return (
  <Pagination label="Examples"
    page={page} pages={3} onChange={setPage} />
);`;
}
const examples: Record<Example, Record<string, string>> = {
  Card: {
    Basic:
      "<Card gap={12}>\n  <h3>Circle</h3>\n  <p>A circle has no corners.</p>\n</Card>",
    Action: `const [open, setOpen] = useState(false);
return (
  <Card gap={12}>
    <h3>Square</h3>
    <p>A square has four equal sides.</p>
    {open && <p>Each corner is a right angle.</p>}
    <footer>
      <Button onPress={() => setOpen(!open)}>
        {open ? "Show less" : "Show more"}
      </Button>
    </footer>
  </Card>
);`,
  },
  List: listExamples,
  ListItem: listExamples,
  Avatar: Object.fromEntries(
    Object.entries(avatarNames).map(([size, name]) => [
      size,
      `<Avatar name="${name}" size="${size.toLowerCase()}" />`,
    ]),
  ),
  Accordion: {
    Closed:
      '<Accordion title="What is a polygon?">\n  A closed shape with straight sides.\n</Accordion>',
    Open: '<Accordion title="What is a polygon?" defaultOpen>\n  A closed shape with straight sides.\n</Accordion>',
  },
  Divider: {
    Horizontal: "<Stack>Circle <Divider /> Square</Stack>",
    Vertical: "<Row>Circle <Divider vertical /> Square</Row>",
  },
  Table: {
    Basic:
      '<Table aria-label="Corners">\n  <tbody><tr><th scope="row">Square</th><td>4</td></tr></tbody>\n</Table>',
    Totals:
      '<Table aria-label="Corners">\n  <tbody><tr><th scope="row">Square</th><td>4</td></tr></tbody>\n  <tfoot><tr><th scope="row">Total corners</th><td>4</td></tr></tfoot>\n</Table>',
  },
  DataTable: { Search: dataCode(false), Selectable: dataCode(true) },
  Filters: {
    "All edges": filterCode("All edges"),
    Curved: filterCode("Curved"),
    Straight: filterCode("Straight"),
  },
  Pagination: {
    First: paginationCode(1),
    Middle: paginationCode(2),
    Last: paginationCode(3),
  },
};
function Guide({ name }: { name: Example }) {
  const choices = Object.keys(examples[name]);
  const [variant, setVariant] = useState(choices[0]);
  return (
    <Stack gap={20}>
      <Stack gap={8}>
        <h3>Purpose</h3>
        <p>{docs[name].purpose}</p>
      </Stack>
      <Stack gap={8}>
        <h3>Variants</h3>
        <SegmentedControl
          label="Variants"
          options={choices}
          value={variant}
          onChange={setVariant}
        />
      </Stack>
      <Stack gap={8}>
        <h3>Live preview</h3>
        <Preview key={variant} name={name} variant={variant} />
      </Stack>
      <Stack gap={8} role="group" aria-label="Example">
        <h3>Example</h3>
        <CodeBlock code={examples[name][variant]} />
      </Stack>
      <Stack gap={8}>
        <h3>Usage</h3>
        <p>{docs[name].usage}</p>
      </Stack>
      <PropList name={name} />
    </Stack>
  );
}
