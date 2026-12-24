import { useState, useEffect, useRef } from "react";
import { Button, Stack, Field, Select, Dialog, Avatar } from "@luma/web";
import {
  X,
  PanelLeft,
  PanelRight,
  SquarePen,
  Flag,
  Clock,
  Search,
  ChevronLeft,
  Maximize2,
  BookOpen,
  Zap,
  AtSign,
  Keyboard,
  ArrowUpDown,
  Check,
  Plus,
  Inbox as Mail,
  User,
  Users,
  CircleDot,
} from "lucide-react";
import {
  seedInbox,
  queues,
  orders,
  filterMail,
  age,
  stamp,
  snippet,
  members,
  teams,
  draft,
  send,
  wake,
  log,
  snippets,
  articles,
  type Ticket,
} from "../../playground-native/mail";
import { useWorkspace, useKeys } from "./useWorkspace";
import "./Inbox.css";
const statuses = ["Open", "Snoozed", "Closed"];
export function Inbox() {
  const [all, set] = useWorkspace("inbox", seedInbox),
    [status, tab] = useState(0),
    [scope, choose] = useState("All"),
    [order, sort] = useState(0),
    [q, search] = useState(""),
    [id, open] = useState(0),
    [mode, reply] = useState(0),
    [sheet, show] = useState(""),
    [rail, left] = useState(innerWidth >= 1120),
    [details, right] = useState(innerWidth >= 920),
    [thread, read] = useState(false),
    [expanded, expand] = useState(false),
    [before, undo] = useState<
      Ticket & {
        scope: string;
        q: string;
        find: boolean;
        thread: boolean;
        order: number;
      }
    >(),
    [find, look] = useState(false),
    [tag, label] = useState(""),
    [date, when] = useState(""),
    flow = useRef<HTMLDivElement>(null),
    input = useRef<HTMLTextAreaElement>(null);
  const rows = filterMail(all, status, scope, q, order),
    x =
      rows.find((x) => x.id === id) ??
      (scope === "Unread"
        ? all.find((t) => t.id === id && t.status === status)
        : undefined) ??
      rows[0];
  useEffect(() => {
    const expire = () => {
      const next = wake(all);
      if (next.some((x, i) => x !== all[i])) set(next);
    };
    expire();
    const timer = setInterval(expire, 30000);
    return () => clearInterval(timer);
  }, [all]);
  useEffect(() => {
    if (flow.current) flow.current.scrollTop = flow.current.scrollHeight;
  }, [x?.id, x?.messages.length, thread]);
  function save(t: Ticket) {
    set(all.map((item) => (item.id === t.id ? t : item)));
  }
  function close() {
    show("");
  }
  function select(t: Ticket) {
    open(t.id);
    read(true);
    save({ ...t, unread: false });
    reply(t.draft[1] && !t.draft[0] ? 1 : 0);
    expand(false);
    if (innerWidth < 920) {
      right(false);
      left(false);
    }
  }
  function move(status: number, until = 0) {
    undo({ ...x, scope, q, find, thread, order });
    save(
      log(
        { ...x, status, until },
        status === 1
          ? "Snoozed until " + new Date(until).toLocaleString()
          : status === 2
            ? "Closed"
            : "Reopened",
      ),
    );
    close();
    read(false);
    open(0);
  }
  function compose(n: number) {
    reply(n);
    requestAnimationFrame(() => input.current?.focus());
  }
  function submit(end = false) {
    if (!x.draft[mode].trim()) return;
    if (end) undo({ ...x, scope, q, find, thread, order });
    save(send(x, mode, end));
    expand(false);
    if (end || (!mode && status)) {
      read(false);
      open(0);
    }
  }
  function icon(
    Icon: typeof Clock,
    title: string,
    press: () => void,
    active = false,
  ) {
    return (
      <Button
        variant={active ? "secondary" : "quiet"}
        size="small"
        title={title}
        aria-label={title}
        onPress={press}
      >
        <Icon size={17} />
      </Button>
    );
  }
  useKeys((k) => {
    if (k === "/") {
      look(true);
      read(false);
      requestAnimationFrame(() =>
        document.getElementById("mailSearch")?.focus(),
      );
    } else if (k === "?") show("Keyboard shortcuts");
    else if (k === "escape" && thread) read(false);
    else if (!x) return;
    else if (k === "j" || k === "k")
      select(
        rows[
          Math.max(
            0,
            Math.min(rows.length - 1, rows.indexOf(x) + (k === "j" ? 1 : -1)),
          )
        ] ?? x,
      );
    else if (k === "r" || k === "n") compose(+(k === "n"));
    else if (k === "z") show("Snooze until");
    else if (k === "e") move(x.status ? 0 : 2);
    else return;
    return true;
  });
  return (
    <div id="support" data-thread={thread}>
      {rail && (
        <div className="rail pane">
          <div className="top">
            <b>Inbox</b>
            {icon(PanelLeft, "Collapse sidebar", () => left(false))}
            {icon(SquarePen, "New conversation", () =>
              show("New conversation"),
            )}
          </div>
          <div className="scroll">
            {queues.map((v, i) => {
              const Icon =
                [Mail, User, Users, CircleDot, Flag][i] ??
                (i < 9 ? Users : User);
              return (
                <div key={v}>
                  {(i === 5 || i === 9) && (
                    <div className="sub">{i === 5 ? "Teams" : "Teammates"}</div>
                  )}
                  <Button
                    className={"nav " + (v === scope ? "on" : "")}
                    variant="quiet"
                    onPress={() => {
                      choose(v);
                      open(0);
                      read(false);
                      search("");
                      if (innerWidth < 920) left(false);
                    }}
                  >
                    <Icon size={16} />
                    {v === "Mine" ? "Your inbox" : v}
                    <small className="push">
                      {filterMail(all, status, v, "", order).length}
                    </small>
                  </Button>
                </div>
              );
            })}
          </div>
          <div className="tail">
            <Avatar name={members[0]} />
            {members[0]}
            {icon(Keyboard, "Keyboard shortcuts", () =>
              show("Keyboard shortcuts"),
            )}
          </div>
        </div>
      )}
      <div className="pane queue">
        <div className="top">
          {!rail &&
            icon(PanelLeft, "Show sidebar", () => {
              left(true);
              if (innerWidth < 1120) right(false);
            })}
          {find ? (
            <input
              id="mailSearch"
              autoFocus
              aria-label="Search this inbox"
              placeholder="Search this inbox"
              value={q}
              onChange={(e) => {
                search(e.target.value);
                open(0);
              }}
            />
          ) : (
            <b className="ellipsis">
              {scope === "All" ? "All conversations" : scope}
            </b>
          )}
          <span className="push" />
          {icon(
            Search,
            "Search inbox",
            () => {
              look(!find);
              search("");
            },
            find,
          )}
          {!rail &&
            icon(SquarePen, "New conversation", () => show("New conversation"))}
        </div>
        <div className="filters">
          <Button
            variant="quiet"
            size="small"
            onPress={() => show("Conversation status")}
          >
            {statuses[status]} · {rows.length}
          </Button>
          {icon(ArrowUpDown, "Sort conversations", () =>
            show("Sort conversations"),
          )}
        </div>
        <div className="scroll cases">
          {rows.map((t) => (
            <button
              key={t.id}
              aria-label={t.name}
              className={
                "case " +
                (x === t ? "current " : "") +
                (t.unread ? "unread" : "")
              }
              onClick={() => select(t)}
            >
              <Avatar name={t.name} />
              <span className="summary">
                <span className="line">
                  <b>{t.name}</b>
                  {t.priority && <Flag size={13} />}
                  <small className="push">{age(t.time)}</small>
                </span>
                <span className="excerpt">{snippet(t)}</span>
                <small>
                  {t.company} · {teams[t.team]}
                </small>
              </span>
              {t.unread && <span className="pin" />}
            </button>
          ))}
          {!rows.length && <p>No conversations found</p>}
        </div>
      </div>
      {x && (
        <>
          <div className="pane thread">
            <div className="top">
              {thread &&
                icon(ChevronLeft, "All conversations", () => read(false))}
              <b className="ellipsis">{x.name}</b>
              <span className="push" />
              {icon(
                Flag,
                x.priority ? "Remove priority" : "Mark priority",
                () =>
                  save(
                    log(
                      { ...x, priority: !x.priority },
                      x.priority ? "Removed priority" : "Marked as priority",
                    ),
                  ),
                x.priority,
              )}
              {icon(Clock, "Snooze", () => show("Snooze until"))}
              <Button
                size="small"
                variant="secondary"
                onPress={() => move(x.status ? 0 : 2)}
              >
                <Check size={15} />
                {x.status ? "Reopen" : "Close"}
              </Button>
              {icon(PanelRight, "Conversation details", () => {
                right(!details);
                if (innerWidth < 1120) left(false);
              })}
            </div>
            <div className="flow" ref={flow}>
              {x.messages.map(([kind, text, time], i) => (
                <div key={i}>
                  {(!i ||
                    new Date(time).toDateString() !==
                      new Date(x.messages[i - 1][2]).toDateString()) && (
                    <div className="stamp date">
                      {new Date(time).toDateString() ===
                      new Date().toDateString()
                        ? "Today"
                        : new Date(time).toDateString()}
                    </div>
                  )}
                  {kind === 3 ? (
                    <div className="stamp">{text}</div>
                  ) : (
                    <div className={"message " + ["", "out", "note"][kind]}>
                      <Avatar name={kind ? members[0] : x.name} size="small" />
                      <div>
                        <div className="bubble">{text}</div>
                        <small className="line">
                          {kind === 2
                            ? "Internal note · You"
                            : kind
                              ? "You"
                              : x.name}{" "}
                          · {stamp(time)}
                        </small>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
            <div
              className={
                "composer " +
                (mode ? "note " : "") +
                (expanded ? "expanded" : "")
              }
            >
              <div className="line">
                {["Reply", "Note"].map((v, i) => (
                  <Button
                    key={v}
                    variant={mode === i ? "secondary" : "quiet"}
                    size="small"
                    onPress={() => compose(i)}
                  >
                    {v}
                  </Button>
                ))}
                <small className="push">
                  {mode ? "Team only" : "Simulated"}
                </small>
                {icon(Maximize2, "Expand composer", () => expand(!expanded))}
              </div>
              <textarea
                ref={input}
                aria-label="Message"
                placeholder={
                  mode
                    ? "Leave an internal note"
                    : "Reply to " + x.name.split(" ")[0] + "…"
                }
                value={x.draft[mode]}
                onChange={(e) => save(draft(x, mode, e.target.value))}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
                    e.preventDefault();
                    submit();
                  }
                  if (e.key === "Escape") {
                    e.preventDefault();
                    expand(false);
                    input.current?.blur();
                  }
                }}
              />
              <div className="line">
                {icon(Zap, "Insert macro", () => show("Insert macro"))}
                {icon(BookOpen, "Insert help article", () =>
                  show("Insert help article"),
                )}
                {icon(AtSign, "Mention teammate", () =>
                  show("Mention teammate"),
                )}
                <span className="push" />
                {mode === 0 && (
                  <Button
                    size="small"
                    variant="quiet"
                    disabled={!x.draft[mode].trim()}
                    onPress={() => submit(true)}
                  >
                    Send and close
                  </Button>
                )}
                <Button
                  size="small"
                  disabled={!x.draft[mode].trim()}
                  onPress={() => submit()}
                >
                  {mode ? "Add note" : "Send"}
                </Button>
              </div>
            </div>
          </div>
          {details && (
            <div className="pane details">
              <div className="top">
                <b>Details</b>
                <span className="push" />
                {icon(PanelRight, "Hide details", () => right(false))}
              </div>
              <div className="scroll">
                <details open className="block">
                  <summary>Conversation #{x.id}</summary>
                  <div className="info">
                    <Select
                      label="Assignee"
                      options={members}
                      value={members[x.owner]}
                      onChange={(v) =>
                        save(
                          log(
                            { ...x, owner: members.indexOf(v) },
                            "Assigned to " + v,
                          ),
                        )
                      }
                    />
                    <Select
                      label="Team"
                      options={teams}
                      value={teams[x.team]}
                      onChange={(v) =>
                        save(
                          log(
                            { ...x, team: teams.indexOf(v) },
                            "Moved to " + v,
                          ),
                        )
                      }
                    />
                    <Select
                      label="Status"
                      options={statuses}
                      value={statuses[x.status]}
                      onChange={(v) =>
                        v === "Snoozed"
                          ? show("Snooze until")
                          : move(statuses.indexOf(v))
                      }
                    />
                  </div>
                </details>
                <details open className="block">
                  <summary>Contact</summary>
                  <div className="info">
                    <div className="line">
                      <Avatar name={x.name} />
                      {x.name}
                      {icon(SquarePen, "Edit contact", () =>
                        show("Edit contact"),
                      )}
                    </div>
                    <small>{x.email}</small>
                    <span>
                      {x.company} · {x.city}
                    </span>
                    <Select
                      label="Plan"
                      value={x.plan}
                      options={["Starter", "Pro", "Business"]}
                      onChange={(v) =>
                        save(log({ ...x, plan: v }, "Plan updated to " + v))
                      }
                    />
                  </div>
                </details>
                <details open className="block">
                  <summary>Tags</summary>
                  {x.tags.map((t) => (
                    <Button
                      key={t}
                      aria-label={`Remove tag ${t}`}
                      variant="secondary"
                      size="small"
                      onPress={() =>
                        save({ ...x, tags: x.tags.filter((a) => a !== t) })
                      }
                    >
                      {t} <X size={14} />
                    </Button>
                  ))}
                  {icon(Plus, "Add tag", () => show("Add tag"))}
                </details>
              </div>
            </div>
          )}
        </>
      )}
      {before && (
        <div className="mailUndo">
          Status updated
          <Button
            variant="quiet"
            onPress={() => {
              const latest = all.find((t) => t.id === before.id)!;
              save(
                log(
                  { ...latest, status: before.status, until: before.until },
                  "Restored previous status",
                ),
              );
              tab(before.status);
              choose(before.scope);
              search(before.q);
              look(before.find);
              read(before.thread);
              sort(before.order);
              if (innerWidth < 920) {
                right(false);
                left(false);
              }
              open(before.id);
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
      {sheet && (
        <Dialog title={sheet} onClose={close}>
          <Stack>
            {sheet === "Keyboard shortcuts" ? (
              <p>
                / Search · J / K Next or previous · R Reply · N Internal note ·
                Z Snooze · E Close or reopen · ⌘ / Ctrl + Enter Send
              </p>
            ) : sheet === "New conversation" || sheet === "Edit contact" ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const f = new FormData(e.currentTarget),
                    name = String(f.get("name")).trim(),
                    email = String(f.get("email")),
                    company = String(f.get("company")),
                    city = String(f.get("city")),
                    body = String(f.get("text")).trim();
                  if (!name || !body) return;
                  if (sheet === "Edit contact")
                    save({ ...x, name, email, company, city });
                  else {
                    const t = log(
                      {
                        ...seedInbox()[0],
                        id: Math.max(...all.map((t) => t.id)) + 1,
                        name,
                        email,
                        company,
                        city,
                        tags: [],
                        messages: [],
                      },
                      body,
                      1,
                    );
                    set([t, ...all]);
                    choose("All");
                    tab(0);
                    search("");
                    open(t.id);
                    read(true);
                    reply(0);
                  }
                  close();
                }}
              >
                <Stack>
                  {(["name", "email", "company", "city"] as const).map((k) => (
                    <Field
                      key={k}
                      name={k}
                      required={k === "name" || k === "email"}
                      type={k === "email" ? "email" : "text"}
                      label={k[0].toUpperCase() + k.slice(1)}
                      defaultValue={sheet === "Edit contact" ? x[k] : ""}
                    />
                  ))}
                  {sheet === "New conversation" && (
                    <Field name="text" label="First message" required />
                  )}
                  <Button type="submit">
                    {sheet === "New conversation"
                      ? "Start conversation"
                      : "Save"}
                  </Button>
                </Stack>
              </form>
            ) : sheet === "Add tag" ? (
              <>
                <Field
                  label="Tag"
                  maxLength={24}
                  value={tag}
                  onChange={(e) => label(e.target.value)}
                />
                <Button
                  disabled={!tag.trim()}
                  onPress={() => {
                    save({ ...x, tags: [...new Set([...x.tags, tag.trim()])] });
                    label("");
                    close();
                  }}
                >
                  Add
                </Button>
              </>
            ) : sheet === "Snooze until" ? (
              <>
                {[
                  "In 30 minutes",
                  "In 2 hours",
                  "Tomorrow at 9 AM",
                  "In one week",
                ].map((v, i) => (
                  <Button
                    key={v}
                    variant="quiet"
                    onPress={() => {
                      const tomorrow = new Date();
                      tomorrow.setDate(tomorrow.getDate() + 1);
                      tomorrow.setHours(9, 0, 0, 0);
                      move(
                        1,
                        i === 2
                          ? +tomorrow
                          : Date.now() + [30, 120, 0, 10080][i] * 60000,
                      );
                    }}
                  >
                    {v}
                  </Button>
                ))}
                <Field
                  type="datetime-local"
                  label="Custom date and time"
                  value={date}
                  onChange={(e) => when(e.target.value)}
                />
                <Button
                  disabled={!(Date.parse(date) > Date.now())}
                  onPress={() => move(1, Date.parse(date))}
                >
                  Snooze
                </Button>
              </>
            ) : sheet === "Conversation status" ||
              sheet === "Sort conversations" ? (
              (sheet === "Conversation status" ? statuses : orders).map(
                (v, i) => (
                  <Button
                    key={v}
                    variant="quiet"
                    onPress={() => {
                      if (sheet === "Conversation status") {
                        tab(i);
                        open(0);
                        read(false);
                      } else sort(i);
                      close();
                    }}
                  >
                    {v}
                  </Button>
                ),
              )
            ) : (
              (sheet === "Insert macro"
                ? snippets
                : sheet === "Insert help article"
                  ? articles
                  : members.slice(1, 4).map((v) => [v, "@" + v + " "])
              ).map(([v, text]) => (
                <Button
                  variant="quiet"
                  key={v}
                  onPress={() => {
                    const m = sheet === "Mention teammate" ? 1 : mode;
                    save(draft(x, m, x.draft[m] + text));
                    close();
                    compose(m);
                  }}
                >
                  {v}
                </Button>
              ))
            )}
          </Stack>
        </Dialog>
      )}
    </div>
  );
}
