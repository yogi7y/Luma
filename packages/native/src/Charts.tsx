import {
  allocationAt,
  ringSize,
  ringRadius,
  ringStroke,
  ringGap,
} from "./allocation";
import { allocationSegments, type AllocationProps } from "@luma/core";
import React, { useState } from "react";
import { Pressable, View, type GestureResponderEvent } from "react-native";
import Svg, { Polyline, Line, Circle, Rect, Path } from "react-native-svg";
import { Stack, Text, Button, useColors, corners } from "./primitives";
import { mix } from "./theme";

export type ChartDatum = { label: string; value: number };
export type PlotProps = {
  label: string;
  unit: string;
  data: readonly ChartDatum[];
  selected: number;
  onSelect: (index: number) => void;
};
export type BarChartProps = PlotProps & { horizontal?: boolean };
export type StackedBarChartProps = Omit<PlotProps, "data"> & {
  series: readonly string[];
  data: readonly { label: string; values: readonly number[] }[];
};
type FrameProps = Omit<PlotProps, "data"> & {
  axis?: string[];
  square?: boolean;
  compact?: boolean;
  descriptions: string[];
  hitTest: (x: number, y: number) => number;
  children: (active: number) => React.ReactNode;
};
const clamp = (i: number, count: number) =>
  Math.min(count - 1, Math.max(0, Math.round(i) || 0));
const format = new Intl.NumberFormat("en-US").format;
function Frame({
  label,
  descriptions,
  axis,
  square,
  compact,
  selected,
  onSelect,
  hitTest,
  children,
}: FrameProps) {
  const [preview, show] = useState<number | null>(null);
  const [width, measure] = useState(0);
  const count = descriptions.length;
  if (!count) return <Text>No data</Text>;
  const active = clamp(preview ?? selected, count);
  function point({ nativeEvent: e }: GestureResponderEvent) {
    return clamp(
      hitTest(e.locationX / Math.max(width, 1), e.locationY / 200),
      count,
    );
  }
  function select(i: number) {
    show(null);
    onSelect(clamp(i, count));
  }
  return (
    <Stack gap={compact ? 4 : 12}>
      {!compact && <Text kind="label-lg">{label}</Text>}
      <View
        accessible
        focusable
        accessibilityLabel={label}
        accessibilityRole="adjustable"
        accessibilityValue={{
          min: 1,
          max: count,
          now: active + 1,
          text: descriptions[active],
        }}
        accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
        onAccessibilityAction={(e) =>
          select(active + (e.nativeEvent.actionName === "increment" ? 1 : -1))
        }
        onLayout={(e) => measure(e.nativeEvent.layout.width)}
        onStartShouldSetResponder={() => true}
        onResponderGrant={(e) => show(point(e))}
        onResponderMove={(e) => show(point(e))}
        onResponderRelease={(e) => select(point(e))}
        onResponderTerminate={() => show(null)}
        style={
          square
            ? { height: 200, width: 200, maxWidth: "100%", alignSelf: "center" }
            : { height: compact ? 126 : 200 }
        }
      >
        <View pointerEvents="none" style={{ flex: 1 }}>
          {children(active)}
        </View>
      </View>
      {axis && (
        <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
          {axis.map((tick, i) => (
            <Text
              key={i}
              kind="caption"
              numberOfLines={1}
              style={{
                flex: 1,
                textAlign:
                  axis.length === 2 ? (i ? "right" : "left") : "center",
              }}
            >
              {tick}
            </Text>
          ))}
        </View>
      )}
      <Text accessibilityLiveRegion="polite">{descriptions[active]}</Text>
      {!compact && (
        <Stack style={{ flexDirection: "row", flexWrap: "wrap" }}>
          <Button
            variant="secondary"
            disabled={active === 0}
            onPress={() => select(active - 1)}
          >
            Previous
          </Button>
          <Button
            variant="secondary"
            disabled={active === count - 1}
            onPress={() => select(active + 1)}
          >
            Next
          </Button>
        </Stack>
      )}
    </Stack>
  );
}
const valid = (data: readonly ChartDatum[]) =>
  data.every((d) => Number.isFinite(d.value));
