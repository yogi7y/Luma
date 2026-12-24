import { accentScales, themes } from "@luma/core";
import "./TeamChart.css";
import { useState, type CSSProperties } from "react";
import {
  useTheme,
  BarChart,
  StackedBarChart,
  PieChart,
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
const series = teams.map(({ label }) => label);
const breakdown = weekly.map(({ label, value }, i) => {
  const design = [3, 6, 5, 9, 7, 3, 2][i],
    engineering = [2, 5, 3, 6, 5, 4, 1][i];
  return { label, values: [design, engineering, value - design - engineering] };
});
export const chartTitles = [
  "Line chart",
  "Bar chart",
  "Horizontal bar chart",
  "Stacked bar chart",
  "Pie chart",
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
  const [selected, select] = useState(
    name === "Bar chart" ? 3 : name === "Stacked bar chart" ? 9 : 0,
  );
  const { dark } = themes[useTheme()];
  const props = { selected, onSelect: select, unit: "tasks" };
  switch (name) {
    case "Line chart":
      return <Traffic />;
    case "Bar chart":
      return <BarChart {...props} label="Completed tasks" data={weekly} />;
    case "Horizontal bar chart":
      return (
        <BarChart {...props} label="Work by team" data={teams} horizontal />
      );
    case "Stacked bar chart":
      return (
        <div
          className="team-chart"
          style={
            {
              "--design": accentScales.Pine[dark ? 2 : 6],
              "--engineering": accentScales.Mauve[dark ? 3 : 6],
              "--research": accentScales.Clay[dark ? 1 : 4],
            } as CSSProperties
          }
        >
          <StackedBarChart
            {...props}
            label="Tasks by day and team"
            data={breakdown}
            series={series}
          />
        </div>
      );
    case "Pie chart":
      return <PieChart {...props} label="Task share by team" data={teams} />;
  }
}
const guides = {
  "Line chart": [
    "TrendChart",
    "Compare a trend over evenly spaced dates. Use a complete previous period for percentage changes.",
  ],
  "Bar chart": [
    "BarChart",
    "Compare nonnegative counts in order. The tallest bar represents the largest value.",
  ],
  "Horizontal bar chart": [
    "BarChart",
    "Show how each team contributes to a total. Supply nonnegative counts in a consistent unit.",
  ],
  "Stacked bar chart": [
    "StackedBarChart",
    "Compare daily totals and the teams behind them. Give each day one nonnegative count per team in the same order as the series labels.",
  ],
  "Pie chart": [
    "PieChart",
    "Compare shares of one whole. Use a few mutually exclusive categories with nonnegative values and a positive total.",
  ],
} as const;
const fields: Record<keyof BarChartProps, [string, string]> = {
  label: ["string", "Required"],
  data: ["readonly { label: string; value: number }[]", "Required"],
  unit: ["string", "Required"],
  selected: ["number", "Required · zero-based index"],
  onSelect: ["(index: number) => void", "Required"],
  horizontal: ["boolean", "false"],
};
function Guide({ name }: { name: Title }) {
  const line = name === "Line chart",
    horizontal = name === "Horizontal bar chart",
    stacked = name === "Stacked bar chart";
  const [component, description] = guides[name];
  const props: Record<string, [string, string]> = { ...fields };
  if (component !== "BarChart") delete props.horizontal;
  if (stacked) {
    props.series = ["readonly string[]", "Required · one label per segment"];
    props.data = [
      "readonly { label: string; values: readonly number[] }[]",
      "Required",
    ];
    props.selected = [
      "number",
      "Required · day index × series count + series index",
    ];
  }

  const sample = line
    ? [
        { label: "Mar 1", value: 720 },
        { label: "Mar 2", value: 816 },
        { label: "Mar 3", value: 761 },
      ]
    : stacked
      ? breakdown
      : horizontal || name === "Pie chart"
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
    ...(stacked ? ["      series={" + JSON.stringify(series) + "}"] : []),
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
      <p>{description}</p>
      <h3>Live preview</h3>
      <Example name={name} />
      <Stack gap={8}>
        <h3>Usage</h3>
        <p>
          Hover to preview a value. Click or tap to keep it selected. Use the
          arrow keys to move, or Home and End to jump to the first and last
          values.
          {stacked &&
            " Left and right move between days. Up and down move between teams."}
        </p>
        <CodeBlock code={code} />
      </Stack>
      <Stack className="inspector-props">
        <h3>Props</h3>
        {Object.entries(props).map(([key, [type, status]]) => (
          <Stack key={key} gap={4}>
            <Text kind="label-md">{key}</Text>
            <Text kind="code-sm">{type}</Text>
            <small>{status}</small>
          </Stack>
        ))}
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
      <section
        key={name}
        style={{
          display: "flex",
          flexDirection: "column",
          marginTop: 0,
          gap: 12,
          minWidth: 0,
          gridColumn: name === "Line chart" ? "1/-1" : undefined,
        }}
      >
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
        <Card style={{ flex: 1, padding: 24 }}>
          {name !== "Line chart" && (
            <Text kind="label-md">
              {
                {
                  "Bar chart": "Completed tasks",
                  "Horizontal bar chart": "Work by team",
                  "Stacked bar chart": "Tasks by day and team",
                  "Pie chart": "Task share by team",
                }[name]
              }
            </Text>
          )}
          <Stack style={{ flex: 1, justifyContent: "center", minWidth: 0 }}>
            <Example name={name} />
          </Stack>
        </Card>
      </section>
    );
  }
  return (
    <section id="metrics">
      <h2>Charts</h2>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,420px),1fr))",
          gap: "32px 20px",
        }}
      >
        {chartTitles.map(chart)}
      </div>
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
