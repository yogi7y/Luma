import { useState, useEffect, useRef, type CSSProperties } from "react";
import {
  Button,
  Checkbox,
  Dialog,
  Dropdown,
  Field,
  TextArea,
  Row,
  Stack,
  SegmentedControl,
} from "@luma/web";
import {
  Menu,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Plus,
  Settings2,
  Search,
  ChevronDown,
} from "lucide-react";
import { day, useWorkspace, useKeys } from "./useWorkspace";
import "./Calendar.css";
const seed: [number, number, number, string, string?][][] = [
  [
    [510, 585, 1, "Yoga", "Indiranagar"],
    [645, 765, 1, "Brunch with Mira", "The Courtyard"],
    [990, 1080, 2, "Weekly reset"],
  ],
  [
    [540, 570, 0, "Team standup"],
    [600, 690, 3, "Sprint planning", "Studio A"],
    [780, 900, 2, "Checkout flow"],
    [945, 1005, 0, "1:1 with Kavya"],
    [1080, 1140, 1, "Badminton"],
  ],
  [
    [495, 555, 1, "Morning run", "Cubbon Park"],
    [600, 720, 2, "Prototype review"],
    [810, 870, 0, "Hiring sync"],
    [930, 1020, 3, "Design critique", "Studio B"],
  ],
  [
    [540, 570, 0, "Team standup"],
    [630, 705, 3, "Product review", "Conference room 2"],
    [750, 810, 1, "Lunch with Dev", "Paper & Pie"],
    [870, 990, 2, "Design systems"],
    [1020, 1065, 0, "Roadmap sync"],
  ],
  [
    [525, 615, 2, "Research notes"],
    [660, 720, 0, "Customer call"],
    [810, 900, 3, "Motion workshop", "Studio A"],
    [960, 1020, 0, "Engineering sync"],
    [1095, 1170, 1, "Swimming"],
  ],
  [
    [540, 570, 0, "Team standup"],
    [615, 705, 2, "Handoff notes"],
    [780, 840, 0, "Sprint retro"],
    [900, 990, 3, "Show & tell", "Town hall"],
    [1035, 1110, 1, "Coffee with Neha"],
  ],
  [
    [540, 660, 1, "Pottery class", "Clay Station"],
    [815, 885, 1, "Farmers’ market"],
    [1020, 1110, 1, "Tennis"],
  ],
];
const names = ["Work", "Personal", "Focus time", "Design team", "Birthdays"],
  colors = ["brand", "good", "warn", "info", "danger"];
const parse = (s: string) => new Date(s + "T12:00"),
  add = (s: string, n: number) => day(n, parse(s)),
  week = (s: string, monday: boolean) =>
    add(s, -((parse(s).getDay() + (monday ? 6 : 0)) % 7)),
  month = (s: string, n = 0) =>
    day(0, new Date(parse(s).getFullYear(), parse(s).getMonth() + n, 1, 12));
