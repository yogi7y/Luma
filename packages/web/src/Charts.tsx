import { useId, useEffect, useRef, useState, type KeyboardEvent } from "react";

export type ChartDatum = { label: string; value: number };
export type PlotProps = {
  label: string;
  data: readonly ChartDatum[];
  unit: string;
  selected: number;
  onSelect: (index: number) => void;
};
export type BarChartProps = PlotProps & { horizontal?: boolean };

const format = new Intl.NumberFormat("en-US").format;
function usePoint({
  data,
  selected,
  onSelect,
}: Pick<PlotProps, "selected" | "onSelect"> & { data: readonly unknown[] }) {
  const [hover, preview] = useState<number | null>(null);
  const pinned = Math.max(
    0,
    Math.min(data.length - 1, Math.trunc(selected) || 0),
  );
  const active = hover !== null && data[hover] ? hover : pinned;
  function select(index: number) {
    preview(null);
    onSelect(index);
  }
  function navigate(
    e: KeyboardEvent<HTMLButtonElement>,
    i: number,
    series = 1,
  ) {
    const count = data.length;
    const column = i - (i % series);
    const next: Record<string, number> = {
      Home: 0,
      End: count - 1,
      ArrowLeft: i - series,
      ArrowRight: i + series,
      ArrowUp: series === 1 ? i - 1 : column + ((i + 1) % series),
      ArrowDown: series === 1 ? i + 1 : column + ((i + series - 1) % series),
    };
    if (!Object.hasOwn(next, e.key)) return;
    e.preventDefault();
    const index = (next[e.key] + count) % count;
    select(index);
    e.currentTarget
      .closest('[role="group"]')
      ?.querySelectorAll<HTMLButtonElement>("button")
      [index]?.focus();
  }
  function mark(i: number, series = 1) {
    return {
      "aria-pressed": i === pinned,
      "data-active": i === active,
      tabIndex: i === pinned ? 0 : -1,
      onPointerEnter: () => preview(i),
      onPointerLeave: () => preview(null),
      onPointerCancel: () => preview(null),
      onFocus: () => preview(null),
      onClick: () => select(i),
      onKeyDown: (e: KeyboardEvent<HTMLButtonElement>) =>
        navigate(e, i, series),
    };
  }
  return { active, pinned, select, preview, mark };
}

