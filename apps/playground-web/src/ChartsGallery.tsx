import { useState } from "react";
import {
  BarChart,
  TrendChart,
  Card,
  Stack,
  Text,
  Row,
  Tabs,
  Canvas,
  type BarChartProps,
} from "@luma/web";
import { CodeBlock } from "./CodeBlock";

const weekly = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(
  (label, i) => ({ label, value: [6, 13, 10, 18, 14, 8, 4][i] }),
);
const teams = ["Design", "Engineering", "Research"].map((label, i) => ({
  label,
  value: [35, 26, 12][i],
}));
const visits = Array.from({ length: 180 }, (_, i) =>
  Math.round(
    262 +
      4 * i +
      104 * Math.sin(i * 0.64) +
      69 * Math.sin(i * 0.24) +
      234 * Math.sin(i * 0.05) ** 2 +
      114 * Math.sin(i * 2.82),
  ),
);
const day = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
});
const ranges = ["7 days", "30 days", "90 days"] as const;
const sum = (values: number[]) => values.reduce((total, v) => total + v, 0);
export const chartTitles = [
  "Completed tasks",
  "Work by team",
  "Daily visits",
] as const;
type Title = (typeof chartTitles)[number];

function Traffic() {
  const [period, set] = useState<(typeof ranges)[number]>("7 days");
  const count = parseInt(period);
  const [selected, select] = useState(count - 1);
  const current = visits.slice(-count);
  const total = sum(current);
  const change = (total / sum(visits.slice(-count * 2, -count)) - 1) * 100;
  const today = new Date();
  const data = current.map((value, i) => ({
    value,
    label: day.format(
      new Date(
        today.getFullYear(),
        today.getMonth(),
        today.getDate() - count + i + 1,
      ),
    ),
  }));
  return (
    <Stack gap={20}>
      <Row className="between">
        <Stack gap={4}>
          <Text kind="body-sm">Visits in the last {period}</Text>
          <Row>
            <Text kind="metric-md">{total.toLocaleString("en-US")}</Text>
            <Text
              kind="label-sm"
              style={{ color: change < 0 ? "var(--danger)" : "var(--good)" }}
            >
              {change >= 0 ? "+" : ""}
              {change.toFixed(1)}% vs previous {period}
            </Text>
          </Row>
        </Stack>
        <Tabs
          label="Visits period"
          options={[...ranges]}
          value={period}
          onChange={(v) => {
            set(v);
            select(parseInt(v) - 1);
          }}
        />
      </Row>
      <TrendChart
        key={period}
        label="Daily visits"
        unit="visits"
        data={data}
        selected={selected}
        onSelect={select}
      />
    </Stack>
  );
}

function Example({ name }: { name: Title }) {
  const horizontal = name === "Work by team";
  const [selected, select] = useState(horizontal ? 0 : 3);
  if (name === "Daily visits") return <Traffic />;
  return (
    <BarChart
      label={name}
      data={horizontal ? teams : weekly}
      horizontal={horizontal}
      unit="tasks"
      selected={selected}
      onSelect={select}
    />
  );
}

const fields: Record<keyof BarChartProps, [string, string]> = {
  label: ["string", "Required"],
  data: ["readonly { label: string; value: number }[]", "Required"],
  unit: ["string", "Required"],
  selected: ["number", "Required · zero-based index"],
  onSelect: ["(index: number) => void", "Required"],
  horizontal: ["boolean", "false"],
};
function Guide({ name }: { name: Title }) {
  const line = name === "Daily visits",
    horizontal = name === "Work by team";
  const component = line ? "TrendChart" : "BarChart";
  const sample = line
    ? [
        { label: "Mar 1", value: 720 },
        { label: "Mar 2", value: 816 },
        { label: "Mar 3", value: 761 },
      ]
    : horizontal
      ? teams
      : weekly;
  const code = [
    'import { useState } from "react";',
    "import { " + component + ' } from "@luma/web";',
    "",
    "const data = " + JSON.stringify(sample, null, 2) + ";",
    "",
    "export function Example() {",
    "  const [selected, select] = useState(0);",
    "  return (",
    "    <" + component,
    '      label="' + name + '"',
    '      unit="' + (line ? "visits" : "tasks") + '"',
    "      data={data}",
    ...(horizontal ? ["      horizontal"] : []),
    "      selected={selected}",
    "      onSelect={select}",
    "    />",
    "  );",
    "}",
  ].join("\n");
  return (
    <Stack gap={24}>
      <Text kind="heading-lg">{component}</Text>
      <p>
        {line
          ? "Compare a trend over evenly spaced dates. Use a complete previous period for percentage changes."
          : horizontal
            ? "Show how each team contributes to a total. Supply nonnegative counts in a consistent unit."
            : "Compare nonnegative counts in order. The tallest bar represents the largest value."}
      </p>
      <h3>Live preview</h3>
      <Example name={name} />
      <Stack gap={8}>
        <h3>Usage</h3>
        <p>
          Hover to preview a value. Click or tap to keep it selected. Use the
          arrow keys to move, or Home and End to jump to the first and last
          values.
        </p>
        <CodeBlock code={code} />
      </Stack>
      <Stack>
        <h3>Props</h3>
        {Object.entries(fields).map(([key, [type, status]]) =>
          line && key === "horizontal" ? null : (
            <Stack key={key} gap={4}>
              <Text kind="label-md">{key}</Text>
              <Text kind="code-sm">{type}</Text>
              <small>{status}</small>
            </Stack>
          ),
        )}
      </Stack>
    </Stack>
  );
}

export function ChartsGallery() {
  const [active, open] = useState<Title | null>(null),
    [request, bump] = useState(0),
    [collapsed, collapse] = useState(false);
  function chart(name: Title) {
    return (
      <Card gap={20}>
        <h3>
          <button
            className="inspect-title"
            type="button"
            aria-expanded={active === name && !collapsed}
            onClick={(event) => {
              event.currentTarget.focus({ preventScroll: true });
              open(name);
              bump((n) => n + 1);
            }}
          >
            {name}
          </button>
        </h3>
        <Example name={name} />
      </Card>
    );
  }
  return (
    <section id="metrics">
      <div className="cap">
        <h2>Data visualization</h2>
      </div>
      <Stack>
        <div className="grid">
          {chart("Completed tasks")}
          {chart("Work by team")}
        </div>
        {chart("Daily visits")}
      </Stack>
      <Canvas
        title={active + " details"}
        requestKey={request}
        open={!!active}
        onCollapsedChange={collapse}
        onClose={() => open(null)}
      >
        {active && <Guide key={active} name={active} />}
      </Canvas>
    </section>
  );
}
