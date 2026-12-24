import React, { useState } from "react";
import {
  ChartLine,
  ChartBar,
  ChartColumn,
  ChartColumnStacked,
  ChartPie,
} from "lucide-react-native";
import {
  TrendChart,
  BarChart,
  StackedBarChart,
  PieChart,
  Text,
  Stack,
  SegmentedControl,
  useColors,
} from "@luma/native";

export const charts = {
  "Line chart": ChartLine,
  "Bar chart": ChartColumn,
  "Horizontal bar chart": ChartBar,
  "Stacked bar chart": ChartColumnStacked,
  "Pie chart": ChartPie,
};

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

export function ChartExample({ name }: { name: string }) {
  const [period, set] = useState<(typeof ranges)[number]>("7 days");
  const [selected, select] = useState(
    name === "Line chart"
      ? 6
      : name === "Stacked bar chart"
        ? 9
        : name === "Bar chart"
          ? 3
          : 0,
  );
  const p = { selected, onSelect: select, unit: "tasks" };
  const c = useColors();
  switch (name) {
    case "Bar chart":
      return <BarChart {...p} label="Completed tasks" data={weekly} />;
    case "Horizontal bar chart":
      return <BarChart {...p} label="Work by team" data={teams} horizontal />;
    case "Stacked bar chart":
      return (
        <StackedBarChart
          {...p}
          label="Tasks by day and team"
          data={breakdown}
          series={series}
        />
      );
    case "Pie chart":
      return <PieChart {...p} label="Task share by team" data={teams} />;
  }
  const count = parseInt(period),
    current = visits.slice(-count),
    total = sum(current),
    change = (total / sum(visits.slice(-count * 2, -count)) - 1) * 100;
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
    <>
      <Stack gap={4}>
        <Text>Visits in the last {period}</Text>
        <Text kind="metric-md">{total.toLocaleString("en-US")}</Text>
        <Text kind="label-sm" style={{ color: change < 0 ? c.danger : c.good }}>
          {change >= 0 ? "+" : ""}
          {change.toFixed(1)}% vs previous {period}
        </Text>
      </Stack>
      <TrendChart {...p} label="Daily visits" data={data} unit="visits" />
      <SegmentedControl
        label="Visits period"
        options={ranges}
        value={period}
        onChange={(value) => {
          set(value);
          select(parseInt(value) - 1);
        }}
      />
    </>
  );
}
