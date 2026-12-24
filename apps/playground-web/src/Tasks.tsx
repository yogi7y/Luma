import { useState, useRef, useLayoutEffect } from "react";
import {
  Button,
  Field,
  Stack,
  Dialog,
  Canvas,
  Dropdown,
  Row,
  TextArea,
} from "@luma/web";
import {
  Plus,
  Search,
  Inbox,
  Calendar,
  CalendarDays,
  LayoutGrid,
  CircleCheck,
  Flag,
  Hash,
  PanelLeft,
  Keyboard,
  SlidersHorizontal,
  ChevronRight,
  ChevronDown,
  Bell,
  Check,
  Tag,
  Clock,
  Pencil,
  Trash2,
} from "lucide-react";
import { day, useWorkspace, useKeys } from "./useWorkspace";
import "./Tasks.css";
function ProjectIcon({ index }: { index: number }) {
  const Icon = index === 0 ? Inbox : Hash;
  const colors = ["mute", "info", "success", "warn", "brand", "danger"];
  return (
    <Icon
      size={index === 0 ? 20 : 17}
      style={{ color: "var(--" + colors[index % colors.length] + ")" }}
    />
  );
}
const seed: [string, number | null, number, number, string?, string?][] = [
  [
    "Send the revised estimate to Leena",
    -1,
    5,
    1,
    "Include the extra day for location scouting.",
  ],
  [
    "Review the first set of packaging proofs",
    0,
    1,
    1,
    "Check the linen texture on both paper stocks.",
    "09:30",
  ],
  ["Call the framing studio", 0, 2, 2, "", "11:00"],
  ["Pick up the film scans", 0, 0, 4],
  [
    "Share the shortlist with Nikhil",
    0,
    5,
    3,
    "Six portraits and two street scenes.",
    "14:00",
  ],
  ["Order a new desk lamp", 0, 3, 4],
  ["Schedule next week’s newsletter", 0, 1, 2, "", "16:30"],
  ["Read the last chapter of The Creative Act", 0, 4, 4],
  [
    "Walk through the gallery with Anika",
    1,
    1,
    1,
    "Bring a tape measure.",
    "10:30",
  ],
  ["Collect the repaired lens", 1, 2, 3],
  ["Send final artwork to the printer", 2, 1, 1],
  ["Book a train to Pune", 2, 0, 4],
  ["Refill the coffee filters", 3, 3, 4],
  ["Lunch with Riya", 4, 2, 3, "", "12:30"],
  ["Prepare a first draft of the case study", 5, 5, 2],
  ["Check the lighting plan", 7, 1, 2],
  ["Return two library books", 9, 4, 4],
  ["Repair the loose drawer handle", null, 3, 4],
  ["Look up cyanotype workshops", null, 0, 4],
  ["Save the museum opening hours", null, 0, 4],
  ["Try cold brew with cardamom", null, 0, 4],
  ["Find a copy of Ways of Seeing", null, 4, 3],
  ["Approve print invoice", -1, 5, 2],
  ["Back up yesterday’s photographs", 0, 1, 4],
];
const labels = ["No label", "Follow up", "Errands", "Deep work"],
  priorities = ["Priority 1", "Priority 2", "Priority 3", "Priority 4"],
  orders = ["Default", "Priority", "Due date", "Task name"];
function initial() {
  return {
    projects: [
      "Inbox",
      "Studio launch",
      "Personal",
      "Home",
      "Reading list",
      "Client work",
    ],
    tasks: seed.map(
      ([name, date, project, priority, note = "", time = ""], i) => ({
        id: i + 1,
        name,
        date: date === null ? "" : day(date),
        project,
        priority,
        note,
        time,
        done: i >= seed.length - 2,
        label: [1, 0, 2, 2, 1, 2, 0, 3, 1][i] ?? (i === 18 ? 3 : 0),
      }),
    ),
  };
}
type Task = ReturnType<typeof initial>["tasks"][number];
function formatted(date: string) {
  return new Date(date + "T12:00").toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}
