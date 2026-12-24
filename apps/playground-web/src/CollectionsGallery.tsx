import { useState } from "react";
import { Circle, Square, Triangle } from "lucide-react";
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
  ResizablePanels,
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
    props:
      "children supplies the content. gap controls vertical spacing. Use style or className for layout.",
    variants: "Heading and body, or a footer with actions.",
    code: "<Card gap={12}>\n  <h3>Circle</h3>\n  <p>A circle has no corners.</p>\n</Card>",
  },
  List: {
    purpose: "Show a sequence of related items.",
    usage:
      "Use one ListItem per entry. Give repeated lists distinct accessible names and use stable keys for changing data.",
    props:
      "Accepts ul attributes, including aria-label and className, plus children.",
    variants: "Plain text or rows with icons and supporting text.",
    code: '<List aria-label="Shapes">\n  <ListItem>Circle</ListItem>\n  <ListItem>Square</ListItem>\n</List>',
  },
  ListItem: {
    purpose: "Align a label with supporting content in a list.",
    usage:
      "Place the main label in children. Keep trailing content short so the label has space to wrap.",
    props:
      "leading and trailing accept React nodes. Other li attributes pass through.",
    variants: "Label only, leading icon or trailing value.",
    code: '<List>\n  <ListItem trailing="4 sides">Square</ListItem>\n</List>',
  },
  Avatar: {
    purpose: "Identify a person by image or initials.",
    usage:
      "Provide a meaningful name for screen readers and the initials fallback. Keep one size within each group.",
    props: "name is required. src is optional. size defaults to medium.",
    variants: "Small, medium and large.",
    code: '<Avatar name="Alex Chen" size="large" />',
  },
  Accordion: {
    purpose: "Keep optional explanations close to their topic.",
    usage:
      "Use a descriptive title. Keep essential instructions visible outside the collapsed panel.",
    props:
      "title labels the toggle. children contains the answer. defaultOpen sets its initial state.",
    variants: "Initially expanded or collapsed.",
    code: '<Accordion title="What is a polygon?">\n  A closed shape with straight sides.\n</Accordion>',
  },
  Divider: {
    purpose: "Mark a boundary between related groups.",
    usage:
      "Use spacing first. Place a vertical divider inside a row so it stretches to the content height.",
    props: "vertical switches the line and its accessible orientation.",
    variants: "Horizontal or vertical.",
    code: "<Row>Circle <Divider vertical /> Square</Row>",
  },
  "Resizable panels": {
    purpose: "Let people adjust the space shared by two adjacent views.",
    usage:
      "Name the separator. Drag or use arrow keys to resize. Home and End select the limits. Enter restores an even split.",
    props:
      "first and second are the panel contents. label names the handle. initialSize sets the first panel’s percentage from 20 to 80.",
    variants: "Even or asymmetric split.",
    code: '<ResizablePanels\n  label="Resize panels"\n  initialSize={40}\n  first="Left"\n  second="Right"\n/>',
  },
  Table: {
    purpose: "Compare values across a small set of rows.",
    usage:
      "Name the table and mark each column header with scope. Use DataTable when people need to search or sort.",
    props:
      "Accepts native table attributes and children such as thead and tbody.",
    variants: "Simple or grouped headers, optional footer.",
    code: '<Table aria-label="Sides">\n  <tbody>\n    <tr><th scope="row">Square</th><td>4</td></tr>\n  </tbody>\n</Table>',
  },
  DataTable: {
    purpose: "Search, sort and select rows in a larger collection.",
    usage:
      "Give each row a stable key. Supply compare for sortable columns and keep selected keys in state across pages.",
    props:
      "label, rows, columns and rowKey are required. Add searchText, filters, pageSize, selection or empty as needed.",
    variants: "Read-only, searchable, filtered or selectable.",
    code: '<DataTable\n  label="Shapes"\n  rows={["Circle", "Square"]}\n  rowKey={name => name}\n  searchText={name => name}\n  columns={[{\n    id: "shape", header: "Shape",\n    cell: name => name,\n    compare: (a, b) => a.localeCompare(b)\n  }]}\n/>',
  },
  Filters: {
    purpose: "Narrow a collection by a single choice.",
    usage:
      "Name the criterion and include a choice that clears it. Apply the selected value to the displayed rows.",
    props:
      "Filter accepts label, options, value and onChange. Keep value in sync with the options.",
    variants: "All options or one category.",
    code: 'const [edge, setEdge] = useState("All");\nreturn (\n  <Filter label="Edge type"\n    options={["All", "Curved", "Straight"]}\n    value={edge} onChange={setEdge} />\n);',
  },
  Pagination: {
    purpose: "Move through a collection one page at a time.",
    usage:
      "Start at page one. Reset the page when filtering changes the result set. Give each navigation group a unique label.",
    props:
      "page is the current page. pages is the total page count. onChange receives the next page number.",
    variants: "First, middle and last pages.",
    code: 'const [page, setPage] = useState(1);\nreturn (\n  <Pagination label="Examples"\n    page={page} pages={3} onChange={setPage} />\n);',
  },
};
type Example = keyof typeof docs;
const shapes = [
  { name: "Square", edges: "Straight", corners: 4 },
  { name: "Circle", edges: "Curved", corners: 0 },
  { name: "Triangle", edges: "Straight", corners: 3 },
  { name: "Oval", edges: "Curved", corners: 0 },
  { name: "Hexagon", edges: "Straight", corners: 6 },
];
const options = ["All edges", "Curved", "Straight"];
const matches = (shape: (typeof shapes)[number], value: string) =>
  value === "All edges" || shape.edges === value;