export function BarChart(props: BarChartProps) {
  const { data, label, unit, horizontal } = props;
  const { active, mark } = usePoint(props);
  if (!data.length) return <span>No data</span>;
  if (data.some((d) => !Number.isFinite(d.value) || d.value < 0))
    return <span>Bar values must be nonnegative numbers</span>;
  const total = data.reduce((sum, d) => sum + d.value, 0);
  const scale =
    (horizontal ? total : Math.max(...data.map((d) => d.value))) || 1;
  return (
    <div
      className="lu-bars"
      data-horizontal={!!horizontal}
      role="group"
      aria-label={label}
    >
      <output>
        {format(data[active].value)} of {format(total)} {unit} ·{" "}
        {data[active].label}
      </output>
      <div className="lu-measures">
        {data.map(({ value, label }, i) => {
          const size = (value / scale) * 100 + "%";
          return (
            <button
              key={i}
              type="button"
              aria-label={label + " " + format(value) + " " + unit}
              {...mark(i)}
            >
              {horizontal ? (
                <>
                  <span>{label}</span>
                  <span>
                    {format(value)} {unit}
                  </span>
                  <span className="lu-track">
                    <i style={{ width: size }} />
                  </span>
                </>
              ) : (
                <>
                  <span>{format(value)}</span>
                  <i style={{ height: (value / scale) * 136 + "px" }} />
                  <span>{label}</span>
                </>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function smoothLine(points: { x: number; y: number }[]) {
  const slopes = points.slice(1).map((point, i) => point.y - points[i].y);
  const tangents = points.map((_, i) => {
    const left = slopes[i - 1],
      right = slopes[i];
    if (i === 0) return right;
    if (i === slopes.length) return left;
    return left * right > 0 ? (2 * left * right) / (left + right) : 0;
  });
  return points
    .map(({ x, y }, i) => {
      if (!i) return "M" + x + "," + y;
      const prev = points[i - 1],
        step = (x - prev.x) / 3;
      return (
        "C" +
        (prev.x + step) +
        "," +
        (prev.y + tangents[i - 1] / 3) +
        " " +
        (x - step) +
        "," +
        (y - tangents[i] / 3) +
        " " +
        x +
        "," +
        y
      );
    })
    .join(" ");
}

export function TrendChart(
  props: PlotProps & {
    comparison?: readonly ChartDatum[];
    mode?: "line" | "bars";
    area?: boolean | "minimum";
    tickSpacing?: number;
    maxTicks?: number;
    dashedGrid?: boolean;
  },
) {
  const { data, unit, label, area, tickSpacing, dashedGrid } = props;
  const id = useId();
  const axis = useRef<HTMLDivElement>(null);
  const [width, measure] = useState(960);
  useEffect(() => {
    if (!axis.current || !tickSpacing || typeof ResizeObserver === "undefined")
      return;
    const observer = new ResizeObserver(([entry]) =>
      measure(entry.contentRect.width),
    );
    observer.observe(axis.current);
    return () => observer.disconnect();
  }, [tickSpacing, data.length]);
  const { active, pinned, select, preview } = usePoint(props);
  if (!data.length || data.some((d) => !Number.isFinite(d.value)))
    return <span>No data</span>;
  const overlay = props.comparison;
  if (
    overlay &&
    (overlay.length !== data.length ||
      overlay.some((d) => !Number.isFinite(d.value)))
  )
    return <span>Provide one finite comparison per point.</span>;
  const bars = props.mode === "bars";
  const values = [...data, ...(overlay ?? [])].map((d) => d.value);
  const min = Math.min(...values, bars || area === true ? 0 : Infinity),
    max = Math.max(...values, bars || area === true ? 0 : -Infinity);
  const raw = (max - min || Math.abs(min) || 1) / 4;
  const base = 10 ** Math.floor(Math.log10(raw));
  const step =
    ((area ? [1, 1.25, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10] : [1, 2, 5, 10]).find(
      (n) => n * base >= raw,
    ) ?? 10) * base;
  const low = Math.floor(min / step) * step,
    high = Math.max(low + step, Math.ceil(max / step) * step);
  const last = data.length - 1;
  const axisY = (v: number) => 92 - (84 * (v - low)) / (high - low);
  const project = ({ value }: ChartDatum, i: number) => ({
    x: bars
      ? 2 + (96 * (i + 0.5)) / data.length
      : last
        ? 2 + (96 * i) / last
        : 50,
    y: axisY(value),
  });
  const points = data.map(project);
  const ticks = Math.min(
    data.length,
    Number.isFinite(props.maxTicks)
      ? Math.max(2, Math.floor(props.maxTicks!))
      : Infinity,
    tickSpacing && tickSpacing > 0
      ? Math.max(2, Math.floor(width / tickSpacing))
      : 2,
  );
  function series(coords: typeof points, prior = false) {
    const color = prior ? "var(--chart-comparison)" : swatch(0);
    if (!bars)
      return (
        <path
          d={smoothLine(coords)}
          fill="none"
          stroke={color}
          strokeDasharray={prior ? "4 5" : undefined}
          strokeWidth={prior ? 2 : 2.5}
        />
      );
    const width = (overlay ? 36 : 72) / data.length;
    return coords.map(({ x, y }, i) => (
      <rect
        key={i}
        x={x - (overlay ? (prior ? width : 0) : width / 2)}
        y={Math.min(y, axisY(0))}
        width={width}
        height={Math.abs(axisY(0) - y)}
        rx={Math.min(0.6, width / 3)}
        fill={color}
      />
    ));
  }
  const { x, y } = points[active];
  const describe = (i: number) =>
    data[i].label +
    " · " +
    format(data[i].value) +
    " " +
    unit +
    (overlay
      ? " · " + overlay[i].label + " · " + format(overlay[i].value) + " " + unit
      : "");
  function nearest(plot: HTMLElement, clientX: number) {
    const { left, width } = plot.getBoundingClientRect();
    return width
      ? Math.max(
          0,
          Math.min(
            last,
            Math.round(
              (((clientX - left) / width - 0.02) *
                (bars ? data.length : last)) /
                0.96 -
                (bars ? 0.5 : 0),
            ),
          ),
        )
      : pinned;
  }
  return (
    <div className="lu-trend" role="group" aria-label={label}>
      <div className="lu-trend-body">
        <div className="lu-ticks" aria-hidden>
          {[0, 1, 2, 3, 4].map((i) => (
            <span key={i}>{format(high - (i * (high - low)) / 4)}</span>
          ))}
        </div>
        <div
          className="lu-plot"
          role="slider"
          tabIndex={0}
          aria-label={label}
          aria-valuemin={0}
          aria-valuemax={last}
          aria-valuenow={pinned}
          aria-valuetext={describe(pinned)}
          onFocus={() => preview(null)}
          onKeyDown={(e) => {
            const next: Record<string, number> = {
              Home: 0,
              End: last,
              ArrowLeft: pinned - 1,
              ArrowDown: pinned - 1,
              ArrowRight: pinned + 1,
              ArrowUp: pinned + 1,
            };
            if (!Object.hasOwn(next, e.key)) return;
            e.preventDefault();
            select(Math.min(last, Math.max(0, next[e.key])));
          }}
          onPointerDown={(e) => {
            if (e.button !== 0) return;
            e.currentTarget.setPointerCapture?.(e.pointerId);
            select(nearest(e.currentTarget, e.clientX));
          }}
          onPointerUp={(e) => {
            if (e.button === 0) select(nearest(e.currentTarget, e.clientX));
          }}
          onPointerMove={(e) => preview(nearest(e.currentTarget, e.clientX))}
          onPointerLeave={() => preview(null)}
          onPointerCancel={() => preview(null)}
        >
          <svg viewBox="0 0 100 100" preserveAspectRatio="none">
            {[8, 29, 50, 71, 92].map((y) => (
              <line
                key={y}
                x1="0.5"
                x2="99.5"
                y1={y}
                y2={y}
                strokeDasharray={dashedGrid && y !== 92 ? "4 4" : undefined}
                stroke="var(--edge)"
              />
            ))}
            {area && !bars && last > 0 && (
              <>
                <defs>
                  <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
                    <stop stopColor="var(--chart-primary)" stopOpacity={0.18} />
                    <stop
                      offset="1"
                      stopColor="var(--chart-primary)"
                      stopOpacity={0.01}
                    />
                  </linearGradient>
                </defs>
                <path
                  d={
                    smoothLine(points) +
                    " L98 " +
                    (area === "minimum" ? 92 : axisY(0)) +
                    " H2 Z"
                  }
                  fill={"url(#" + id + ")"}
                />
              </>
            )}
            {overlay && series(overlay.map(project), true)}
            {series(points)}
            <line
              x1={x}
              x2={x}
              y1={2}
              y2={92}
              stroke="var(--chart-comparison)"
              strokeDasharray="3 5"
            />
          </svg>
          <i style={{ left: x + "%", top: y + "%" }} />
        </div>
        <div className="lu-dates" ref={axis}>
          {Array.from({ length: ticks }, (_, i) => (
            <span key={i}>
              {data[Math.round((i * last) / Math.max(1, ticks - 1))].label}
            </span>
          ))}
        </div>
      </div>
      <output>{describe(active)}</output>
    </div>
  );
}

const seriesColors = [
  "color-mix(in srgb, var(--chart-primary) 60%, var(--ink))",
  "color-mix(in srgb, var(--chart-primary) 76%, var(--paper))",
  "color-mix(in srgb, var(--chart-primary) 40%, var(--paper))",
  "var(--chart-comparison)",
  "var(--chart-primary)",
];
const swatch = (index: number) => seriesColors[index % seriesColors.length];

export type StackedBarChartProps = Omit<PlotProps, "data"> & {
  series: readonly string[];
  data: readonly { label: string; values: readonly number[] }[];
};

export function StackedBarChart(props: StackedBarChartProps) {
  const { data, label, unit, series } = props;
  const count = series.length;
  const values = data.flatMap((row) => row.values);
  const { active, mark } = usePoint({ ...props, data: values });
  if (!data.length || !count) return <span>No data</span>;
  if (
    data.some((row) => row.values.length !== count) ||
    values.some((v) => v < 0 || !Number.isFinite(v))
  )
    return <span>Provide one nonnegative value per series.</span>;
  const totals = data.map((row) => row.values.reduce((a, b) => a + b, 0));
  const max = Math.max(...totals);
  if (!max) return <span>No data</span>;
  const row = Math.floor(active / count);
  return (
    <div className="lu-stacks" role="group" aria-label={label}>
      <output>
        {data[row].label} · {series[active % count]} · {format(values[active])}{" "}
        of {format(totals[row])} {unit}
      </output>
      <div className="lu-stack-columns">
        {data.map(({ label, values }, i) => (
          <div className="lu-stack-column" key={i}>
            <span>{format(totals[i])}</span>
            <div
              className="lu-stack-parts"
              style={{ height: (totals[i] / max) * 172 }}
            >
              {values.map((v, j) => (
                <button
                  type="button"
                  key={j}
                  {...mark(i * count + j, count)}
                  aria-label={[label, series[j], format(v), unit].join(" ")}
                  style={{ flexGrow: v, backgroundColor: swatch(j) }}
                />
              ))}
            </div>
            <span>{label}</span>
          </div>
        ))}
      </div>
      <div className="lu-stack-key">
        {series.map((s, i) => (
          <span key={i}>
            <i style={{ background: swatch(i) }} />
            {s}
          </span>
        ))}
      </div>
    </div>
  );
}

function sector(start: number, end: number) {
  const span = end - start;
  const radius = 94;
  const inset = Math.min(0.055, span / 4);
  const xy = (a: number, r: number) =>
    [r * Math.cos(a), r * Math.sin(a)].join(",");
  return [
    "M",
    xy(start, 6),
    "L",
    xy(start, radius - 5),
    "Q",
    xy(start, radius),
    xy(start + inset, radius),
    "A",
    radius,
    radius,
    0,
    span - 2 * inset > Math.PI ? 1 : 0,
    1,
    xy(end - inset, radius),
    "Q",
    xy(end, radius),
    xy(end, radius - 5),
    "L",
    xy(end, 6),
    "Q 0 0",
    xy(start, 6),
    "Z",
  ].join(" ");
}

export function PieChart(props: PlotProps) {
  const { label, data, unit } = props;
  const { active, preview, select, mark } = usePoint(props);
  const legend = useRef<HTMLDivElement>(null);
  if (data.some((d) => !Number.isFinite(d.value) || d.value < 0))
    return <span>Slice values must be nonnegative numbers</span>;
  const total = data.reduce((sum, d) => sum + d.value, 0);
  if (!total) return <span>No data</span>;
  let angle = -Math.PI / 2;
  return (
    <div className="lu-pie" role="group" aria-label={label}>
      <svg
        viewBox="-105 -105 210 210"
        aria-hidden="true"
        onPointerLeave={() => preview(null)}
        onPointerCancel={() => preview(null)}
      >
        {data.map(({ value }, i) => {
          if (!value) return null;
          const start = angle;
          angle += (Math.PI * 2 * value) / total;
          const middle = (start + angle) / 2;
          const attrs = {
            fill: swatch(i),
            onPointerEnter: () => preview(i),
            onClick: () => {
              select(i);
              legend.current
                ?.querySelectorAll("button")
                [i]?.focus({ preventScroll: true });
            },
            "data-active": i === active,
          };
          if (value === total) return <circle key={i} r={94} {...attrs} />;
          return (
            <path
              key={i}
              d={sector(start, angle)}
              style={{
                transform:
                  "translate(" +
                  Math.cos(middle) * (i === active ? 7 : 2) +
                  "px," +
                  Math.sin(middle) * (i === active ? 7 : 2) +
                  "px)",
              }}
              {...attrs}
            />
          );
        })}
      </svg>
      <div className="lu-pie-list" ref={legend}>
        <output>
          {data[active].label} · {format(data[active].value)} of {format(total)}{" "}
          {unit}
        </output>
        {data.map(({ label, value }, i) => (
          <button key={i} type="button" {...mark(i)}>
            <i style={{ background: swatch(i) }} />
            <span>{label}</span>
            <span>{Math.round((value / total) * 1000) / 10}%</span>
          </button>
        ))}
      </div>
    </div>
  );
}
import { allocationSegments, type AllocationProps } from "@luma/core";
export function AllocationRing({
  label,
  data,
  onSelect,
  children,
}: AllocationProps & { children?: React.ReactNode }) {
  const segments = allocationSegments(data);
  return (
    <div className="lu-allocation" role="group" aria-label={label}>
      <svg viewBox="0 0 100 100">
        {segments.map((s) => {
          const activate = () => onSelect?.(s.index);
          return (
            <circle
              key={s.index}
              cx={50}
              cy={50}
              r={42}
              fill="none"
              stroke={s.color}
              strokeWidth={15}
              pathLength={100}
              strokeDasharray={s.share * 100 + " 100"}
              strokeDashoffset={-100 * s.start}
              transform="rotate(-90 50 50)"
              aria-label={s.label + " " + (100 * s.share).toFixed(2) + "%"}
              role={onSelect ? "button" : "img"}
              tabIndex={onSelect ? 0 : undefined}
              onClick={activate}
              onKeyDown={(e) => {
                if (onSelect && (e.key === "Enter" || e.key === " ")) {
                  e.preventDefault();
                  activate();
                }
              }}
            />
          );
        })}
      </svg>
      <div>{children}</div>
    </div>
  );
}