const describe = (p: PlotProps) =>
  p.data.map((d) => d.label + " · " + format(d.value) + " " + p.unit);
export function TrendChart(p: PlotProps & { compact?: boolean }) {
  const c = useColors(),
    { data } = p;
  if (!valid(data)) return <Text>Provide finite values.</Text>;
  const max = Math.max(...data.map((d) => d.value)),
    min = Math.min(...data.map((d) => d.value));
  const points = data.map(({ value }, i) => ({
    x: data.length === 1 ? 160 : 10 + (300 * i) / (data.length - 1),
    y: max === min ? 100 : 184 - (168 * (value - min)) / (max - min),
  }));
  return (
    <Frame
      {...p}
      axis={
        data.length > 1
          ? [data[0].label, data[data.length - 1].label]
          : undefined
      }
      descriptions={describe(p)}
      hitTest={(x) => ((x * 320 - 10) / 300) * (data.length - 1)}
    >
      {(active) => (
        <Svg
          width="100%"
          height="100%"
          viewBox="0 0 320 200"
          preserveAspectRatio="none"
        >
          {[16, 58, 100, 142, 184].map((y) => (
            <Line
              key={y}
              x1={10}
              x2={310}
              y1={y}
              y2={y}
              stroke={c.edge}
              strokeLinecap="round"
            />
          ))}
          {p.compact && (
            <Path
              d={
                "M10 184 L" +
                points.map((pt) => pt.x + " " + pt.y).join(" L") +
                " L310 184 Z"
              }
              fill={colors(c)[0]}
              fillOpacity={0.12}
            />
          )}
          <Polyline
            points={points.map((pt) => pt.x + "," + pt.y).join(" ")}
            stroke={colors(c)[0]}
            strokeWidth={3}
            fill="none"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          <Line
            x1={points[active].x}
            x2={points[active].x}
            y1={8}
            y2={192}
            stroke={c.mute}
            strokeDasharray="3 5"
            strokeLinecap="round"
          />
          <Circle
            cx={points[active].x}
            cy={points[active].y}
            r={6}
            fill={colors(c)[0]}
            stroke={c.paper}
            strokeWidth={3}
          />
        </Svg>
      )}
    </Frame>
  );
}
export function BarChart(p: BarChartProps) {
  const c = useColors(),
    { data, horizontal } = p;
  if (!valid(data) || data.some((d) => d.value < 0))
    return <Text>Provide nonnegative values.</Text>;
  const max = Math.max(...data.map((d) => d.value));
  if (!(max > 0)) return <Text>No data</Text>;
  return (
    <Frame
      {...p}
      descriptions={describe(p)}
      hitTest={(x, y) => Math.floor((horizontal ? y : x) * data.length)}
    >
      {(active) => (
        <View style={{ flex: 1, flexDirection: horizontal ? "column" : "row" }}>
          {data.map(({ label, value }, i) => (
            <View
              key={i}
              style={{
                flex: 1,
                alignItems: horizontal ? "flex-start" : "center",
                justifyContent: horizontal ? "center" : "flex-end",
                gap: 4,
              }}
            >
              {horizontal && (
                <Text kind="caption">
                  {label} · {format(value)}
                </Text>
              )}
              <View
                style={{
                  ...corners(6),
                  width: horizontal
                    ? (((value / max) * 100 + "%") as `${number}%`)
                    : "72%",
                  height: horizontal ? 24 : (value / max) * 164,
                  backgroundColor: colors(c)[active === i ? 0 : 2],
                }}
              />
              {!horizontal && (
                <Text numberOfLines={1} kind="caption">
                  {label}
                </Text>
              )}
            </View>
          ))}
        </View>
      )}
    </Frame>
  );
}
function colors(c: ReturnType<typeof useColors>) {
  return [
    mix(c.brand, c.ink, 0.4),
    mix(c.brand, c.paper, 0.24),
    mix(c.brand, c.paper, 0.6),
    c.mute,
    c.brand,
  ];
}
export function StackedBarChart(p: StackedBarChartProps) {
  const c = useColors(),
    { data, series } = p;
  const count = series.length;
  if (
    !count ||
    data.some(
      (d) =>
        d.values.length !== count ||
        d.values.some((v) => v < 0 || !Number.isFinite(v)),
    )
  )
    return <Text>Provide one nonnegative value per series.</Text>;
  const totals = data.map((row) => row.values.reduce((a, b) => a + b, 0));
  const max = Math.max(...totals);
  if (!(max > 0)) return <Text>No data</Text>;
  const fills = colors(c);
  function hit(x: number, y: number) {
    const i = clamp(Math.floor(x * data.length), data.length);
    let value = (1 - y) * max;
    const part = data[i].values.findIndex((n) => (value -= n) <= 0);
    return i * count + (part < 0 ? count - 1 : part);
  }
  const step = 320 / data.length;
  return (
    <Stack>
      <Frame
        {...p}
        axis={data.map((d) => d.label)}
        hitTest={hit}
        descriptions={data.flatMap((row, i) =>
          row.values.map(
            (v, j) =>
              row.label +
              " · " +
              series[j] +
              " · " +
              format(v) +
              " of " +
              format(totals[i]) +
              " " +
              p.unit,
          ),
        )}
      >
        {(active) => (
          <Svg
            width="100%"
            height="100%"
            viewBox="0 0 320 200"
            preserveAspectRatio="none"
          >
            {data.flatMap((row, i) => {
              let y = 200;
              return row.values.map((v, j) => {
                const h = (v / max) * 200;
                y -= h;
                const id = i * count + j;
                return (
                  <Rect
                    key={id}
                    x={step * (i + 0.12)}
                    width={step * 0.76}
                    y={y + 1}
                    height={Math.max(0, h - 2)}
                    rx={4}
                    fill={fills[j % fills.length]}
                    stroke={active === id ? c.ink : "none"}
                    strokeWidth={2}
                  />
                );
              });
            })}
          </Svg>
        )}
      </Frame>
      <Stack style={{ flexDirection: "row", flexWrap: "wrap" }}>
        {series.map((s, i) => (
          <Stack
            key={s}
            gap={6}
            style={{ flexDirection: "row", alignItems: "center" }}
          >
            <View
              style={{
                ...corners(4),
                height: 12,
                width: 12,
                backgroundColor: fills[i % fills.length],
              }}
            />
            <Text kind="caption">{s}</Text>
          </Stack>
        ))}
      </Stack>
    </Stack>
  );
}
export function PieChart(p: PlotProps) {
  const c = useColors(),
    { data } = p,
    fills = colors(c);
  if (!valid(data) || data.some((d) => d.value < 0))
    return <Text>Provide nonnegative values.</Text>;
  const total = data.reduce((sum, d) => sum + d.value, 0);
  if (!total) return <Text>No data</Text>;
  const tau = Math.PI * 2;
  let angle = 0;
  const arcs = data.map(({ value }) => {
    const start = angle;
    angle += (value / total) * tau;
    return { start, end: angle };
  });
  const point = (a: number, r: number) =>
    [100 + r * Math.sin(a), 100 - r * Math.cos(a)].join(" ");
  const descriptions = data.map(
    (d) =>
      d.label +
      " · " +
      format(d.value) +
      " " +
      p.unit +
      " · " +
      Math.round((d.value / total) * 100) +
      "%",
  );
  return (
    <Stack>
      <Frame
        square
        {...p}
        descriptions={descriptions}
        hitTest={(x, y) => {
          const a = (Math.atan2(x - 0.5, 0.5 - y) + tau) % tau;
          return arcs.findIndex((arc) => a < arc.end);
        }}
      >
        {(active) => (
          <Svg width="100%" height="100%" viewBox="0 0 200 200">
            {arcs.map(({ start, end }, i) => {
              if (end === start) return null;
              const r = i === active ? 94 : 87;
              const color = fills[i % fills.length];
              if (end - start >= tau)
                return <Circle key={i} cx={100} cy={100} r={r} fill={color} />;
              return (
                <Path
                  key={i}
                  fill={color}
                  stroke={c.paper}
                  strokeWidth={4}
                  strokeLinejoin="round"
                  d={`M100 100 L${point(start, r)} A${r} ${r} 0 ${end - start > Math.PI ? 1 : 0} 1 ${point(end, r)} Z`}
                />
              );
            })}
          </Svg>
        )}
      </Frame>
      {descriptions.map((line, i) => (
        <Pressable
          key={i}
          accessibilityRole="button"
          accessibilityState={{ selected: i === p.selected }}
          onPress={() => p.onSelect(i)}
          style={{
            minHeight: 44,
            ...corners(12),
            paddingHorizontal: 12,
            flexDirection: "row",
            alignItems: "center",
            gap: 8,
            backgroundColor: i === p.selected ? c.soft : c.paper,
          }}
        >
          <View
            style={{
              ...corners(4),
              width: 12,
              height: 12,
              backgroundColor: fills[i % fills.length],
            }}
          />
          <Text kind="body-sm" style={{ flex: 1 }}>
            {line}
          </Text>
        </Pressable>
      ))}
    </Stack>
  );
}
export function ProgressRing({
  value,
  total,
  label,
  size = 24,
}: {
  value: number;
  total: number;
  label: string;
  size?: number;
}) {
  const c = useColors(),
    ratio = total > 0 ? Math.min(1, Math.max(value / total, 0)) : 0;
  const radius = 10,
    circumference = radius * 2 * Math.PI;
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      accessibilityValue={{ min: 0, max: 100, now: Math.round(ratio * 100) }}
    >
      <Svg width={size} height={size} viewBox="0 0 24 24">
        <Circle
          cx={12}
          cy={12}
          r={radius}
          stroke={c.edge}
          strokeWidth={3}
          fill="none"
        />
        {ratio > 0 && (
          <Circle
            cx={12}
            cy={12}
            r={radius}
            fill="none"
            stroke={c.brand}
            strokeWidth={3}
            strokeLinecap="round"
            strokeDasharray={[circumference * ratio, circumference]}
            transform="rotate(-90 12 12)"
          />
        )}
      </Svg>
    </View>
  );
}
export function AllocationRing({
  label,
  data,
  onSelect,
  children,
}: AllocationProps & { children?: React.ReactNode }) {
  const segments = allocationSegments(data),
    circumference = 2 * ringRadius * Math.PI;
  const [bounds, measure] = useState({ width: ringSize, height: ringSize });
  return (
    <View
      style={{
        alignSelf: "center",
        width: ringSize,
        maxWidth: "100%",
        aspectRatio: 1,
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <Pressable
        accessible={false}
        accessibilityLabel={label}
        style={{ position: "absolute", inset: 0 }}
        onLayout={(e) => measure(e.nativeEvent.layout)}
        onPress={({ nativeEvent: { locationX, locationY } }) => {
          const index = allocationAt(
            segments,
            locationX,
            locationY,
            bounds.width,
            bounds.height,
          );
          if (index !== undefined) onSelect?.(index);
        }}
      >
        <View pointerEvents="none" style={{ flex: 1 }}>
          <Svg width="100%" height="100%" viewBox="0 0 266 266">
            {segments.map((s) => (
              <Circle
                key={s.index}
                cx={133}
                cy={133}
                r={ringRadius}
                stroke={s.color}
                strokeWidth={ringStroke}
                fill="none"
                strokeDasharray={[
                  (s.share - ringGap(s.share)) * circumference,
                  circumference,
                ]}
                strokeDashoffset={
                  -(s.start + ringGap(s.share) / 2) * circumference
                }
                transform="rotate(-90 133 133)"
              />
            ))}
          </Svg>
        </View>
      </Pressable>
      <View
        pointerEvents="box-none"
        style={{ alignItems: "center", maxWidth: "78%" }}
      >
        {children}
      </View>
    </View>
  );
}
