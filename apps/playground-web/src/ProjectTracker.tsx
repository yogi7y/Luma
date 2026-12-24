import { useEffect, useRef, useState } from "react";
import { Button, Field, Stack, Dialog, Dropdown, Row } from "@luma/web";
import {
  Layers,
  Plus,
  ListFilter,
  ChevronDown,
  Circle,
  CircleDashed,
  CircleCheck,
  CircleDot,
  UserRound,
  Inbox,
  SquareStack,
  Folder,
  SignalHigh,
  SignalLow,
  SignalMedium,
  Search,
} from "lucide-react";
import "./ProjectTracker.css";

const stages = ["In progress", "Todo", "Backlog", "Done"] as const;
const priorities = ["High", "Medium", "Low"] as const;
const people = [
  "Alex Chen",
  "Mira Rao",
  "Jamie Kim",
  "Sam Park",
  "Unassigned",
] as const;
const projects = ["Website", "Mobile", "Platform"] as const;
type Issue = {
  id: number;
  title: string;
  status: (typeof stages)[number];
  priority: (typeof priorities)[number];
  assignee: (typeof people)[number];
  project: (typeof projects)[number];
};
const icons = {
  "In progress": CircleDot,
  Todo: Circle,
  Backlog: CircleDashed,
  Done: CircleCheck,
  High: SignalHigh,
  Medium: SignalMedium,
  Low: SignalLow,
};
const seed: Issue[] = [
  "Refine the pricing page layout",
  "Preserve filters on return",
  "Add previews to shared links",
  "Improve mobile keyboard navigation",
  "Check contrast in dark mode",
  "Move email delivery to a queue",
  "Update product screenshots",
  "Add offline drafts",
  "Include a timezone in exports",
  "Simplify account recovery",
  "Make search results easier to scan",
  "Restore the last open workspace",
].map((title, i) => ({
  id: 142 - i,
  title,
  status: stages[Math.floor(i / 3)],
  priority: priorities[(i + Math.floor(i / 3)) % 3],
  assignee: people[i % 5],
  project: projects[i % 3],
}));
const key = "luma.project-tracker.v1";
function load(): Issue[] {
  try {
    const saved = JSON.parse(localStorage.getItem(key) ?? "null");
    if (
      Array.isArray(saved) &&
      saved.length &&
      new Set(saved.map((issue) => issue.id)).size === saved.length &&
      saved.every(
        (issue) =>
          Number.isSafeInteger(issue.id) &&
          typeof issue.title === "string" &&
          projects.includes(issue.project) &&
          people.includes(issue.assignee) &&
          priorities.includes(issue.priority) &&
          stages.includes(issue.status),
      )
    )
      return saved;
  } catch {
    /* Storage may be disabled. */
  }
  return seed;
}
const views = [
  ["All issues", Layers],
  ["My issues", UserRound],
  ["Active", Inbox],
  ...projects.map((p) => [p, Folder] as const),
] as const;
function matches(issue: Issue, view: string) {
  switch (view) {
    case "All issues":
      return true;
    case "My issues":
      return issue.assignee === people[0];
    case "Active":
      return issue.status === "In progress" || issue.status === "Todo";
    default:
      return view === issue.project;
  }
}
export function ProjectTracker() {
  const [issues, update] = useState(load);
  const [view, choose] = useState<string>("All issues");
  const [search, query] = useState("");
  const [filter, filtering] = useState(false);
  const [owner, assign] = useState<Issue["assignee"] | null>(null);
  const [priority, rank] = useState<Issue["priority"] | null>(null);
  const [draft, edit] = useState<Issue | null>(null);
  const [folded, fold] = useState<string[]>([]);
  const [notice, notify] = useState("");
  const list = useRef<HTMLDivElement>(null);
  const filterButton = useRef<HTMLDivElement>(null);
  const focusResults = useRef(false);
  useEffect(() => {
    if (!focusResults.current) return;
    focusResults.current = false;
    (rows()[0] ?? filterButton.current?.querySelector("button"))?.focus();
  }, [search]);
  const creating = draft?.id === 0;
  const rows = () =>
    Array.from(
      list.current?.querySelectorAll<HTMLButtonElement>(".issue-row") ?? [],
    );
  function reset() {
    query("");
    assign(null);
    rank(null);
    filtering(false);
    fold([]);
  }
  function changeView(name: string) {
    choose(name);
    reset();
  }
  function create() {
    edit({
      id: 0,
      title: "",
      status: "Todo",
      project: projects.find((p) => p === view) ?? projects[0],
      priority: priority ?? "Medium",
      assignee: owner ?? people[0],
    });
  }
  function closeFilters() {
    filtering(false);
    filterButton.current?.querySelector("button")?.focus();
  }
  function save() {
    if (!draft?.title.trim()) return;
    const saved = {
      ...draft,
      title: draft.title.trim(),
      id: draft.id || Math.max(...issues.map((item) => item.id)) + 1,
    };
    const next = creating
      ? [saved, ...issues]
      : issues.map((item) => (item.id === saved.id ? saved : item));
    try {
      localStorage.setItem(key, JSON.stringify(next));
      notify("");
    } catch {
      notify(
        "Storage unavailable. Changes will last until you leave this page.",
      );
    }
    update(next);
    edit(null);
    reset();
    if (!matches(saved, view)) choose("All issues");
    requestAnimationFrame(() =>
      list.current
        ?.querySelector<HTMLButtonElement>('[data-issue="' + saved.id + '"]')
        ?.focus(),
    );
  }
  const visible = issues.filter(
    (item) =>
      matches(item, view) &&
      (!owner || owner === item.assignee) &&
      (!priority || priority === item.priority) &&
      [
        "LUM-" + item.id,
        item.title,
        item.assignee,
        item.project,
        item.status,
        item.priority,
      ]
        .join(" ")
        .toLowerCase()
        .includes(search.trim().toLowerCase()),
  );
  useEffect(() => {
    function keyboard(event: KeyboardEvent) {
      if (
        event.metaKey ||
        event.ctrlKey ||
        event.altKey ||
        event.defaultPrevented ||
        event.isComposing ||
        draft ||
        document.querySelector("dialog[open]")
      )
        return;
      const target = event.target as HTMLElement;
      if (event.key === "Escape" && filter) {
        event.preventDefault();
        closeFilters();
        return;
      }
      if (target.closest?.("input,textarea,select,[contenteditable=true]")) {
        if (event.key === "Escape") {
          event.preventDefault();
          if (search) {
            focusResults.current = true;
            query("");
          } else
            (
              rows()[0] ?? filterButton.current?.querySelector("button")
            )?.focus();
        }
        return;
      }
      switch (event.key.toLowerCase()) {
        case "c":
          event.preventDefault();
          create();
          break;
        case "f":
          event.preventDefault();
          if (filter) closeFilters();
          else filtering(true);
          break;
        case "arrowdown":
        case "arrowup": {
          const items = rows();
          const current = items.indexOf(target as HTMLButtonElement);
          const step = event.key === "ArrowDown" ? 1 : -1;
          if (items.length) {
            event.preventDefault();
            items[
              current < 0
                ? step === 1
                  ? 0
                  : items.length - 1
                : (current + step + items.length) % items.length
            ].focus();
          }
          break;
        }
      }
    }
    document.addEventListener("keydown", keyboard);
    return () => document.removeEventListener("keydown", keyboard);
  });
  useEffect(() => {
    if (filter)
      list.current
        ?.querySelector<HTMLInputElement>(".issue-filters input")
        ?.focus();
  }, [filter]);
  return (
    <div className="tracker">
      <aside aria-label="Workspace">
        <div className="tracker-brand">
          <SquareStack size={22} /> Studio
        </div>
        <div className="tracker-views">
          {views.map(([name, Icon], i) => (
            <div key={name}>
              {i === 3 && <div className="tracker-label">Projects</div>}
              <Button
                variant="quiet"
                aria-pressed={view === name}
                onPress={() => changeView(name)}
              >
                <Icon size={16} />
                {name}
                <span>
                  {issues.filter((item) => matches(item, name)).length}
                </span>
              </Button>
            </div>
          ))}
        </div>
        <div className="tracker-profile">
          <span className="issue-face">AC</span>
          {people[0]}
        </div>
      </aside>
      <div className="tracker-content" ref={list}>
        <div className="tracker-title">
          <h1 tabIndex={-1}>{view}</h1>
          <span>{visible.length}</span>
          <Button onPress={create}>
            <Plus size={16} />
            New issue <kbd>C</kbd>
          </Button>
        </div>
        <div className="issue-tools">
          <div className="issue-search">
            <Search size={16} />
            <input
              className="lu-field"
              aria-label="Search issues"
              type="search"
              placeholder="Search issues"
              value={search}
              onChange={(e) => query(e.target.value)}
            />
          </div>
          <div ref={filterButton}>
            <Button
              variant="secondary"
              aria-expanded={filter}
              onPress={() => filtering(!filter)}
            >
              <ListFilter size={16} />
              Filter
              {owner || priority
                ? " · " + (Number(!!owner) + Number(!!priority))
                : ""}{" "}
              <kbd>F</kbd>
            </Button>
          </div>
        </div>
        {filter && (
          <div className="issue-filters">
            <Dropdown
              label="Assignee"
              options={people}
              value={owner}
              placeholder="Everyone"
              onChange={assign}
            />
            <Dropdown
              label="Priority"
              options={priorities}
              value={priority}
              placeholder="All priorities"
              onChange={rank}
            />
            <Button variant="quiet" onPress={reset}>
              Clear all
            </Button>
          </div>
        )}
        {notice && <p role="alert">{notice}</p>}
        {!visible.length && (
          <Stack className="issue-empty">
            <h2>No matching issues</h2>
            <Button variant="secondary" onPress={reset}>
              Clear search and filters
            </Button>
          </Stack>
        )}
        {stages.map((status) => {
          const group = visible.filter((item) => item.status === status);
          if (!group.length) return null;
          const Icon = icons[status];
          const closed = folded.includes(status);
          return (
            <div key={status} className="issue-group">
              <button
                className="issue-stage"
                aria-expanded={!closed}
                onClick={() =>
                  fold(
                    closed
                      ? folded.filter((s) => s !== status)
                      : [...folded, status],
                  )
                }
              >
                <ChevronDown size={16} />
                <Icon size={16} />
                {status}
                <span>{group.length}</span>
              </button>
              {!closed &&
                group.map((item) => {
                  const Priority = icons[item.priority];
                  return (
                    <button
                      key={item.id}
                      data-issue={item.id}
                      className="issue-row"
                      onClick={() => edit(item)}
                    >
                      <Priority
                        size={18}
                        aria-label={item.priority + " priority"}
                      />
                      <span className="issue-id">LUM-{item.id}</span>
                      <Icon size={16} aria-label={status} />
                      <span className="issue-title">{item.title}</span>
                      <span className="issue-project">{item.project}</span>
                      <span
                        className="issue-face"
                        aria-label={item.assignee}
                        title={item.assignee}
                      >
                        {item.assignee === "Unassigned" ? (
                          <UserRound size={14} />
                        ) : (
                          item.assignee
                            .split(" ")
                            .map((n) => n[0])
                            .join("")
                        )}
                      </span>
                    </button>
                  );
                })}
            </div>
          );
        })}
      </div>
      {draft && (
        <Dialog
          title={creating ? "New issue" : "LUM-" + draft.id}
          onClose={() => edit(null)}
          className="tracker-dialog"
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              save();
            }}
            onKeyDown={(event) => {
              if (event.key === "Escape" && !event.defaultPrevented) {
                event.preventDefault();
                edit(null);
              }
            }}
          >
            <Stack gap={16}>
              <Field
                label="Issue title"
                required
                maxLength={160}
                value={draft.title}
                onChange={(e) => edit({ ...draft, title: e.target.value })}
              />
              <Dropdown
                label="Status"
                options={stages}
                value={draft.status}
                clearable={false}
                onChange={(status) => status && edit({ ...draft, status })}
              />
              <Dropdown
                label="Priority"
                options={priorities}
                value={draft.priority}
                clearable={false}
                onChange={(priority) =>
                  priority && edit({ ...draft, priority })
                }
              />
              <Dropdown
                label="Assignee"
                options={people}
                value={draft.assignee}
                clearable={false}
                onChange={(assignee) =>
                  assignee && edit({ ...draft, assignee })
                }
              />
              <Dropdown
                label="Project"
                options={projects}
                value={draft.project}
                clearable={false}
                onChange={(project) => project && edit({ ...draft, project })}
              />
              <Row style={{ justifyContent: "flex-end" }}>
                <Button variant="quiet" onPress={() => edit(null)}>
                  Cancel
                </Button>
                <Button disabled={!draft.title.trim()} type="submit">
                  {creating ? "Create issue" : "Save changes"}
                </Button>
              </Row>
            </Stack>
          </form>
        </Dialog>
      )}
    </div>
  );
}