const format = (
  s: string,
  options: Intl.DateTimeFormatOptions = { month: "long", year: "numeric" },
) => parse(s).toLocaleDateString("en-US", options);
const series = (n: number) => Array.from({ length: n }, (_, i) => i);
const nowIndia = () =>
  new Date(new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" }));
const pad = (n: number) => String(n).padStart(2, "0"),
  clock = (n: number) => pad(Math.floor(n / 60) % 24) + ":" + pad(n % 60),
  minutes = (s: string) => Number(s.slice(0, 2)) * 60 + Number(s.slice(3));
type Appointment = {
  id: string;
  date: string;
  start: number;
  end: number;
  c: number;
  title: string;
  loc: string;
  all: boolean;
  notes: string;
  guests: string;
};
function initial() {
  return {
    mode: "Week",
    monday: true,
    clock24: false,
    hidden: [] as number[],
    edits: {} as Record<string, Appointment | null>,
  };
}
function arrange(events: Appointment[]) {
  const groups: { item: Appointment; column: number }[][] = [];
  let last = -1,
    lanes: number[] = [];
  for (const item of events) {
    if (item.start >= last) {
      groups.push([]);
      lanes = [];
    }
    let column = lanes.findIndex((end) => end <= item.start);
    if (column < 0) column = lanes.length;
    lanes[column] = item.end;
    last = Math.max(last, item.end);
    groups.at(-1)!.push({ item, column });
  }
  return groups.flatMap((group) => {
    const width = 100 / (1 + Math.max(...group.map((v) => v.column)));
    return group.map((v) => ({ ...v, width }));
  });
}
export function Calendar() {
  const [now, tick] = useState(nowIndia),
    today = day(0, now),
    [selected, select] = useState(today),
    [mini, move] = useState(month(today)),
    [model, set] = useWorkspace("calendar", initial),
    { mode, clock24, monday, hidden, edits } = model;
  const [rail, toggle] = useState(() => innerWidth > 900),
    [fold, hide] = useState(false),
    [panel, show] = useState(""),
    [query, search] = useState(""),
    [draft, edit] = useState<Appointment>(),
    [before, undo] = useState<typeof edits>(),
    [ghost, drag] = useState<{ date: string; start: number; end: number }>();
  const timeline = useRef<HTMLDivElement>(null),
    anchor = useRef(0);
  useEffect(() => {
    const timer = setInterval(() => tick(nowIndia()), 60000);
    return () => clearInterval(timer);
  }, []);
  useEffect(() => {
    if (timeline.current)
      timeline.current.scrollTop =
        (7.75 *
          timeline.current.querySelector(".canvas")!.getBoundingClientRect()
            .height) /
        24;
  }, [mode]);
  function events(date: string, all = false) {
    const weekday = parse(date).getDay(),
      origin = week(today, true),
      delta = Math.floor(
        Math.round((+parse(date) - +parse(origin)) / 86400000) / 7,
      );
    const rows = seed[weekday].slice();
    if (delta)
      rows.splice(1 + (Math.abs(delta + weekday) % (rows.length - 1)), 1);
    if (weekday === 2 && !delta) rows.push([0, 0, 4, "Ananya’s birthday"]);
    if (weekday === 4 && delta % 2 === 0)
      rows.push([0, 0, 3, "Release freeze"]);
    if (date.endsWith("-12-25"))
      rows.splice(
        0,
        rows.length,
        [0, 0, 1, "Christmas"],
        [660, 780, 1, "Family brunch"],
        [990, 1080, 1, "Walk by the lake"],
      );
    const base = rows.map(([start, end, c, title, loc = ""], i) => ({
      id: date + "_" + i,
      date,
      start,
      end,
      c,
      title,
      loc,
      all: !end,
      notes: "",
      guests: "",
    }));
    return [
      ...base.filter((e) => !(e.id in edits)),
      ...Object.values(edits).filter(
        (e): e is Appointment => !!e && e.date === date,
      ),
    ]
      .filter((e) => all || !hidden.includes(e.c))
      .sort((a, b) => a.start - b.start);
  }
  function go(s: string, next = mode) {
    select(s);
    move(month(s));
    set({ ...model, mode: next });
  }
  function travel(n: number) {
    go(
      mode === "Month"
        ? month(selected, n)
        : add(selected, n * (mode === "Day" ? 1 : 7)),
    );
  }
  function create(date = selected, start = 540, end = 600, all = false) {
    edit({
      date,
      start,
      end,
      all,
      title: "",
      loc: "",
      notes: "",
      guests: "",
      id: "",
      c: 0,
    });
  }
  function save(t: Appointment, remove = false) {
    const id = t.id || "event-" + Date.now();
    undo(edits);
    set({
      ...model,
      edits: { ...edits, [id]: remove ? null : { ...t, id } },
      hidden: hidden.filter((i) => i !== t.c),
    });
    select(t.date);
    move(month(t.date));
    edit(undefined);
    show("");
  }
  function find() {
    search("");
    show("Search events");
  }
  useKeys((key) => {
    if (["d", "w", "m"].includes(key))
      go(selected, key === "d" ? "Day" : key === "w" ? "Week" : "Month");
    else if (key === "j" || key === "k") travel(key === "j" ? 1 : -1);
    else if (key === "t") go(today);
    else if (key === "c") create();
    else if (key === "/") find();
    else return false;
    return true;
  });
  const dates =
    mode === "Day"
      ? [selected]
      : series(mode === "Week" ? 7 : 42).map((i) =>
          add(week(mode === "Month" ? month(selected) : selected, monday), i),
        );
  const small = series(42).map((i) => add(week(mini, monday), i));
  const time = (n: number) =>
    clock24
      ? clock(n)
      : String(Math.floor(n / 60) % 12 || 12) +
        (n % 60 ? ":" + pad(n % 60) : "") +
        (n >= 720 ? " PM" : " AM");
  const shade = (e: Appointment) =>
    ({ "--c": "var(--" + colors[e.c] + ")" }) as CSSProperties;
  const style = (date: string) =>
    date === today
      ? "current"
      : date === selected
        ? "pick"
        : date.slice(0, 7) !== mini.slice(0, 7)
          ? "dim"
          : "";
  const strip = (e: Appointment) => (
    <Button
      className="strip"
      key={e.id}
      style={shade(e)}
      onPress={() => edit(e)}
    >
      {!e.all && time(e.start) + " "}
      {e.title}
    </Button>
  );
  const at = (y: number, el: HTMLElement) =>
    Math.min(
      1425,
      Math.max(
        0,
        Math.floor(
          ((y - el.getBoundingClientRect().top) /
            el.getBoundingClientRect().height) *
            96,
        ) * 15,
      ),
    );
  const invalid =
    draft &&
    !draft.all &&
    (!(draft.end > draft.start) || !Number.isFinite(draft.start));
  const results =
    panel === "Search events"
      ? Array.from(
          new Set([
            ...series(61).map((i) => add(selected, i - 30)),
            ...Object.values(edits).flatMap((e) => (e ? [e.date] : [])),
          ]),
        )
          .sort()
          .flatMap((date) => events(date, true))
          .filter((e) =>
            [e.title, e.loc, e.notes, e.guests]
              .join(" ")
              .toLowerCase()
              .includes(query.toLowerCase()),
          )
      : [];
  return (
    <>
      <div id="cal">
        <div className="bar">
          <div className="flexcal logo">
            <Button
              className="circle"
              aria-label="Toggle sidebar"
              onPress={() => toggle(!rail)}
            >
              <Menu size={21} />
            </Button>
            <CalendarDays size={27} />
            <h1 tabIndex={-1}>Calendar</h1>
          </div>
          <Button className="btn" variant="secondary" onPress={() => go(today)}>
            Today
          </Button>
          <div className="arrows">
            <Button
              className="circle"
              aria-label="Previous"
              onPress={() => travel(-1)}
            >
              <ChevronLeft size={18} />
            </Button>
            <Button
              className="circle"
              aria-label="Next"
              onPress={() => travel(1)}
            >
              <ChevronRight size={18} />
            </Button>
          </div>
          <div className="heading" style={{ flexGrow: 1 }} aria-live="polite">
            {mode === "Week" && dates[0].slice(0, 7) !== dates[6].slice(0, 7)
              ? format(dates[0], {
                  month: "short",
                  year:
                    dates[0].slice(0, 4) !== dates[6].slice(0, 4)
                      ? "numeric"
                      : undefined,
                }) +
                " – " +
                format(dates[6], { month: "short", year: "numeric" })
              : format(selected)}
          </div>
          <Button className="circle" aria-label="Search events" onPress={find}>
            <Search size={21} />
          </Button>
          <Button
            className="circle"
            aria-label="Calendar settings"
            onPress={() => show("Calendar settings")}
          >
            <Settings2 size={21} />
          </Button>
          <SegmentedControl
            label="View"
            options={["Day", "Week", "Month"]}
            value={mode}
            onChange={(v) => go(selected, v)}
          />
          {!rail && (
            <Button
              className="btn"
              aria-label="Create event"
              onPress={() => create()}
            >
              <Plus size={16} />
            </Button>
          )}
        </div>
        <div className="main">
          {rail && (
            <aside>
              <Button className="btn create" onPress={() => create()}>
                <Plus size={20} />
                Create
              </Button>
              <div className="flexcal railTitle">
                {format(mini)}
                <Button
                  className="circle"
                  aria-label="Previous month"
                  onPress={() => move(month(mini, -1))}
                >
                  <ChevronLeft size={16} />
                </Button>
                <Button
                  className="circle"
                  aria-label="Next month"
                  onPress={() => move(month(mini, 1))}
                >
                  <ChevronRight size={16} />
                </Button>
              </div>
              <div className="miniGrid">
                {small.slice(0, 7).map((d) => (
                  <span key={d}>{format(d, { weekday: "narrow" })}</span>
                ))}
                {small.map((d) => (
                  <Button
                    key={d}
                    className={"mday " + style(d)}
                    aria-label={parse(d).toDateString()}
                    onPress={() => go(d)}
                  >
                    {parse(d).getDate()}
                  </Button>
                ))}
              </div>
              <div className="calgroup">
                <Button
                  className="flexcal railTitle"
                  aria-expanded={!fold}
                  onPress={() => hide(!fold)}
                >
                  My calendars
                  <ChevronDown size={17} />
                </Button>
                {!fold &&
                  names.map((name, i) => (
                    <div
                      key={name}
                      style={
                        { "--c": "var(--" + colors[i] + ")" } as CSSProperties
                      }
                    >
                      <Checkbox
                        label={name}
                        checked={!hidden.includes(i)}
                        onChange={(v) =>
                          set({
                            ...model,
                            hidden: v
                              ? hidden.filter((x) => x !== i)
                              : [...hidden, i],
                          })
                        }
                      />
                    </div>
                  ))}
              </div>
              <div className="calgroup">
                <strong>
                  {selected === today
                    ? "Today’s agenda"
                    : format(selected, { month: "short", day: "numeric" }) +
                      " agenda"}
                </strong>
                {events(selected).map(strip)}
              </div>
            </aside>
          )}
          <div
            className={"stage" + (mode === "Day" ? " single" : "")}
            style={
              {
                "--n": dates.length,
                "--hour": "max(51px, calc((100dvh - 186px) / 11.6))",
              } as CSSProperties
            }
          >
            {mode === "Month" ? (
              <div className="month">
                {dates.slice(0, 7).map((d) => (
                  <span className="dow" key={d}>
                    {format(d, { weekday: "short" })}
                  </span>
                ))}
                {dates.map((d) => (
                  <div
                    className="cell"
                    key={d}
                    onClick={(e) => {
                      if (e.target === e.currentTarget) create(d);
                    }}
                  >
                    <Button
                      className={"mdnum " + style(d)}
                      onPress={() => go(d, "Day")}
                    >
                      {parse(d).getDate()}
                    </Button>
                    {events(d).map(strip)}
                  </div>
                ))}
              </div>
            ) : (
              <>
                <div className="days">
                  <span />
                  {dates.map((d) => (
                    <Button
                      className="dhead"
                      key={d}
                      onPress={() => go(d, "Day")}
                    >
                      {format(d, { weekday: "short" }).toUpperCase()}
                      <b className={style(d)}>{parse(d).getDate()}</b>
                    </Button>
                  ))}
                </div>
                <div className="alldays">
                  <span className="zone">GMT+5:30</span>
                  {dates.map((d) => (
                    <div
                      key={d}
                      data-all={d}
                      onClick={(e) => {
                        if (e.target === e.currentTarget)
                          create(d, 540, 600, true);
                      }}
                    >
                      {events(d)
                        .filter((e) => e.all)
                        .map(strip)}
                    </div>
                  ))}
                </div>
                <div className="timeline" ref={timeline}>
                  <div className="canvas">
                    <div className="times">
                      {series(23).map((i) => (
                        <span
                          key={i}
                          style={{ top: ((i + 1) * 100) / 24 + "%" }}
                        >
                          {time(60 * (i + 1))}
                        </span>
                      ))}
                    </div>
                    {dates.map((d) => (
                      <div
                        key={d}
                        className={"lane" + (d === today ? " now" : "")}
                        onPointerDown={(e) => {
                          if (e.currentTarget !== e.target || e.button) return;
                          e.currentTarget.setPointerCapture(e.pointerId);
                          const start = at(e.clientY, e.currentTarget);
                          anchor.current = start;
                          drag({
                            date: d,
                            start,
                            end: Math.min(1439, start + 60),
                          });
                        }}
                        onPointerMove={(e) => {
                          if (
                            !ghost ||
                            !e.currentTarget.hasPointerCapture?.(e.pointerId)
                          )
                            return;
                          const b = at(e.clientY, e.currentTarget),
                            a = anchor.current;
                          drag({
                            date: d,
                            start: Math.min(b, a),
                            end: Math.min(
                              1439,
                              a === b ? a + 60 : Math.max(a, b) + 15,
                            ),
                          });
                        }}
                        onPointerCancel={() => drag(undefined)}
                        onPointerUp={() => {
                          if (ghost) {
                            create(d, ghost.start, ghost.end);
                            drag(undefined);
                          }
                        }}
                      >
                        {arrange(events(d).filter((e) => !e.all)).map(
                          ({ item: e, column, width }) => (
                            <Button
                              className={
                                "block" +
                                (e.end - e.start <= 30 ? " short" : "")
                              }
                              key={e.id}
                              aria-label={
                                e.title +
                                ", " +
                                time(e.start) +
                                " – " +
                                time(e.end)
                              }
                              title={
                                e.title +
                                ", " +
                                time(e.start) +
                                " – " +
                                time(e.end)
                              }
                              style={{
                                ...shade(e),
                                left: column * width + "%",
                                width: "calc(" + width + "% - 3px)",
                                top: e.start / 14.4 + "%",
                                height:
                                  "calc(" +
                                  (e.end - e.start) / 14.4 +
                                  "% - 3px)",
                              }}
                              onPress={() => edit(e)}
                            >
                              <b>{e.title}</b>
                              {e.end - e.start > 30 && (
                                <small>
                                  {time(e.start)} – {time(e.end)}
                                </small>
                              )}
                              {e.end - e.start >= 75 && <small>{e.loc}</small>}
                            </Button>
                          ),
                        )}
                        {d === today && (
                          <div
                            className="nowline"
                            style={{
                              top:
                                (now.getHours() * 60 + now.getMinutes()) /
                                  14.4 +
                                "%",
                            }}
                          />
                        )}
                        {ghost?.date === d && (
                          <div
                            className="ghost"
                            style={{
                              top: ghost.start / 14.4 + "%",
                              height: (ghost.end - ghost.start) / 14.4 + "%",
                            }}
                          >
                            {time(ghost.start)}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
      {before && (
        <div className="task-undo">
          <Button
            variant="quiet"
            onPress={() => {
              set({ ...model, edits: before });
              undo(undefined);
            }}
          >
            Undo
          </Button>
          <Button variant="quiet" onPress={() => undo(undefined)}>
            Dismiss
          </Button>
        </div>
      )}
      {panel && !draft && (
        <Dialog title={panel} onClose={() => show("")}>
          <Stack>
            {panel === "Calendar settings" ? (
              <>
                <Checkbox
                  label="Start week on Monday"
                  checked={monday}
                  onChange={(v) => set({ ...model, monday: v })}
                />
                <Checkbox
                  label="24-hour clock"
                  checked={clock24}
                  onChange={(v) => set({ ...model, clock24: v })}
                />
              </>
            ) : (
              <>
                <Field
                  label="Search events"
                  value={query}
                  onChange={(e) => search(e.target.value)}
                />
                {!results.length && <p>No events found</p>}
                {results.map((e) => (
                  <Button
                    key={e.id}
                    variant="quiet"
                    onPress={() => {
                      go(e.date);
                      edit(e);
                    }}
                  >
                    {e.date} · {e.title}
                  </Button>
                ))}
              </>
            )}
          </Stack>
        </Dialog>
      )}
      {draft && (
        <Dialog
          title={draft.id ? "Edit event" : "New event"}
          onClose={() => edit(undefined)}
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (draft.title.trim() && !invalid) save(draft);
            }}
          >
            <Stack>
              <Field
                label="Event title"
                required
                value={draft.title}
                onChange={(e) => edit({ ...draft, title: e.target.value })}
              />
              <Field
                type="date"
                label="Date"
                required
                value={draft.date}
                onChange={(e) => edit({ ...draft, date: e.target.value })}
              />
              <Checkbox
                label="All day"
                checked={draft.all}
                onChange={(all) =>
                  edit({
                    ...draft,
                    all,
                    start: draft.all ? 540 : draft.start,
                    end: draft.all ? 600 : draft.end,
                  })
                }
              />
              {!draft.all && (
                <Row>
                  {(["start", "end"] as const).map((k) => (
                    <Field
                      key={k}
                      type="time"
                      required
                      label={k === "start" ? "Start" : "End"}
                      value={Number.isFinite(draft[k]) ? clock(draft[k]) : ""}
                      onChange={(e) =>
                        edit({ ...draft, [k]: minutes(e.target.value) })
                      }
                    />
                  ))}
                </Row>
              )}
              {invalid ? (
                <p role="alert">Choose a later end time.</p>
              ) : (
                draft.date &&
                !draft.all &&
                events(draft.date).some(
                  (e) =>
                    e.id !== draft.id &&
                    !e.all &&
                    e.start < draft.end &&
                    e.end > draft.start,
                ) && <p role="status">Overlaps another event</p>
              )}
              <Dropdown
                label="Calendar"
                options={names}
                clearable={false}
                value={names[draft.c]}
                onChange={(v) => v && edit({ ...draft, c: names.indexOf(v) })}
              />
              <Field
                label="Location"
                value={draft.loc}
                onChange={(e) => edit({ ...draft, loc: e.target.value })}
              />
              <Field
                label="Guests"
                value={draft.guests}
                onChange={(e) => edit({ ...draft, guests: e.target.value })}
              />
              <TextArea
                label="Description"
                value={draft.notes}
                onChange={(notes) => edit({ ...draft, notes })}
              />
              <Row>
                {draft.id && (
                  <>
                    <Button variant="quiet" onPress={() => save(draft, true)}>
                      Delete
                    </Button>
                    <Button
                      variant="secondary"
                      onPress={() => edit({ ...draft, id: "" })}
                    >
                      Duplicate
                    </Button>
                  </>
                )}
                <Button
                  type="submit"
                  disabled={!!invalid || !draft.title.trim()}
                >
                  Save
                </Button>
              </Row>
            </Stack>
          </form>
        </Dialog>
      )}
    </>
  );
}
