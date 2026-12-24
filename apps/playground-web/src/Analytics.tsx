import { useMemo, useState } from "react";
import {
  Button,
  Checkbox,
  Dialog,
  Field,
  Row,
  Select,
  Stack,
  TrendChart,
} from "@luma/web";
import {
  ArrowDownRight,
  ArrowUpRight,
  CalendarDays,
  ChartColumn,
  ChartLine,
  ChartNoAxesCombined,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Download,
  FileText,
  Globe,
  ListFilter,
  MapPin,
  Monitor,
  Search,
  X,
  Bookmark,
  Trash2,
} from "lucide-react";
import { useKeys, useWorkspace } from "./useWorkspace";
import {
  today,
  iso,
  num,
  pct,
  sites,
  titles,
  display,
  metrics,
  groups,
  labels,
  tabs,
  initial,
  choices,
  comparison,
  period,
  download,
  type Settings,
} from "./traffic";
import "./Analytics.css";
type Period = ReturnType<typeof period>;
function Report({
  index,
  dim,
  active,
  prior,
  tab,
  filter,
}: {
  index: number;
  dim: string;
  active: Period;
  prior: Period | null;
  tab: (s: string) => void;
  filter: (s: string) => void;
}) {
  const [expanded, expand] = useState(false),
    [sort, order] = useState("visitors"),
    [dir, reverse] = useState(-1);
  const [title, ...keys] = groups[index],
    Icon = [Search, FileText, MapPin, Monitor][index];
  const rows = useMemo(
    () =>
      active
        .report(dim)
        .sort(
          (a, b) =>
            dir *
            (sort === "name"
              ? a.name.localeCompare(b.name)
              : a.values[sort] - b.values[sort]),
        ),
    [active, dim, sort, dir],
  );
  const other = useMemo(
    () => new Map(prior?.report(dim).map((r) => [r.name, r.values.visitors])),
    [prior, dim],
  );
  const max = Math.max(...rows.map((r) => r.values.visitors));
  return (
    <section className="panel report">
      <div className="between">
        <h3>{title}</h3>
        <div className="tabs">
          {keys.map((k) => (
            <Button
              key={k}
              variant="quiet"
              aria-pressed={dim === k}
              onPress={() => tab(k)}
            >
              {tabs[k]}
            </Button>
          ))}
        </div>
      </div>
      <div className="rhead">
        {["name", "visitors", "bounce"].map((k, i) => (
          <Button
            key={k}
            variant="quiet"
            onPress={() => {
              reverse(k === sort ? -dir : i === 0 ? 1 : -1);
              order(k);
            }}
          >
            {sort === k && (dir > 0 ? "↑ " : "↓ ")}
            {[labels[dim], "Visitors", "Bounce"][i]}
          </Button>
        ))}
      </div>
      {!rows.length && <div className="empty">No matching visitors</div>}
      {rows.slice(0, expanded ? undefined : 7).map(({ name, values: v }) => (
        <Button
          variant="quiet"
          className="dataRow"
          key={name}
          title={
            name +
            " · " +
            pct((100 * v.visitors) / active.totals.visitors) +
            " of visitors" +
            (prior
              ? " · " + num(other.get(name) ?? 0) + " in comparison period"
              : "")
          }
          onPress={() => filter(name)}
        >
          <span>
            <i
              className="barfill"
              style={{ width: (100 * v.visitors) / max + "%" }}
            />
            <Icon size={16} />
            <span className="txt">{name}</span>
          </span>
          <b>{num(v.visitors)}</b>
          <span>{pct(v.bounce)}</span>
        </Button>
      ))}
      {rows.length > 7 && (
        <Button
          variant="quiet"
          className="allRows"
          onPress={() => expand(!expanded)}
        >
          {expanded
            ? "Show less"
            : "View all " + rows.length + " " + tabs[dim].toLowerCase()}
        </Button>
      )}
    </section>
  );
}
function delta(value: number, previous: number, i: number) {
  if (!previous) return value ? "New" : "—";
  const d = (value / previous - 1) * 100,
    Icon = d > 0 ? ArrowUpRight : ArrowDownRight;
  return (
    <span
      className="delta"
      style={{
        color:
          Math.abs(d) < 0.05
            ? "var(--mute)"
            : d > 0 !== (i === 4)
              ? "var(--success)"
              : "var(--danger)",
      }}
    >
      {Math.abs(d) >= 0.05 && <Icon size={15} />}
      {pct(Math.abs(d))}
    </span>
  );
}
const last = (n: number) => (n === 1 ? "Yesterday" : "Last " + n + " days");
const parse = (s: string) => Date.parse(s) / 86400000;
export function Analytics() {
  const [s, set, temporary] = useWorkspace("analytics", initial),
    { site, days, filters, start, metric, interval, saved } = s;
  const [modal, show] = useState(""),
    [dim, dimension] = useState("source"),
    [selected, select] = useState<string[]>([]),
    [query, search] = useState(""),
    [from, begin] = useState(""),
    [to, end] = useState(""),
    [cursor, seek] = useState(0);
  const base = comparison(s),
    active = useMemo(
      () => period(start, s),
      [start, site, days, filters, interval],
    ),
    prior = useMemo(
      () => (base === null ? null : period(base, s)),
      [base, site, days, filters, interval],
    );
  const key = metrics[metric],
    points = (p: Period) =>
      p.points.map((r) => ({
        label: r.label,
        value: +r.values[key].toFixed(2),
      }));
  function patch(changes: Partial<Settings>) {
    set({ ...s, ...changes });
    show("");
  }
  function apply(k: string, v: string[]) {
    const next = { ...filters };
    if (v.length) next[k] = v;
    else delete next[k];
    patch({ filters: next });
  }
  function filter(k: string) {
    dimension(k);
    select(filters[k] ?? []);
    search("");
    show("Filter visitors");
  }
  function range(start: number, days: number) {
    patch({
      start,
      days,
      interval: days === 1 ? "Hourly" : "Daily",
      compare: s.compare === "Custom period" ? "Previous period" : s.compare,
    });
  }
  useKeys((k) => {
    if (k === "x") patch({ compare: prior ? "Off" : "Previous period" });
    else if (k === "escape") patch({ filters: {} });
    else return;
    return true;
  });
  const options = choices(site, dim).filter((v) =>
      v.toLowerCase().includes(query.toLowerCase()),
    ),
    length = 1 + parse(to) - parse(from);
  return (
    <div id="stats">
      <div className="wrap">
        <div className="tools">
          <Button
            variant="quiet"
            className="site"
            onPress={() => show("Website")}
          >
            <span className="sitemark">
              <ChartNoAxesCombined size={23} />
            </span>
            <b>{sites[site]}</b>
            <ChevronDown size={17} />
          </Button>
          <Button
            variant="secondary"
            className="btn"
            onPress={() => filter("source")}
          >
            <ListFilter size={16} />
            Filter
          </Button>
          <Button
            variant="secondary"
            className="btn"
            onPress={() => {
              begin(iso(base ?? start - days));
              show("Compare with");
            }}
          >
            {prior ? s.compare : "Compare"}
            <ChevronDown size={15} />
          </Button>
          <div className="navdate">
            <Button
              variant="quiet"
              aria-label="Previous period"
              onPress={() => patch({ start: start - days })}
            >
              <ChevronLeft size={16} />
            </Button>
            <Button
              variant="quiet"
              className="btn"
              onPress={() => {
                begin(iso(start));
                end(iso(start + days - 1));
                show("Date range");
              }}
            >
              <CalendarDays size={16} />
              {start + days === today ? last(days) : active.name}
              <ChevronDown size={15} />
            </Button>
            <Button
              variant="quiet"
              aria-label="Next period"
              disabled={start + days >= today}
              onPress={() =>
                patch({ start: Math.min(start + days, today - days) })
              }
            >
              <ChevronRight size={16} />
            </Button>
          </div>
          <Button
            variant="secondary"
            className="btn"
            onPress={() => download(s, active, prior)}
          >
            <Download size={16} />
            Export
          </Button>
        </div>
        {temporary && <p>Changes are temporary in this browser.</p>}
        {Object.keys(filters).length > 0 && (
          <div className="chips">
            {Object.entries(filters).map(([k, v]) => (
              <div className="chip" key={k}>
                <Button variant="quiet" onPress={() => filter(k)}>
                  {labels[k]} is <b>{v.join(", ")}</b>
                </Button>
                <Button
                  variant="quiet"
                  aria-label={"Remove " + labels[k] + " filter"}
                  onPress={() => apply(k, [])}
                >
                  <X size={16} />
                </Button>
              </div>
            ))}
            <Button
              variant="quiet"
              onPress={() => {
                search("");
                show("Save segment");
              }}
            >
              <Bookmark size={16} />
              Save segment
            </Button>
            <Button variant="quiet" onPress={() => patch({ filters: {} })}>
              Clear all
            </Button>
          </div>
        )}
        <section className="panel">
          <div className="metrics">
            {titles.map((title, i) => {
              const k = metrics[i],
                value = active.totals[k];
              return (
                <Button
                  variant="quiet"
                  className="metric"
                  key={title}
                  aria-pressed={i === metric}
                  onPress={() => patch({ metric: i })}
                >
                  <span>{title}</span>
                  <span className="numbers">
                    <b>{display[i](value)}</b>
                    {prior && delta(value, prior.totals[k], i)}
                  </span>
                </Button>
              );
            })}
          </div>
          <div className="legend">
            <span>
              <i className="sample" />
              {active.name}
            </span>
            {prior && (
              <span>
                <i className="sample prev" />
                {prior.name}
              </span>
            )}
            <div className="graphMode">
              {[ChartLine, ChartColumn].map((Icon, i) => (
                <Button
                  variant="quiet"
                  key={i}
                  aria-label={i ? "Bar chart" : "Line chart"}
                  aria-pressed={s.type === (i ? "bars" : "line")}
                  onPress={() => patch({ type: i ? "bars" : "line" })}
                >
                  <Icon size={18} />
                </Button>
              ))}
            </div>
            <Select
              label="Chart interval"
              value={interval}
              options={
                days === 1
                  ? ["Hourly"]
                  : days < 14
                    ? ["Daily"]
                    : ["Daily", "Weekly"]
              }
              onChange={(interval) => patch({ interval })}
            />
          </div>
          <div className="graph">
            <TrendChart
              area
              dashedGrid
              tickSpacing={100}
              label={titles[metric]}
              data={points(active)}
              comparison={prior ? points(prior) : undefined}
              mode={s.type === "bars" ? "bars" : "line"}
              selected={cursor}
              onSelect={seek}
              unit={
                [
                  "visitors",
                  "visits",
                  "views",
                  "views per visit",
                  "%",
                  "seconds",
                ][metric]
              }
            />
          </div>
        </section>
        <div className="reports">
          {s.dims.map((dim, i) => (
            <Report
              key={dim}
              index={i}
              dim={dim}
              active={active}
              prior={prior}
              tab={(value) =>
                patch({ dims: s.dims.map((d, j) => (j === i ? value : d)) })
              }
              filter={(v) => apply(dim, [v])}
            />
          ))}
        </div>
      </div>
      {modal && (
        <Dialog title={modal} onClose={() => show("")}>
          <Stack>
            {modal === "Website" &&
              sites.map((name, i) => (
                <Button
                  key={name}
                  variant={i === site ? "secondary" : "quiet"}
                  onPress={() =>
                    patch({ site: i, filters: i === site ? filters : {} })
                  }
                >
                  {name}
                </Button>
              ))}
            {modal === "Date range" && (
              <>
                {[1, 7, 28, 30, 90, 180].map((n) => (
                  <Button
                    variant="quiet"
                    key={n}
                    onPress={() => range(today - n, n)}
                  >
                    {last(n)}
                  </Button>
                ))}
                <Field
                  type="date"
                  label="From"
                  value={from}
                  max={iso(today - 1)}
                  onChange={(e) => begin(e.target.value)}
                />
                <Field
                  type="date"
                  label="Through"
                  value={to}
                  max={iso(today - 1)}
                  onChange={(e) => end(e.target.value)}
                />
                <Button
                  disabled={
                    !(length >= 1 && length <= 180 && parse(to) < today)
                  }
                  onPress={() => range(parse(from), length)}
                >
                  Apply range
                </Button>
              </>
            )}
            {modal === "Compare with" && (
              <>
                {["Previous period", "Year over year", "Off"].map((compare) => (
                  <Button
                    key={compare}
                    variant="quiet"
                    onPress={() => patch({ compare })}
                  >
                    {compare}
                  </Button>
                ))}
                <Field
                  label={"Custom period · " + days + " days starting"}
                  type="date"
                  value={from}
                  max={iso(today - days)}
                  onChange={(e) => begin(e.target.value)}
                />
                <Button
                  disabled={!(parse(from) <= today - days)}
                  onPress={() =>
                    patch({ compare: "Custom period", custom: parse(from) })
                  }
                >
                  Compare
                </Button>
              </>
            )}
            {modal === "Save segment" && (
              <>
                <Field
                  label="Segment name"
                  value={query}
                  maxLength={48}
                  onChange={(e) => search(e.target.value)}
                />
                <Button
                  disabled={!query.trim()}
                  onPress={() =>
                    patch({
                      saved: [...saved, { site, name: query.trim(), filters }],
                    })
                  }
                >
                  Save segment
                </Button>
              </>
            )}
            {modal === "Filter visitors" && (
              <>
                <Select
                  label="Filter dimension"
                  options={Object.values(labels)}
                  value={labels[dim]}
                  onChange={(v) =>
                    filter(Object.keys(labels).find((k) => labels[k] === v)!)
                  }
                />
                <Field
                  label="Search values"
                  value={query}
                  onChange={(e) => search(e.target.value)}
                />
                {!options.length && "No matches"}
                {options.map((v) => (
                  <Checkbox
                    key={v}
                    label={v}
                    checked={selected.includes(v)}
                    onChange={(checked) =>
                      select(
                        checked
                          ? [...selected, v]
                          : selected.filter((x) => x !== v),
                      )
                    }
                  />
                ))}
                <Button onPress={() => apply(dim, selected)}>
                  Apply filter
                </Button>
                {saved.some((a) => a.site === site) && <b>Saved segments</b>}
                {saved.map(
                  (a, i) =>
                    a.site === site && (
                      <Row key={i}>
                        <Button
                          variant="secondary"
                          onPress={() => patch({ filters: a.filters })}
                        >
                          {a.name}
                        </Button>
                        <Button
                          variant="quiet"
                          aria-label={"Delete " + a.name}
                          onPress={() =>
                            set({ ...s, saved: saved.filter((x) => x !== a) })
                          }
                        >
                          <Trash2 size={16} />
                        </Button>
                      </Row>
                    ),
                )}
              </>
            )}
            <Button variant="quiet" onPress={() => show("")}>
              Cancel
            </Button>
          </Stack>
        </Dialog>
      )}
    </div>
  );
}
