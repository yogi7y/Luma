import {
  stages,
  priorities,
  people,
  projects,
  type Issue,
  loadIssues,
  matches,
} from "../../playground-native/issues";
import { useEffect, useRef, useState } from "react";
import { Button, Field, Stack, Dialog, Dropdown, Row } from "@luma/web";
import {
  Columns3,
  List,
  PanelLeft,
  Star,
  Keyboard,
  SlidersHorizontal,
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

const icons = {
  "In progress": CircleDot,
  Todo: Circle,
  Backlog: CircleDashed,
  Done: CircleCheck,
  High: SignalHigh,
  Medium: SignalMedium,
  Low: SignalLow,
};
const key = "luma.project-tracker.v1";
const views = [
  ["All issues", Layers],
  ["My issues", UserRound],
  ["Active", Inbox],
  ...projects.map((p) => [p, Folder] as const),
] as const;
export function ProjectTracker() {
  const [issues, update] = useState(() =>
    loadIssues(() => localStorage.getItem(key)),
  );
  const [board, layout] = useState(true);
  const [rail, toggle] = useState(true);
  const [help, shortcuts] = useState(false);
  const [display, settings] = useState(false);
  const [favorites, star] = useState<string[]>([]);
  const [compact, density] = useState(false);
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
  function create(status: Issue["status"] = "Todo") {
    edit({
      id: 0,
      title: "",
      status,
      project: projects.find((p) => p === view) ?? projects[0],
      priority: priority ?? "Medium",
      assignee: owner ?? people[0],
    });
  }
  function closeFilters() {
    filtering(false);
    filterButton.current?.querySelector("button")?.focus();
  }
  function persist(next: Issue[]) {
    try {
      localStorage.setItem(key, JSON.stringify(next));
      notify("");
    } catch {
      notify(
        "Storage unavailable. Changes will last until you leave this page.",
      );
    }
    update(next);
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
    persist(next);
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
        (event.metaKey || event.ctrlKey) &&
        event.key.toLowerCase() === "b" &&
        !document.querySelector("dialog[open]") &&
        !(event.target as HTMLElement).closest?.(
          "input,textarea,[contenteditable]",
        )
      ) {
        event.preventDefault();
        layout((b) => !b);
        fold([]);
        return;
      }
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
        case "?":
          event.preventDefault();
          shortcuts(true);
          break;
        case "/":
          event.preventDefault();
          list.current
            ?.querySelector<HTMLInputElement>(".issue-search input")
            ?.focus();
          break;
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
    <div className="tracker" data-rail={rail} data-compact={compact}>
      {rail && (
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
                  onFocus={({ currentTarget }) => {
                    currentTarget.scrollIntoView?.({
                      block: "nearest",
                      inline: "nearest",
                    });
                  }}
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
          {favorites.length > 0 && (
            <div>
              <div className="tracker-label">Favorites</div>
              {favorites.map((name) => (
                <Button
                  key={name}
                  variant="quiet"
                  onPress={() => changeView(name)}
                >
                  <Star size={16} />
                  {name}
                </Button>
              ))}
            </div>
          )}
          <Button variant="quiet" onPress={() => shortcuts(true)}>
            <Keyboard size={16} />
            Shortcuts <kbd>?</kbd>
          </Button>
          <div className="tracker-profile">
            <span className="issue-face">AC</span>
            {people[0]}
          </div>
        </aside>
      )}
      <div className="tracker-content" ref={list}>
        <div className="tracker-title">
          <Button
            variant="quiet"
            aria-label="Toggle sidebar"
            aria-expanded={rail}
            onPress={() => toggle(!rail)}
          >
            <PanelLeft size={16} />
          </Button>
          <h1 tabIndex={-1}>{view}</h1>
          <span>{visible.length}</span>
          <Button
            variant="quiet"
            aria-label="Favorite view"
            aria-pressed={favorites.includes(view)}
            onPress={() =>
              star(
                favorites.includes(view)
                  ? favorites.filter((v) => v !== view)
                  : [...favorites, view],
              )
            }
          >
            <Star
              size={16}
              fill={favorites.includes(view) ? "currentColor" : "none"}
            />
          </Button>
          <Button onPress={() => create()}>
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
          <div className="layout-switch">
            {[List, Columns3].map((Icon, i) => (
              <Button
                key={i}
                variant="quiet"
                aria-label={i ? "Board layout" : "List layout"}
                aria-pressed={board === !!i}
                onPress={() => {
                  layout(!!i);
                  fold([]);
                }}
              >
                <Icon size={16} />
              </Button>
            ))}
          </div>
          <Button
            variant="quiet"
            aria-label="Display"
            onPress={() => settings(true)}
          >
            <SlidersHorizontal size={16} />
          </Button>
        </div>
        {display && (
          <Dialog title="Display" onClose={() => settings(false)}>
            <Button
              variant="secondary"
              aria-pressed={compact}
              onPress={() => density(!compact)}
            >
              Compact spacing {compact ? "on" : "off"}
            </Button>
          </Dialog>
        )}
        {help && (
          <Dialog title="Keyboard shortcuts" onClose={() => shortcuts(false)}>
            <Stack>
              {[
                "New issue · C",
                "Find issues · /",
                "Filter · F",
                "Switch layout · Ctrl or ⌘ B",
                "Navigate · ↑ ↓",
                "Edit issue · Enter",
              ].map((text) => (
                <p key={text}>{text}</p>
              ))}
            </Stack>
          </Dialog>
        )}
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
        <div className={board ? "issue-board" : "issue-list"}>
          {(board ? [stages[2], stages[1], stages[0], stages[3]] : stages).map(
            (status) => {
              const group = visible.filter((item) => item.status === status);
              if (!group.length && (!board || !visible.length)) return null;
              const Icon = icons[status];
              const closed = folded.includes(status);
              return (
                <div
                  key={status}
                  className="issue-group"
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    const id = Number(
                      e.dataTransfer.getData("application/x-luma-issue"),
                    );
                    if (issues.some((item) => item.id === id)) {
                      persist(
                        issues.map((item) =>
                          item.id === id ? { ...item, status } : item,
                        ),
                      );
                      fold(folded.filter((s) => s !== status));
                    }
                  }}
                >
                  <div className="lane-head">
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
                    {board && (
                      <Button
                        variant="quiet"
                        aria-label={"Add issue to " + status}
                        onPress={() => create(status)}
                      >
                        <Plus size={15} />
                      </Button>
                    )}
                  </div>
                  {!closed &&
                    group.map((item) => {
                      const Priority = icons[item.priority];
                      return (
                        <button
                          key={item.id}
                          draggable={board}
                          onDragStart={(e) =>
                            e.dataTransfer.setData(
                              "application/x-luma-issue",
                              String(item.id),
                            )
                          }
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
            },
          )}
        </div>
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
              if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
                event.preventDefault();
                save();
                return;
              }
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
