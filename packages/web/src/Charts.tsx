import { useState } from "react";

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
function usePoint({ data, selected, onSelect }: PlotProps) {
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
  return { active, pinned, select, preview };
}

export function BarChart(props: BarChartProps) {
  const { data, label, unit, horizontal } = props;
  const { active, pinned, select, preview } = usePoint(props);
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
      <div
        className="lu-measures"
        onPointerLeave={() => preview(null)}
        onPointerCancel={() => preview(null)}
      >
        {data.map(({ value, label }, i) => {
          const size = (value / scale) * 100 + "%";
          return (
            <button
              key={i}
              type="button"
              aria-label={label + " " + format(value) + " " + unit}
              aria-pressed={i === pinned}
              data-active={i === active}
              tabIndex={i === pinned ? 0 : -1}
              onPointerEnter={() => preview(i)}
              onFocus={() => preview(null)}
              onClick={() => select(i)}
              onKeyDown={(e) => {
                const next: Record<string, number> = {
                  Home: 0,
                  End: data.length - 1,
                  ArrowLeft: i - 1,
                  ArrowRight: i + 1,
                  ArrowUp: i - 1,
                  ArrowDown: i + 1,
                };
                if (!Object.hasOwn(next, e.key)) return;
                e.preventDefault();
                const index = (next[e.key] + data.length) % data.length;
                select(index);
                (
                  e.currentTarget.parentElement!.children[
                    index
                  ] as HTMLButtonElement
                ).focus();
              }}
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

export function TrendChart(props: PlotProps) {
  const { data, unit, label } = props;
  const { active, pinned, select, preview } = usePoint(props);
  if (!data.length || data.some((d) => !Number.isFinite(d.value)))
    return <span>No data</span>;
  const values = data.map((d) => d.value);
  const min = Math.min(...values),
    max = Math.max(...values);
  const raw = (max - min || Math.abs(min) || 1) / 4;
  const base = 10 ** Math.floor(Math.log10(raw));
  const step = ([1, 2, 5, 10].find((n) => n * base >= raw) ?? 10) * base;
  const low = Math.floor(min / step) * step,
    high = Math.max(low + step, Math.ceil(max / step) * step);
  const last = data.length - 1;
  const points = data.map(({ value }, i) => ({
    x: last ? 2 + (96 * i) / last : 50,
    y: 92 - (84 * (value - low)) / (high - low),
  }));
  const { x, y } = points[active];
  const describe = (i: number) =>
    data[i].label + " · " + format(data[i].value) + " " + unit;
  function nearest(plot: HTMLElement, clientX: number) {
    const { left, width } = plot.getBoundingClientRect();
    return width
      ? Math.max(
          0,
          Math.min(
            last,
            Math.round((((clientX - left) / width - 0.02) * last) / 0.96),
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
          aria-hidden
          onPointerMove={(e) => preview(nearest(e.currentTarget, e.clientX))}
          onPointerLeave={() => preview(null)}
          onPointerCancel={() => preview(null)}
          onClick={(e) => select(nearest(e.currentTarget, e.clientX))}
        >
          <svg viewBox="0 0 100 100" preserveAspectRatio="none">
            {[8, 29, 50, 71, 92].map((y) => (
              <line
                key={y}
                x1="0.5"
                x2="99.5"
                y1={y}
                y2={y}
                stroke="var(--edge)"
              />
            ))}
            <path
              d={smoothLine(points)}
              fill="none"
              stroke="var(--chart-primary)"
              strokeWidth="2.5"
            />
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
        <div className="lu-dates">
          <span>{data[0].label}</span>
          {last > 0 && <span>{data[last].label}</span>}
        </div>
      </div>
      <label>
        {label}
        <input
          type="range"
          aria-label={label}
          min={0}
          max={last}
          value={pinned}
          aria-valuetext={describe(pinned)}
          onChange={(e) => select(e.target.valueAsNumber)}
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
        />
        <output>{describe(active)}</output>
      </label>
    </div>
  );
}
