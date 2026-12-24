import { Fragment, useRef, useState } from "react";
import { allocationColors } from "@luma/core";
import {
  Avatar,
  Button,
  Select,
  Dialog,
  Table,
  TextArea,
  Stack,
  Row,
  AllocationRing,
} from "@luma/web";
import {
  Layers,
  ChevronDown,
  ChevronRight,
  Search,
  NotebookPen,
  ArrowDown,
  ArrowUp,
} from "lucide-react";
import {
  assets,
  entities,
  dimensions,
  money,
  percent,
  initial,
  groups,
  totals,
  type Holding,
} from "../../playground-native/holdings";
import { useKeys, useWorkspace } from "./useWorkspace";
import "./Family.css";
const periods = ["Year to date", "Quarter to date", "Month to date"],
  all = "Mehta Family Office",
  colors = allocationColors("var(--brand)");
const sentiment = (n: number) => (n > 0 ? "pos" : n < 0 ? "neg" : "");
export function Family() {
  const [notes, set] = useWorkspace("family", initial),
    [page, go] = useState("Views"),
    [entity, choose] = useState(all),
    [dim, group] = useState(0),
    [period, change] = useState(0),
    [filter, search] = useState(""),
    [open, expand] = useState<string[] | null>(null),
    [sort, order] = useState(2),
    [dir, reverse] = useState(-1),
    [asset, inspect] = useState<Holding>(),
    [note, write] = useState("");
  const field = useRef<HTMLInputElement>(null),
    body = useRef<HTMLDivElement>(null),
    report = useRef<HTMLElement>(null);
  const selected = assets.filter(
      (a) => entity === all || a.groups[1] === entity,
    ),
    v = totals(selected, period),
    allocation = entity === all ? 1 : 0,
    parts = groups(selected, allocation, period),
    banks = groups(selected, 2, period);
  const items = selected.filter(
      (a) =>
        (page !== "Notes" || notes[a.id]) &&
        [a.name, ...a.groups, notes[a.id]]
          .join(" ")
          .toLowerCase()
          .includes(filter.trim().toLowerCase()),
    ),
    total = totals(items, period);
  function compare(
    a: { name: string; values: number[] },
    b: { name: string; values: number[] },
  ) {
    const i = sort === 5 ? 1 : sort - 1;
    return (
      dir *
      (sort === 0 ? a.name.localeCompare(b.name) : a.values[i] - b.values[i])
    );
  }
  const grouped = groups(items, dim, period),
    expanded = open ?? [grouped[0]?.name],
    complete = grouped.every((g) => expanded.includes(g.name));
  function reset() {
    expand(null);
    search("");
    if (body.current) body.current.scrollTop = 0;
  }
  function drill(i: number, name: string) {
    go("Views");
    group(i);
    search("");
    expand([name]);
    requestAnimationFrame(() =>
      report.current?.scrollIntoView?.({ block: "start" }),
    );
  }
  function cells([start, end, gain, rate]: number[]) {
    return (
      <>
        <td>{money(start)}</td>
        <td>{money(end)}</td>
        <td className={sentiment(gain)}>{money(gain)}</td>
        <td className={sentiment(rate)}>{percent(rate)}</td>
        <td>{percent((100 * end) / total[1])}</td>
      </>
    );
  }
  useKeys((k) => {
    if (k === "/" && field.current) {
      field.current.focus();
      return true;
    }
  });
  return (
    <div id="office">
      <header>
        <strong className="row">
          <Layers size={21} />
          Meridian
        </strong>
        {["Overview", "Views", "Notes"].map((p) => (
          <Button
            key={p}
            variant="quiet"
            className={p === page ? "on" : ""}
            aria-current={page === p ? "page" : undefined}
            onPress={() => {
              reset();
              go(p);
            }}
          >
            {p}
          </Button>
        ))}
        <span className="row">
          <Avatar name="Ananya Mehta" size="small" /> Ananya Mehta
        </span>
      </header>
      <div className="officeBody" ref={body}>
        <div className="tools">
          {[
            ["Portfolio", [all, ...entities], entity],
            ["Analysis view", dimensions, dimensions[dim]],
            ["Period", periods, periods[period]],
          ].map(([label, options, value], i) => (
            <label key={i}>
              {label}
              <Select
                label={label as string}
                options={options as string[]}
                value={value as string}
                onChange={(v) => {
                  reset();
                  if (i === 0) choose(v);
                  else if (i === 1) group(dimensions.indexOf(v));
                  else change(periods.indexOf(v));
                }}
              />
            </label>
          ))}
          <div>
            <span className="officeCaption">Valuation date</span>
            <div style={{ paddingBlock: 9 }}>23 Dec 2026</div>
          </div>
        </div>
        {page !== "Notes" && (
          <>
            <div className="metrics">
              {["Market value", "Gain / loss", "Total return", "Holdings"].map(
                (t, i) => (
                  <div key={t}>
                    <span className="officeCaption">{t}</span>
                    <strong
                      className={i === 1 || i === 2 ? sentiment(v[2]) : ""}
                    >
                      {
                        [
                          money(v[1]),
                          money(v[2]),
                          percent(v[3]),
                          selected.length,
                        ][i]
                      }
                    </strong>
                  </div>
                ),
              )}
            </div>
            <div className="plots">
              <section>
                <h3>Allocation by {dimensions[allocation].toLowerCase()}</h3>
                <div className="figure">
                  <AllocationRing
                    label="Portfolio allocation"
                    data={parts.map((g, i) => ({
                      label: g.name,
                      value: g.values[1],
                      color: colors[i],
                    }))}
                    onSelect={(i) => drill(allocation, parts[i].name)}
                  >
                    {selected.length}
                    <small>Holdings</small>
                  </AllocationRing>
                  <div className="legend">
                    {parts.map((g, i) => (
                      <Button
                        variant="quiet"
                        key={g.name}
                        onPress={() => drill(allocation, g.name)}
                      >
                        <i style={{ background: colors[i] }} />
                        {g.name}
                        <strong>{percent((g.values[1] * 100) / v[1])}</strong>
                      </Button>
                    ))}
                  </div>
                </div>
              </section>
              <section>
                <h3>Market value by custodian</h3>
                <div className="figure">
                  <div className="legend bars">
                    {banks.map((g, i) => (
                      <Button
                        key={g.name}
                        variant="quiet"
                        onPress={() => drill(2, g.name)}
                      >
                        <span>{g.name}</span>
                        <span className="bar">
                          <span
                            style={{
                              display: "block",
                              height: "100%",
                              width:
                                (100 * g.values[1]) / banks[0].values[1] + "%",
                              background: colors[i],
                            }}
                          />
                        </span>
                        <strong>₹{(g.values[1] / 1e7).toFixed(2)} Cr</strong>
                      </Button>
                    ))}
                  </div>
                </div>
              </section>
            </div>
          </>
        )}
        <section ref={report}>
          <div className="head">
            <h3>
              {page === "Notes"
                ? "Holdings with notes"
                : page === "Overview"
                  ? "Portfolio summary"
                  : "Performance by " + dimensions[dim].toLowerCase()}
            </h3>
            {page !== "Overview" && (
              <label className="field">
                <Search size={16} />
                <input
                  type="search"
                  aria-label="Search holdings"
                  placeholder="Search holdings"
                  ref={field}
                  value={filter}
                  onChange={(e) => search(e.target.value)}
                />
              </label>
            )}
            {page === "Views" && !filter && !!items.length && (
              <Button
                variant="quiet"
                onPress={() =>
                  expand(complete ? [] : grouped.map((g) => g.name))
                }
              >
                {complete ? "Collapse all" : "Expand all"}
              </Button>
            )}
          </div>
          {!items.length ? (
            <p className="none">
              {page === "Notes" && !filter
                ? "No investment notes yet"
                : "No matching holdings"}
            </p>
          ) : (
            <Table aria-label="Holdings">
              <thead>
                <tr>
                  {[
                    dimensions[dim],
                    "Beginning value",
                    "Market value",
                    "Gain / loss",
                    "Return",
                    "Weight",
                  ].map((label, i) => (
                    <th
                      key={label}
                      aria-sort={
                        sort === i
                          ? dir === 1
                            ? "ascending"
                            : "descending"
                          : "none"
                      }
                    >
                      <Button
                        variant="quiet"
                        onPress={() => {
                          reverse(sort === i ? -dir : i ? -1 : 1);
                          order(i);
                        }}
                      >
                        {label}
                        {sort === i &&
                          (dir > 0 ? (
                            <ArrowUp size={14} />
                          ) : (
                            <ArrowDown size={14} />
                          ))}
                      </Button>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr className="group">
                  <td>Total</td>
                  {cells(total)}
                </tr>
                {grouped.sort(compare).map((g) => {
                  const visible =
                    expanded.includes(g.name) || !!filter || page === "Notes";
                  return (
                    <Fragment key={g.name}>
                      <tr className="group">
                        <td>
                          {page === "Views" && !filter ? (
                            <Button
                              variant="quiet"
                              aria-expanded={visible}
                              onPress={() =>
                                expand(
                                  visible
                                    ? expanded.filter((n) => n !== g.name)
                                    : [...expanded, g.name],
                                )
                              }
                            >
                              {visible ? (
                                <ChevronDown size={15} />
                              ) : (
                                <ChevronRight size={15} />
                              )}
                              {g.name}
                            </Button>
                          ) : (
                            g.name
                          )}
                        </td>
                        {cells(g.values)}
                      </tr>
                      {visible &&
                        page !== "Overview" &&
                        g.children
                          .map((a) => ({ ...a, values: totals([a], period) }))
                          .sort(compare)
                          .map((a) => (
                            <tr className="child" key={a.id}>
                              <td>
                                <Button
                                  variant="quiet"
                                  onPress={() => {
                                    inspect(a);
                                    write(notes[a.id] ?? "");
                                  }}
                                >
                                  {a.name}
                                  {notes[a.id] && <NotebookPen size={15} />}
                                </Button>
                                {page === "Notes" && (
                                  <small>{notes[a.id]}</small>
                                )}
                              </td>
                              {cells(a.values)}
                            </tr>
                          ))}
                    </Fragment>
                  );
                })}
              </tbody>
            </Table>
          )}
        </section>
      </div>
      {asset && (
        <Dialog title={asset.name} onClose={() => inspect(undefined)}>
          <Stack>
            {[...dimensions, "Market value", periods[period]].map(
              (label, i) => (
                <Row key={label} style={{ justifyContent: "space-between" }}>
                  <small>{label}</small>
                  <strong>
                    {
                      [
                        ...asset.groups,
                        money(asset.v),
                        percent(asset.rates[period]),
                      ][i]
                    }
                  </strong>
                </Row>
              ),
            )}
            <TextArea
              label="Investment note"
              value={note}
              onChange={write}
              maxLength={900}
            />
            <Button
              onPress={() => {
                set({ ...notes, [asset.id]: note.trim() });
                inspect(undefined);
              }}
            >
              Save note
            </Button>
          </Stack>
        </Dialog>
      )}
    </div>
  );
}