function Cards() {
  const [expanded, setExpanded] = useState(false);
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,240px),1fr))",
        gap: 16,
      }}
    >
      <Card gap={12}>
        <h3>Circle</h3>
        <p>A circle has no corners.</p>
      </Card>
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
    </div>
  );
}
function ShapeTable() {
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
      selection={{
        keys: selected,
        onChange: setSelected,
        label: (shape) => shape.name,
      }}
      columns={[
        {
          id: "shape",
          header: "Shape",
          cell: (s) => s.name,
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
function Preview({ name }: { name: Example }) {
  const [edge, setEdge] = useState(options[0]),
    [page, setPage] = useState(1);
  switch (name) {
    case "Card":
      return <Cards />;
    case "List":
      return (
        <List aria-label="Basic shapes">
          <ListItem leading={<Circle size={18} />}>Circle</ListItem>
          <ListItem leading={<Triangle size={18} />}>Triangle</ListItem>
        </List>
      );
    case "ListItem":
      return (
        <List>
          <ListItem
            leading={<Square size={18} />}
            trailing={<Text kind="caption">4 sides</Text>}
          >
            Square
          </ListItem>
        </List>
      );
    case "Avatar":
      return (
        <Row gap={16}>
          <Avatar name="Alex Chen" size="small" />
          <Avatar name="Mira Rao" />
          <Avatar name="Jamie Kim" size="large" />
        </Row>
      );
    case "Accordion":
      return (
        <Accordion title="What is a polygon?">
          A closed shape with straight sides.
        </Accordion>
      );
    case "Divider":
      return (
        <Stack>
          <Row>
            Circle
            <Divider vertical />
            Oval
          </Row>
          <Divider />
          <Row>
            Triangle
            <Divider vertical />
            Square
          </Row>
        </Stack>
      );
    case "Resizable panels":
      return (
        <ResizablePanels
          label="Resize panels"
          first={
            <Stack gap={8}>
              <strong>Left panel</strong>
              <p>Drag the divider to resize.</p>
            </Stack>
          }
          second={
            <Stack gap={8}>
              <strong>Right panel</strong>
              <p>Use the arrow keys for smaller adjustments.</p>
            </Stack>
          }
        />
      );
    case "Table":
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
            {shapes.slice(0, 3).map((s) => (
              <tr key={s.name}>
                <td>{s.name}</td>
                <td>{s.edges}</td>
                <td>{s.corners}</td>
              </tr>
            ))}
          </tbody>
        </Table>
      );
    case "DataTable":
      return <ShapeTable />;
    case "Filters":
      return (
        <Row>
          <Filter
            label="Edge type"
            options={options}
            value={edge}
            onChange={setEdge}
          />
          <Text aria-live="polite">
            {shapes
              .filter((s) => matches(s, edge))
              .map((s) => s.name)
              .join(", ")}
          </Text>
        </Row>
      );
    case "Pagination":
      return (
        <Stack>
          <Text aria-live="polite">Example {page}</Text>
          <Pagination
            label="Examples"
            page={page}
            pages={3}
            onChange={setPage}
          />
        </Stack>
      );
  }
}
export function CollectionsGallery() {
  const [detail, setDetail] = useState<Example>(),
    [request, setRequest] = useState(0);
  return (
    <>
      {(Object.keys(docs) as Example[]).map((name) => (
        <section
          key={name}
          id={
            name === "Card" ? "cards" : name.toLowerCase().replaceAll(" ", "-")
          }
        >
          <div className="cap" style={{ marginBottom: 12 }}>
            <h2>
              <button
                className="inspect-title"
                type="button"
                style={{ minHeight: 36 }}
                onClick={() => {
                  setDetail(name);
                  setRequest(request + 1);
                }}
              >
                {name}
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
      ))}
      <Canvas
        title={(detail ?? "Collection") + " details"}
        open={!!detail}
        requestKey={request}
        onClose={() => setDetail(undefined)}
      >
        {detail && (
          <Stack gap={20}>
            {(
              [
                ["Purpose", "purpose"],
                ["Usage", "usage"],
                ["Props", "props"],
                ["Variants", "variants"],
              ] as const
            ).map(([heading, key]) => (
              <Stack key={key} gap={8}>
                <h3>{heading}</h3>
                <p>{docs[detail][key]}</p>
              </Stack>
            ))}
            <Stack gap={8}>
              <h3>Example</h3>
              <pre
                style={{
                  margin: 0,
                  padding: 16,
                  borderRadius: 17,
                  overflowX: "auto",
                  background: "var(--desk)",
                  font: "var(--code-sm)",
                }}
                className="lu-surface"
              >
                <code style={{ font: "inherit" }}>{docs[detail].code}</code>
              </pre>
            </Stack>
            <Divider />
            <h3>Live preview</h3>
            <Preview key={detail} name={detail} />
          </Stack>
        )}
      </Canvas>
    </>
  );
}
