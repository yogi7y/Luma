import { useRef, useState } from "react";
import {
  Button,
  Dialog,
  Field,
  Dropdown,
  Row,
  Stack,
  TextArea,
} from "@luma/web";
import {
  Layers,
  PanelLeft,
  ChevronRight,
  ChevronDown,
  Search,
  SquarePen,
  Plus,
  ListFilter,
  Star,
  List,
  Columns3,
  SlidersHorizontal,
  Keyboard,
  CircleDashed,
  Circle,
  CirclePlay,
  GitPullRequest,
  CircleCheck,
  TriangleAlert,
  SignalHigh,
  SignalLow,
  SignalMedium,
  Ellipsis,
  MessageSquare,
  Box,
  Component,
  CodeXml,
  Blocks,
  Target,
  Smartphone,
  Rocket,
  UserRound,
  X,
} from "lucide-react";
import { seed } from "./tickets";
import { day, useWorkspace, useKeys } from "./useWorkspace";
import "./Kanban.css";
const fields = {
  Status: ["Backlog", "Todo", "In progress", "In review", "Done"],
  Priority: ["Urgent", "High", "Medium", "Low", "No priority"],
  Assignee: [
    "Unassigned",
    "Mira Patel",
    "Alex Chen",
    "Sam Rivera",
    "Noah Park",
    "Leah Fox",
    "Kai Morgan",
  ],
  Team: ["Product", "Engineering", "Design"],
  Project: ["Workspace 2.0", "Quick capture", "Mobile beta", "Billing refresh"],
  Label: ["Feature", "Improvement", "Bug", "Research", "Design"],
};
type Key = keyof typeof fields;
type Ticket = Record<Key, number> & {
  title: string;
  id: number;
  desc: string;
  comments: string[];
  due: string;
};
const keys = Object.keys(fields) as Key[];
const statusIcons = [
    CircleDashed,
    Circle,
    CirclePlay,
    GitPullRequest,
    CircleCheck,
  ],
  priorityIcons = [
    TriangleAlert,
    SignalHigh,
    SignalMedium,
    SignalLow,
    Ellipsis,
  ],
  projectIcons = [Blocks, Target, Smartphone, Rocket];