export function Tasks() {
  const [model, set, temporary] = useWorkspace("tasks", initial),
    { tasks, projects } = model;
  const [prior, remember] = useState<Task[]>(),
    [view, choose] = useState("Today"),
    [query, search] = useState(""),
    [side, rail] = useState(() => window.innerWidth > 760),
    [hidden, fold] = useState<string[]>([]),
    [order, sort] = useState(orders[0]),
    [priority, filter] = useState<string | null>(null),
    [draft, edit] = useState<Task>(),
    [request, reopen] = useState(0),
    [panel, show] = useState(""),
    [scheduled, schedule] = useState<Task[]>([]),
    [project, rename] = useState("");
  const pending = useRef(new Map<number, Task>()),
    workspace = useRef<HTMLDivElement>(null),
    restore = useRef(false),
    prefix = useRef(0),
    board = useRef<HTMLDivElement>(null),
    today = day();
  useLayoutEffect(() => {
    if (!draft && restore.current && document.activeElement === document.body)
      board.current?.querySelector("h1")?.focus({ preventScroll: true });
    restore.current = false;
  }, [draft]);
  function reset() {
    sort(orders[0]);
    filter(null);
    show("");
  }
  function go(name: string) {
    reset();
    choose(name);
    search("");
    fold([]);
    if (window.innerWidth <= 760) rail(false);
    if (board.current) board.current.scrollTop = 0;
  }
  function keepDraft() {
    if (draft?.id && draft !== tasks.find((t) => t.id === draft.id))
      pending.current.set(draft.id, draft);
  }
  function inspect(task: Task) {
    keepDraft();
    edit(pending.current.get(task.id) ?? task);
    reopen((n) => n + 1);
  }
  function closeEditor() {
    restore.current = !!draft?.id;
    if (draft) pending.current.delete(draft.id);
    edit(undefined);
  }
  function change(next: Task[], saved = false) {
    remember(tasks);
    set({ ...model, tasks: next });
    if (saved || (draft && !next.some((t) => t.id === draft.id))) closeEditor();
    show("");
  }
  function toggle(k: string) {
    fold(hidden.includes(k) ? hidden.filter((s) => s !== k) : [...hidden, k]);
  }
  function create(
    date = ["Today", "Upcoming", "Reminders"].includes(view) ? today : "",
  ) {
    keepDraft();
    edit({
      name: "",
      date,
      label: Math.max(0, labels.indexOf(view)),
      time: "",
      project: Math.max(0, projects.indexOf(view)),
      done: false,
      priority: priority
        ? priorities.indexOf(priority) + 1
        : view === "Priority 1"
          ? 1
          : 4,
      id: 0,
      note: "",
    });
  }
  function reschedule(rows: Task[]) {
    schedule(rows);
    show("Reschedule task");
  }
  useKeys((key) => {
    const destination =
      Date.now() < prefix.current
        ? (
            {
              i: "Inbox",
              t: "Today",
              u: "Upcoming",
              v: "Filters & labels",
            } as Record<string, string>
          )[key]
        : null;
    prefix.current = 0;
    if (destination) go(destination);
    else if (key === "g") prefix.current = Date.now() + 1400;
    else if (key === "q") create();
    else if (key === "f" || key === "/") go("Search");
    else if (key === "m") rail(!side);
    else if (key === "h" || (key === "escape" && view === "Search"))
      go("Today");
    else if (key === "?") show("Keyboard shortcuts");
    else return false;
    return true;
  });
  function matches(t: Task, v: string) {
    if (v === "Completed") return t.done;
    if (t.done) return false;
    switch (v) {
      case "Today":
        return !!t.date && t.date <= today;
      case "Upcoming":
        return !!t.date;
      case "Priority 1":
        return t.priority === 1;
      case "No date":
        return !t.date;
      case "Reminders":
        return !!t.time && !!t.date;
      case "Search":
        return [t.name, t.note, projects[t.project], labels[t.label]]
          .join(" ")
          .toLowerCase()
          .includes(query.toLowerCase());
      default:
        return projects[t.project] === v || labels[t.label] === v;
    }
  }
  const rows = tasks
    .filter(
      (t) =>
        matches(t, view) &&
        (!priority || priorities[t.priority - 1] === priority),
    )
    .sort((a, b) =>
      order === "Priority"
        ? a.priority - b.priority
        : order === "Task name"
          ? a.name.localeCompare(b.name)
          : order === "Due date"
            ? ((a.date || "z") + (a.time || "z")).localeCompare(
                (b.date || "z") + (b.time || "z"),
              )
            : 0,
    );
  function nav(name: string, Icon = Hash) {
    return (
      <Button
        key={name}
        className="navRow"
        aria-current={view === name ? "page" : undefined}
        onPress={() => go(name)}
      >
        {Icon === Hash ? (
          <ProjectIcon index={projects.indexOf(name)} />
        ) : (
          <Icon size={18} />
        )}
        {name}
        <span>
          {(!["Search", "Upcoming", "Completed", "Filters & labels"].includes(
            name,
          ) &&
            tasks.filter((t) => matches(t, name)).length) ||
            ""}
        </span>
      </Button>
    );
  }
  function line(t: Task) {
    const past = t.date && t.date < today,
      meta = [
        t.date && (!["Today", "Upcoming"].includes(view) || past)
          ? t.date === day(-1)
            ? "Yesterday"
            : t.date === today
              ? "Today"
              : formatted(t.date)
          : "",
        t.time &&
          new Date("2000-01-01T" + t.time)
            .toLocaleTimeString("en-US", {
              hour: "numeric",
              minute: "2-digit",
              hour12: true,
            })
            .toLowerCase(),
      ]
        .filter(Boolean)
        .join(" · ");
    return (
      <div
        className={"tdLine" + (t.done ? " done" : "")}
        data-pr={t.priority}
        key={t.id}
      >
        <Button
          className="circle"
          aria-label={
            (t.done ? "Reopen " : "Complete ") +
            t.name +
            ", priority " +
            t.priority
          }
          onPress={() =>
            change(tasks.map((x) => (x === t ? { ...t, done: !t.done } : x)))
          }
        >
          <Check size={14} />
        </Button>
        <Button className="taskOpen" onPress={() => inspect(t)}>
          <span className="tdName">{t.name}</span>
          {t.note && <span className="sub">{t.note}</span>}
          <span className="tdMeta">
            {meta && (
              <span className={past ? "late" : "due"}>
                <Calendar size={13} />
                {meta}
              </span>
            )}
            {!!t.label && (
              <span>
                <Tag size={13} />
                {labels[t.label]}
              </span>
            )}
          </span>
        </Button>
        <div className="tdTools">
          {[Pencil, Calendar, Trash2].map((Icon, i) => (
            <Button
              key={i}
              className="lite"
              aria-label={["Edit ", "Reschedule ", "Delete "][i] + t.name}
              onPress={() =>
                i === 0
                  ? inspect(t)
                  : i === 1
                    ? reschedule([t])
                    : change(tasks.filter((x) => x !== t))
              }
            >
              <Icon size={16} />
            </Button>
          ))}
        </div>
        <Button className="projectMark" onPress={() => go(projects[t.project])}>
          {projects[t.project]}
          <ProjectIcon index={t.project} />
        </Button>
      </div>
    );
  }
  const add = (date?: string) => (
    <Button className="newRow" onPress={() => create(date)}>
      <Plus size={20} />
      Add task
    </Button>
  );
  function group(date: string, items: Task[]) {
    const late = date === "Overdue",
      open = !hidden.includes(date);
    return (
      <div key={date}>
        <div className="tdGroup">
          <Button aria-expanded={open} onPress={() => toggle(date)}>
            {open ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
            {late
              ? date
              : [
                  formatted(date),
                  date === today
                    ? "Today"
                    : date === day(1)
                      ? "Tomorrow"
                      : null,
                  new Date(date + "T12:00").toLocaleDateString("en-US", {
                    weekday: "long",
                  }),
                ]
                  .filter(Boolean)
                  .join(" · ")}
          </Button>
          {late && (
            <Button className="resched" onPress={() => reschedule(items)}>
              Reschedule
            </Button>
          )}
        </div>
        {open && (
          <>
            {items.map(line)}
            {!late && add(date)}
          </>
        )}
      </div>
    );
  }
  const late = rows.filter((t) => t.date < today),
    dates =
      view === "Today"
        ? [today]
        : Array.from(
            new Set([
              today,
              day(1),
              ...rows.map((t) => t.date).filter((d) => d >= today),
            ]),
          ).sort();
  const form = draft && (
    <form
      key={draft.id}
      onKeyDown={(e) => {
        if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
          e.preventDefault();
          e.currentTarget.requestSubmit();
        }
      }}
      onSubmit={(e) => {
        e.preventDefault();
        if (!draft.name.trim()) return;
        const t = {
          ...draft,
          id: draft.id || Date.now(),
          name: draft.name.trim(),
        };
        change(
          draft.id
            ? tasks.map((x) => (x.id === t.id ? { ...t, done: x.done } : x))
            : [...tasks, t],
          true,
        );
        if (!draft.id && !matches(t, view)) go(projects[t.project]);
      }}
    >
      <Stack>
        <Field
          label="Task name"
          required
          maxLength={150}
          value={draft.name}
          onChange={(e) => edit({ ...draft, name: e.target.value })}
        />
        <TextArea
          label="Description"
          maxLength={500}
          value={draft.note}
          onChange={(note) => edit({ ...draft, note })}
        />
        <Row>
          <Field
            label="Date"
            type="date"
            value={draft.date}
            onChange={(e) => edit({ ...draft, date: e.target.value })}
          />
          <Field
            label="Time"
            type="time"
            value={draft.time}
            onChange={(e) => edit({ ...draft, time: e.target.value })}
          />
        </Row>
        {[projects, priorities, labels].map((options, i) => (
          <Dropdown
            key={i}
            label={["Project", "Priority", "Label"][i]}
            options={options}
            clearable={false}
            value={options[[draft.project, draft.priority - 1, draft.label][i]]}
            onChange={(v) => {
              if (v)
                edit({
                  ...draft,
                  [["project", "priority", "label"][i]]:
                    options.indexOf(v) + (i === 1 ? 1 : 0),
                });
            }}
          />
        ))}
        <Row>
          {!!draft.id && (
            <Button
              variant="destructive"
              type="button"
              onPress={() => change(tasks.filter((t) => t.id !== draft.id))}
            >
              Delete
            </Button>
          )}
          <Button variant="quiet" onPress={closeEditor}>
            Cancel
          </Button>
          <Button type="submit" disabled={!draft.name.trim()}>
            {draft.id ? "Save changes" : "Add task"}
          </Button>
        </Row>
      </Stack>
    </form>
  );
  return (
    <>
      <div id="td" ref={workspace}>
        {side && (
          <aside>
            <div className="user">
              <span className="profile">JD</span>
              <strong>John Doe</strong>
              <Button
                className="lite"
                aria-label="Reminders"
                onPress={() => go("Reminders")}
              >
                <Bell size={17} />
              </Button>
              <Button
                className="lite"
                aria-label="Hide sidebar"
                onPress={() => rail(false)}
              >
                <PanelLeft size={17} />
              </Button>
            </div>
            <Button className="navRow" id="tdAdd" onPress={() => create()}>
              <Plus size={20} />
              Add task
            </Button>
            {nav("Search", Search)}
            {nav("Inbox", Inbox)}
            {nav("Today", Calendar)}
            {nav("Upcoming", CalendarDays)}
            {nav("Filters & labels", LayoutGrid)}
            {nav("Completed", CircleCheck)}
            {["Favorites", "My projects"].map((k) => (
              <div key={k}>
                <div className="navSection">
                  <Button
                    aria-expanded={!hidden.includes(k)}
                    onPress={() => toggle(k)}
                  >
                    {k}
                    {hidden.includes(k) ? (
                      <ChevronRight size={14} />
                    ) : (
                      <ChevronDown size={14} />
                    )}
                  </Button>
                  {k === "My projects" && (
                    <Button
                      aria-label="Add a project"
                      onPress={() => {
                        rename("");
                        show("Add a project");
                      }}
                    >
                      <Plus size={16} />
                    </Button>
                  )}
                </div>
                {!hidden.includes(k) &&
                  (k === "Favorites"
                    ? [nav("Priority 1", Flag), nav("No date", Calendar)]
                    : projects.slice(1).map((name) => nav(name)))}
              </div>
            ))}
            <div className="shortcuts">
              <Button
                className="navRow"
                onPress={() => show("Keyboard shortcuts")}
              >
                <Keyboard size={17} />
                Keyboard shortcuts
              </Button>
            </div>
          </aside>
        )}
        <div className="tdBoard" ref={board}>
          <div className="tdBar">
            {!side && (
              <Button
                className="lite"
                aria-label="Show sidebar"
                onPress={() => rail(true)}
              >
                <PanelLeft size={18} />
              </Button>
            )}
            {view !== "Filters & labels" && (
              <Button className="lite" id="tdView" onPress={() => show("View")}>
                <SlidersHorizontal size={16} />
                View
              </Button>
            )}
          </div>
          <div className="tdCenter">
            <h1 tabIndex={-1}>{view}</h1>
            {view === "Search" && (
              <Field
                autoFocus
                type="search"
                label="Search tasks"
                value={query}
                onChange={(e) => search(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Escape") {
                    e.preventDefault();
                    go("Today");
                  }
                }}
              />
            )}
            {view === "Filters & labels" ? (
              <>
                {nav("Priority 1", Flag)}
                {nav("No date", Calendar)}
                {nav("Reminders", Clock)}
                <h3>Labels</h3>
                {labels.slice(1).map((l) => nav(l, Tag))}
              </>
            ) : (
              <>
                <div id="tdCount">
                  <CircleCheck size={17} />
                  {rows.length} {rows.length === 1 ? "task" : "tasks"}
                  {priority && (
                    <Button className="lite" onPress={reset}>
                      Reset view
                    </Button>
                  )}
                </div>
                {["Today", "Upcoming"].includes(view) ? (
                  <>
                    {!!late.length && group("Overdue", late)}
                    {dates.map((d) =>
                      group(
                        d,
                        rows.filter((t) => t.date === d),
                      ),
                    )}
                  </>
                ) : (
                  <>
                    {!rows.length && <p>No matching tasks</p>}
                    {rows.map(line)}
                    {!["Completed", "Search"].includes(view) && add()}
                  </>
                )}
              </>
            )}
          </div>
        </div>
      </div>
      {temporary && <p role="alert">Storage unavailable</p>}
      {prior && (
        <div className="task-undo">
          <Button
            variant="quiet"
            onPress={() => {
              set({ ...model, tasks: prior });
              remember(undefined);
            }}
          >
            Undo
          </Button>
          <Button variant="quiet" onPress={() => remember(undefined)}>
            Dismiss
          </Button>
        </div>
      )}
      {panel && (
        <Dialog title={panel} onClose={() => show("")}>
          <Stack>
            {panel === "View" ? (
              <>
                <Dropdown
                  label="Sort by"
                  clearable={false}
                  value={order}
                  options={orders}
                  onChange={(v) => v && sort(v)}
                />
                <Dropdown
                  label="Priority"
                  value={priority}
                  placeholder="All priorities"
                  options={priorities}
                  onChange={filter}
                />
                <Button onPress={reset}>Reset view</Button>
              </>
            ) : panel === "Keyboard shortcuts" ? (
              [
                "Q · Quick add",
                "F or / · Search",
                "M · Toggle sidebar",
                "H · Today",
                "G then I, T, U or V · Inbox, Today, Upcoming or Filters",
              ].map((s) => <p key={s}>{s}</p>)
            ) : panel === "Add a project" ? (
              <>
                <Field
                  label="Project name"
                  value={project}
                  onChange={(e) => rename(e.target.value)}
                />
                <Button
                  disabled={
                    !project.trim() || projects.includes(project.trim())
                  }
                  onPress={() => {
                    set({ ...model, projects: [...projects, project.trim()] });
                    go(project.trim());
                  }}
                >
                  Add project
                </Button>
              </>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const date = String(
                    new FormData(e.currentTarget).get("date"),
                  );
                  change(
                    tasks.map((t) =>
                      scheduled.includes(t) ? { ...t, date } : t,
                    ),
                  );
                }}
              >
                <Stack>
                  <Field
                    label="Date"
                    type="date"
                    required
                    name="date"
                    defaultValue={today}
                  />
                  <Button type="submit">Reschedule</Button>
                </Stack>
              </form>
            )}
          </Stack>
        </Dialog>
      )}
      <Canvas
        title="Edit task"
        open={!!draft?.id}
        flush
        requestKey={request}
        dismissOnOutsidePress={false}
        onWidthChange={(width) =>
          workspace.current?.style.setProperty("--editor-width", width + "px")
        }
        onClose={closeEditor}
      >
        {!!draft?.id && (
          <Stack className="tdEditor" gap={24}>
            <h2>Edit task</h2>
            {form}
          </Stack>
        )}
      </Canvas>
      {draft?.id === 0 && (
        <Dialog title="Quick add" onClose={closeEditor}>
          {form}
        </Dialog>
      )}
    </>
  );
}