const uid = (t: Ticket) => ["PRO", "ENG", "DES"][t.Team] + "-" + t.id;
function initial() {
  return {
    tasks: seed.map(
      (
        [title, Status, Priority, Assignee, Team, Project, Label, desc],
        i,
      ): Ticket => ({
        title,
        Status,
        Priority,
        Assignee,
        Team,
        Project,
        Label,
        desc,
        id: 186 - i,
        due: day(((i * 3) % 18) + 1),
        comments:
          i === 0
            ? ["This now handles workspaces removed by an administrator."]
            : i === 3
              ? ["The shortcut should also work with an empty selection."]
              : [],
      }),
    ),
    stars: [fields.Project[0], fields.Project[2]],
    board: false,
    order: 0,
    labels: true,
  };
}
const groups: Record<string, string[]> = {
  "": ["My issues", "In review"],
  Workspace: ["All issues", "Active issues", "Backlog", "High priority"],
  Teams: fields.Team,
  Projects: fields.Project,
};
const icons = [
  UserRound,
  GitPullRequest,
  Layers,
  CirclePlay,
  CircleDashed,
  SignalHigh,
  Box,
  CodeXml,
  Component,
  ...projectIcons,
];
function matches(t: Ticket, view: string) {
  switch (view) {
    case "All issues":
      return true;
    case "My issues":
      return t.Assignee === 1;
    case "In review":
      return t.Status === 3;
    case "Active issues":
      return t.Status > 0 && t.Status < 4;
    case "Backlog":
      return !t.Status;
    case "High priority":
      return t.Priority < 2 && t.Status !== 4;
    default:
      return fields.Team[t.Team] === view || fields.Project[t.Project] === view;
  }
}
export function Kanban() {
  const [model, set, temporary] = useWorkspace("kanban", initial),
    { tasks, stars, board, order, labels } = model;
  const [over, hover] = useState<number>();
  const [view, choose] = useState("All issues"),
    [side, rail] = useState(() => window.innerWidth > 720),
    [hidden, hide] = useState<string[]>([]),
    [closed, fold] = useState<number[]>([]),
    [query, search] = useState<string | null>(null),
    [filters, filter] = useState<Partial<Record<Key, number>>>({}),
    [draft, edit] = useState<Ticket>(),
    [panel, show] = useState<string>(),
    [target, select] = useState<Ticket>(),
    [previous, undo] = useState<Ticket[]>();
  const root = useRef<HTMLDivElement>(null);
  function go(name: string) {
    choose(name);
    fold([]);
    filter({});
    search(null);
    if (window.innerWidth <= 720) rail(false);
  }
  function change(next: Ticket[]) {
    undo(tasks);
    set({ ...model, tasks: next });
    edit(undefined);
    show(undefined);
  }
  function save(t: Ticket) {
    change(
      tasks.some((x) => x.id === t.id)
        ? tasks.map((x) => (x.id === t.id ? t : x))
        : [t, ...tasks],
    );
    fold(closed.filter((s) => s !== t.Status));
    if (
      !matches(t, view) ||
      query ||
      keys.some((k) => filters[k] != null && filters[k] !== t[k])
    )
      go("All issues");
    requestAnimationFrame(() =>
      root.current
        ?.querySelector<HTMLButtonElement>('[data-id="' + t.id + '"] .title')
        ?.focus(),
    );
  }
  function create(stage?: number) {
    edit({
      id: Math.max(186, ...tasks.map((t) => t.id)) + 1,
      title: "",
      desc: "",
      due: "",
      comments: [],
      Assignee: view === "My issues" ? 1 : 0,
      Priority: view === "High priority" ? 1 : 2,
      Label: 0,
      Team: Math.max(0, fields.Team.indexOf(view)),
      Project: Math.max(0, fields.Project.indexOf(view)),
      Status: view === "In review" ? 3 : view === "Backlog" ? 0 : 1,
      ...filters,
      ...(stage === undefined ? {} : { Status: stage }),
    });
  }
  function find() {
    search(query ?? "");
    requestAnimationFrame(() => root.current?.querySelector("input")?.focus());
  }
  function switchLayout(value: boolean) {
    set({ ...model, board: value });
    fold([]);
  }
  function pick(k: Key, t?: Ticket) {
    select(t);
    show(k);
  }
  const visible = tasks
    .filter(
      (t) =>
        matches(t, view) &&
        keys.every((k) => filters[k] == null || filters[k] === t[k]) &&
        [uid(t), t.title, t.desc, ...keys.map((k) => fields[k][t[k]])]
          .join(" ")
          .toLowerCase()
          .includes(query?.trim().toLowerCase() ?? ""),
    )
    .sort((a, b) =>
      order === 1
        ? a.Priority - b.Priority
        : order === 2
          ? (a.due || "z").localeCompare(b.due || "z")
          : order === 3
            ? b.id - a.id
            : 0,
    );
  useKeys((key, e) => {
    const items = Array.from(
        root.current!.querySelectorAll<HTMLButtonElement>(".ticket .title"),
      ),
      i = items.findIndex(
        (item) =>
          item.closest(".ticket") ===
          (e.target as HTMLElement).closest?.(".ticket"),
      );
    if (["j", "k", "arrowdown", "arrowup"].includes(key)) {
      const step = ["j", "arrowdown"].includes(key) ? 1 : -1;
      items[
        i < 0
          ? step === 1
            ? 0
            : items.length - 1
          : (i + step + items.length) % items.length
      ]?.focus();
    } else if (key === "c") create();
    else if (key === "mod+b") switchLayout(!board);
    else if (key === "/") find();
    else if (key === "f") show("Filter by");
    else if (key === "?") show("Keyboard shortcuts");
    else if (["s", "a", "p"].includes(key))
      items[Math.max(0, i)]
        ?.closest(".ticket")
        ?.querySelector<HTMLButtonElement>(
          "[data-field=" +
            { s: "Status", a: "Assignee", p: "Priority" }[key] +
            "]",
        )
        ?.click();
    else return false;
    return true;
  });
  function ticket(t: Ticket) {
    function prop(k: Key) {
      const value = fields[k][t[k]],
        label = k + " · " + value,
        Icon =
          k === "Status"
            ? statusIcons[t.Status]
            : k === "Priority"
              ? priorityIcons[t.Priority]
              : k === "Project"
                ? projectIcons[t.Project]
                : UserRound;
      return (
        <Button
          className={
            k === "Label" ? "label" : k === "Project" ? "project" : "icon"
          }
          data-field={k}
          aria-label={label}
          title={label}
          onPress={() => pick(k, t)}
        >
          {k === "Assignee" && t.Assignee ? (
            <span
              className="face"
              style={{ background: "var(--background-selected)" }}
            >
              {value.split(" ").map((w) => w[0])}
            </span>
          ) : (
            k !== "Label" && (
              <Icon
                size={15}
                color={
                  k === "Status"
                    ? [
                        "",
                        "",
                        "var(--warning)",
                        "var(--info)",
                        "var(--success)",
                      ][t.Status] || "currentColor"
                    : "currentColor"
                }
              />
            )
          )}
          {(k === "Project" || k === "Label") && value}
        </Button>
      );
    }
    const title = (
        <Button className="title cut" title={t.title} onPress={() => edit(t)}>
          {t.title}
        </Button>
      ),
      id = <span className="id">{uid(t)}</span>,
      notes = !!t.comments.length && (
        <span className="count">
          <MessageSquare size={13} />
          {t.comments.length}
        </span>
      ),
      due = t.due && (
        <span className="date">
          {new Date(t.due + "T12:00").toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
          })}
        </span>
      ),
      tags = (
        <>
          {labels && prop("Label")}
          {prop("Project")}
        </>
      );
    return (
      <div
        key={t.id}
        className="ticket"
        data-id={t.id}
        draggable
        onDragStart={(e) =>
          e.dataTransfer.setData("application/x-luma-ticket", String(t.id))
        }
        onClick={(e) => {
          if (!(e.target as HTMLElement).closest("button")) edit(t);
        }}
      >
        {board ? (
          <>
            <div className="spread">
              <div className="pl">
                {prop("Status")}
                {id}
              </div>
              {prop("Assignee")}
            </div>
            {title}
            <div className="pl">{tags}</div>
            <div className="spread">
              <div className="pl">
                {prop("Priority")}
                {notes}
              </div>
              {due}
            </div>
          </>
        ) : (
          <>
            {prop("Priority")}
            {id}
            {prop("Status")}
            {title}
            {notes}
            {tags}
            {due}
            {prop("Assignee")}
          </>
        )}
      </div>
    );
  }
  const existing = draft && tasks.some((t) => t.id === draft.id);
  return (
    <div id="pt" ref={root}>
      <aside className="side" hidden={!side} aria-label="Workspace">
        <div className="spread workspace">
          <div className="pl">
            <span className="cube">
              <Layers size={16} />
            </span>
            <strong>Studio</strong>
          </div>
          <div className="pl">
            <Button className="icon" aria-label="Search issues" onPress={find}>
              <Search size={16} />
            </Button>
            <Button
              className="icon"
              aria-label="Create issue"
              onPress={() => create()}
            >
              <SquarePen size={16} />
            </Button>
          </div>
        </div>
        {Object.entries({
          "": groups[""],
          Workspace: groups.Workspace,
          Favorites: stars,
          Teams: fields.Team,
          Projects: fields.Project,
        }).map(([group, names]) => (
          <div key={group}>
            {!!group && !!names.length && (
              <Button
                className="sideTitle"
                aria-expanded={!hidden.includes(group)}
                onPress={() =>
                  hide(
                    hidden.includes(group)
                      ? hidden.filter((n) => n !== group)
                      : [...hidden, group],
                  )
                }
              >
                {group}
                {hidden.includes(group) ? (
                  <ChevronRight size={14} />
                ) : (
                  <ChevronDown size={14} />
                )}
              </Button>
            )}
            {!hidden.includes(group) &&
              names.map((name) => {
                const Icon =
                  icons[Object.values(groups).flat().indexOf(name)] || Layers;
                return (
                  <Button
                    key={name}
                    className="sideItem"
                    aria-current={view === name}
                    onPress={() => go(name)}
                  >
                    <Icon size={16} />
                    {name}
                    {["My issues", "In review", "High priority"].includes(
                      name,
                    ) && (
                      <small>
                        {tasks.filter((t) => matches(t, name)).length}
                      </small>
                    )}
                  </Button>
                );
              })}
          </div>
        ))}
        <div className="sideFoot">
          <Button
            className="sideItem"
            onPress={() => show("Keyboard shortcuts")}
          >
            <Keyboard size={16} />
            Shortcuts<kbd>?</kbd>
          </Button>
          <div className="pl profile">MP · Mira Patel</div>
        </div>
      </aside>
      <div className="pane">
        <div className="spread ptTop">
          <div className="pl">
            <Button
              className="icon"
              aria-label="Toggle sidebar"
              onPress={() => rail(!side)}
            >
              <PanelLeft size={16} />
            </Button>
            <span className="dim">
              {fields.Project.includes(view)
                ? "Projects"
                : fields.Team.includes(view)
                  ? "Teams"
                  : "Workspace"}
            </span>
            <ChevronRight size={14} />
            <h1 tabIndex={-1}>{view}</h1>
            <Button
              aria-label="Favorite view"
              className="icon"
              aria-pressed={stars.includes(view)}
              onPress={() =>
                set({
                  ...model,
                  stars: stars.includes(view)
                    ? stars.filter((v) => v !== view)
                    : [...stars, view],
                })
              }
            >
              <Star
                fill={stars.includes(view) ? "currentColor" : "none"}
                size={16}
              />
            </Button>
          </div>
          <div className="pl">
            <Button className="icon" aria-label="Find issue" onPress={find}>
              <Search size={16} />
            </Button>
            <Button className="solid" onPress={() => create()}>
              <Plus size={16} />
              New issue
            </Button>
          </div>
        </div>
        <div className="spread ptTools">
          <div className="pl" style={{ flexWrap: "wrap" }}>
            {query !== null && (
              <div className="pl" id="ptFindBox">
                <input
                  autoFocus
                  id="ptQuery"
                  aria-label="Search issues"
                  value={query}
                  onKeyDown={(e) => {
                    if (e.key === "Escape") {
                      e.preventDefault();
                      search(null);
                    }
                  }}
                  onChange={(e) => {
                    search(e.target.value);
                    fold([]);
                  }}
                />
                <Button
                  className="icon"
                  aria-label="Close search"
                  onPress={() => search(null)}
                >
                  <X size={16} />
                </Button>
              </div>
            )}
            <Button
              className="flat"
              id="ptFilter"
              onPress={() => show("Filter by")}
            >
              <ListFilter size={16} />
              Filter
            </Button>
            {keys.map(
              (k) =>
                filters[k] != null && (
                  <Button
                    className="flat"
                    key={k}
                    onPress={() => filter({ ...filters, [k]: undefined })}
                  >
                    {k} · {fields[k][filters[k]]}
                    <X size={14} />
                  </Button>
                ),
            )}
          </div>
          <div className="pl">
            <div className="ptMode">
              {[List, Columns3].map((Icon, i) => (
                <Button
                  key={i}
                  className="icon"
                  aria-label={i ? "Board layout" : "List layout"}
                  aria-pressed={board === !!i}
                  onPress={() => switchLayout(!!i)}
                >
                  <Icon size={16} />
                </Button>
              ))}
            </div>
            <Button className="flat" onPress={() => show("Display")}>
              <SlidersHorizontal size={16} />
              Display
            </Button>
          </div>
        </div>
        <div className={board ? "ptList board" : "ptList"}>
          {!visible.length ? (
            <div className="empty">
              No matching issues
              <Button className="flat" onPress={() => go("All issues")}>
                Show all issues
              </Button>
            </div>
          ) : (
            (board ? [0, 1, 2, 3, 4] : [3, 2, 1, 0, 4]).map((i) => {
              const rows = visible.filter((t) => t.Status === i),
                Icon = statusIcons[i],
                open = !closed.includes(i);
              if (!board && !rows.length) return null;
              return (
                <div
                  key={i}
                  className={over === i ? "lane over" : "lane"}
                  onDragOver={(e) => {
                    e.preventDefault();
                    hover(i);
                  }}
                  onDragLeave={(e) => {
                    if (
                      !e.currentTarget.contains(e.relatedTarget as Node | null)
                    )
                      hover(undefined);
                  }}
                  onDragEnd={() => hover(undefined)}
                  onDrop={(e) => {
                    e.preventDefault();
                    const t = tasks.find(
                      (t) =>
                        t.id ===
                        Number(
                          e.dataTransfer.getData("application/x-luma-ticket"),
                        ),
                    );
                    hover(undefined);
                    const anchor = (
                      e.target as HTMLElement
                    ).closest<HTMLElement>("[data-id]");
                    if (!t || anchor?.dataset.id === String(t.id)) return;
                    const list = tasks.filter((item) => item !== t);
                    let at = anchor
                      ? list.findIndex(
                          (item) => item.id === Number(anchor.dataset.id),
                        )
                      : list.reduce(
                          (n, item, j) => (item.Status === i ? j + 1 : n),
                          0,
                        );
                    if (
                      anchor &&
                      e.clientY >
                        anchor.getBoundingClientRect().top +
                          anchor.offsetHeight / 2
                    )
                      at++;
                    list.splice(at, 0, { ...t, Status: i });
                    undo(tasks);
                    set({
                      ...model,
                      tasks: list,
                      order: i === t.Status ? 0 : order,
                    });
                    fold(closed.filter((n) => n !== i));
                  }}
                >
                  <div className="groupHead">
                    <Button
                      className="collapse"
                      aria-expanded={open}
                      onPress={() =>
                        fold(
                          open ? [...closed, i] : closed.filter((x) => x !== i),
                        )
                      }
                    >
                      {open ? (
                        <ChevronDown size={13} />
                      ) : (
                        <ChevronRight size={13} />
                      )}
                      <Icon size={16} />
                      <strong>{fields.Status[i]}</strong>
                      <small>{rows.length}</small>
                    </Button>
                    <Button
                      className="icon add"
                      aria-label={"Add issue to " + fields.Status[i]}
                      onPress={() => create(i)}
                    >
                      <Plus size={16} />
                    </Button>
                  </div>
                  {open &&
                    (rows.length ? (
                      rows.map(ticket)
                    ) : (
                      <div className="empty">Drop issues here</div>
                    ))}
                </div>
              );
            })
          )}
        </div>
      </div>
      {temporary && <p role="alert">Storage unavailable</p>}
      {previous && (
        <div className="undo">
          <Button
            className="flat"
            onPress={() => {
              set({ ...model, tasks: previous });
              undo(undefined);
            }}
          >
            Undo
          </Button>
          <Button
            className="icon"
            aria-label="Dismiss"
            onPress={() => undo(undefined)}
          >
            <X size={14} />
          </Button>
        </div>
      )}
      {panel && (
        <Dialog title={panel} onClose={() => show(undefined)}>
          <Stack>
            {panel === "Keyboard shortcuts"
              ? [
                  "C · New issue",
                  "/ · Find issues",
                  "F · Filter",
                  "⌘ or Ctrl + B · Switch layout",
                  "J or K · Move selection",
                  "S / A / P · Status, assignee, priority",
                  "⌘ or Ctrl + Enter · Save",
                ].map((text) => <p key={text}>{text}</p>)
              : panel === "Filter by"
                ? keys.map((k) => (
                    <Button variant="quiet" key={k} onPress={() => pick(k)}>
                      {k}
                    </Button>
                  ))
                : panel === "Display"
                  ? [
                      "Manual order",
                      "Priority",
                      "Due date",
                      "Newest first",
                      labels ? "Hide labels" : "Show labels",
                    ].map((name, i) => (
                      <Button
                        variant="quiet"
                        key={name}
                        aria-pressed={i === order}
                        onPress={() => {
                          set(
                            i === 4
                              ? { ...model, labels: !labels }
                              : { ...model, order: i },
                          );
                          show(undefined);
                        }}
                      >
                        {name}
                      </Button>
                    ))
                  : fields[panel as Key].map((v, i) => (
                      <Button
                        variant="quiet"
                        key={v}
                        aria-pressed={(target ?? filters)[panel as Key] === i}
                        onPress={() => {
                          if (target) save({ ...target, [panel]: i });
                          else {
                            filter({ ...filters, [panel]: i });
                            fold([]);
                            show(undefined);
                          }
                        }}
                      >
                        {v}
                      </Button>
                    ))}
          </Stack>
        </Dialog>
      )}
      {draft && (
        <Dialog
          title={existing ? uid(draft) + " · Edit issue" : "New issue"}
          onClose={() => edit(undefined)}
        >
          <form
            onKeyDown={(e) => {
              if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
                e.preventDefault();
                e.currentTarget.requestSubmit();
              }
            }}
            onSubmit={(e) => {
              e.preventDefault();
              const note = String(
                new FormData(e.currentTarget).get("comment") ?? "",
              ).trim();
              if (draft.title.trim())
                save({
                  ...draft,
                  title: draft.title.trim(),
                  comments: note ? [...draft.comments, note] : draft.comments,
                });
            }}
          >
            <Stack>
              <Field
                label="Issue title"
                autoFocus
                required
                maxLength={160}
                value={draft.title}
                onChange={(e) => edit({ ...draft, title: e.target.value })}
              />
              <TextArea
                label="Description"
                value={draft.desc}
                onChange={(e) => edit({ ...draft, desc: e })}
              />
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit,minmax(150px,1fr))",
                  gap: 12,
                }}
              >
                {keys.map((k) => (
                  <Dropdown
                    key={k}
                    label={k}
                    options={fields[k]}
                    clearable={false}
                    value={fields[k][draft[k]]}
                    onChange={(v) =>
                      v && edit({ ...draft, [k]: fields[k].indexOf(v) })
                    }
                  />
                ))}
              </div>
              <Field
                label="Due date"
                type="date"
                value={draft.due}
                onChange={(e) => edit({ ...draft, due: e.target.value })}
              />
              {existing && (
                <>
                  {draft.comments.map((c, i) => (
                    <p key={i}>{c}</p>
                  ))}
                  <Field label="Comment" name="comment" maxLength={600} />
                </>
              )}
              <Row>
                {existing && (
                  <Button
                    variant="quiet"
                    onPress={() =>
                      change(tasks.filter((t) => t.id !== draft.id))
                    }
                  >
                    Delete
                  </Button>
                )}
                <Button variant="quiet" onPress={() => edit(undefined)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={!draft.title.trim()}>
                  {existing ? "Save changes" : "Create issue"}
                </Button>
              </Row>
            </Stack>
          </form>
        </Dialog>
      )}
    </div>
  );
}
