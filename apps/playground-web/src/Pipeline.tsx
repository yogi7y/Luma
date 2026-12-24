import { pipelineColors } from "@luma/core";
import { createElement, useState, type CSSProperties } from "react";
import {
  Table,
  Avatar,
  Button,
  Canvas,
  Checkbox,
  Dialog,
  Confirmation,
  Dropdown,
  Field,
  CurrencyField,
  Stack,
  Row,
} from "@luma/web";
import {
  Layers,
  Trash2,
  Triangle,
  Flower2,
  Aperture,
  Zap,
  Box,
  Globe,
  Feather,
  AudioLines,
  Orbit,
  Mountain,
  Blocks,
  Diamond,
  Sparkles,
  Leaf,
  Hexagon,
  Rocket,
  Cloud,
  PanelLeft,
  Search,
  ListChecks,
  StickyNote,
  Columns3,
  Star,
  Building2,
  Users,
  Handshake,
  Table2,
  ListFilter,
  ArrowUpDown,
  Plus,
  SlidersHorizontal,
  UserRound,
  CircleCheck,
  Type,
  CircleDashed,
  Banknote,
  CalendarDays,
  Mail,
  Activity,
} from "lucide-react";
import {
  pipeline,
  fresh,
  valid,
  update,
  activity,
  matches,
  total,
  owners,
  stages,
  date,
  money,
  textFields,
  attributes,
  type Deal,
} from "../../playground-native/deals";
import { useKeys, useWorkspace } from "./useWorkspace";
import "./Pipeline.css";
const marks = [
  Layers,
  Triangle,
  Flower2,
  Aperture,
  Zap,
  Box,
  Globe,
  Feather,
  AudioLines,
  Orbit,
  Mountain,
  Blocks,
  Diamond,
  Sparkles,
  Leaf,
  Hexagon,
  Rocket,
  Cloud,
];
const fieldIcons = {
  co: Building2,
  title: Type,
  stage: CircleDashed,
  value: Banknote,
  owner: UserRound,
  due: CalendarDays,
  person: Users,
  email: Mail,
  age: Activity,
};
const columns = {
  co: "Company",
  stage: "Stage",
  value: "Deal value",
  owner: "Owner",
  due: "Close date",
  person: "Contact",
  age: "Last interaction",
  title: "Deal name",
  email: "Email",
};
type Key = keyof typeof columns;
const keys = Object.keys(columns) as Key[];
function tone(i: number) {
  return {
    "--c":
      "var(--" +
      ["brand", "info", "warn", "accent", "good", "danger"][i % 6] +
      ")",
  } as CSSProperties;
}
function logo(d: Deal) {
  const Icon = marks[(d.id - 1) % marks.length];
  return (
    <span className="mark" style={tone(d.id)}>
      <Icon size={15} />
    </span>
  );
}
function phase(i: number) {
  return (
    <span
      className="phase"
      style={{ "--c": pipelineColors[i] } as CSSProperties}
    >
      <i />
      {stages[i]}
    </span>
  );
}
export function Pipeline() {
  const [model, set] = useWorkspace("pipeline", pipeline),
    { rows, stars } = model;
  const [page, choose] = useState("Deals"),
    [side, toggle] = useState(() => innerWidth >= 800),
    [board, layout] = useState(false),
    [query, search] = useState(""),
    [stage, filter] = useState(-1),
    [owner, assign] = useState(-1),
    [order, sort] = useState<Key>(),
    [direction, flip] = useState(1),
    [selected, select] = useState<number[]>([]),
    [hidden, hide] = useState<Key[]>([]),
    [panel, show] = useState(""),
    [id, open] = useState(0),
    [draft, edit] = useState<Deal>(),
    [note, write] = useState(""),
    [kind, log] = useState("Note");
  const [deleting, confirmDelete] = useState(false);
  const record = rows.find((d) => d.id === id);
  const list = rows
    .filter((d) => matches(d, query, stage, owner))
    .sort((a, b) =>
      !order
        ? 0
        : direction *
          String(a[order]).localeCompare(String(b[order]), "en", {
            numeric: true,
          }),
    );
  const logs = ["Tasks", "Notes"].includes(page);
  const visible = keys
    .filter((k) => !hidden.includes(k))
    .sort((a, b) =>
      page === "People"
        ? Number(b === "person") - Number(a === "person")
        : page === "Companies"
          ? Number(["co", "person", "email"].includes(b)) -
            Number(["co", "person", "email"].includes(a))
          : 0,
    );
  function clear() {
    search("");
    filter(-1);
    assign(-1);
    select([]);
  }
  function go(name: string) {
    clear();
    choose(name);
    layout(false);
    if (innerWidth < 800) toggle(false);
  }
  function change(ids: number[], patch: Partial<Deal>) {
    set({
      ...model,
      rows: rows.map((d) => (ids.includes(d.id) ? update(d, patch) : d)),
    });
    select([]);
    show("");
  }
  function inspect(d: Deal) {
    open(d.id);
    write("");
    show("");
    log("Note");
  }
  function star(d: Deal) {
    set({
      ...model,
      stars: stars.includes(d.id)
        ? stars.filter((x) => x !== d.id)
        : [...stars, d.id],
    });
  }
  function reorder(k: Key) {
    flip(k === order ? -direction : 1);
    sort(k);
  }
  useKeys((key) => {
    if (key === "/" || key === "mod+k") {
      show("Search records");
      return true;
    }
  });
  function nav(name: string, Icon: typeof Search, onPress = () => go(name)) {
    return (
      <Button
        className={"nav" + (page === name ? " on" : "")}
        key={name}
        onPress={onPress}
      >
        <Icon size={17} />
        {name}
        {name === "Tasks" && (
          <small className="push">
            {
              rows
                .flatMap((d) => d.log)
                .filter((l) => l.type === "Task" && !l.done).length
            }
          </small>
        )}
        {name === "Search" && <small className="push">⌘ K</small>}
      </Button>
    );
  }
  function cell(d: Deal, k: Key) {
    switch (k) {
      case "co":
        return (
          <div>
            {logo(d)}
            {d.co}
          </div>
        );
      case "owner":
        return (
          <Button
            onPress={() => {
              select([d.id]);
              show("Owner");
            }}
          >
            <Avatar size="small" name={owners[d.owner]} />
            {owners[d.owner]}
          </Button>
        );
      case "stage":
        return (
          <Button
            onPress={() => {
              select([d.id]);
              show("Stage");
            }}
          >
            {phase(d.stage)}
          </Button>
        );
      case "value":
        return money(d.value);
      case "due":
        return date(d.due);
      case "age":
        return (
          <>
            <span className="meter" aria-hidden>
              {[0, 1, 2, 3].map((i) => (
                <i
                  key={i}
                  style={{
                    background:
                      i < 4 - Math.min(3, Math.floor(d.age / 2))
                        ? "var(--success)"
                        : "var(--edge)",
                  }}
                />
              ))}
            </span>
            {d.age === 0
              ? "Today"
              : d.age === 1
                ? "Yesterday"
                : d.age + " days ago"}
          </>
        );
      case "person":
        return (
          <div className="flex">
            <Avatar size="small" name={d.person} />
            {d.person}
          </div>
        );
      default:
        return d[k];
    }
  }
  function history(d: Deal) {
    return d.log.map((l, i) =>
      !record && page !== l.type + "s" ? null : (
        <div key={i} className="sales-note">
          <small>
            {l.type} · {l.when}
          </small>
          {l.type === "Task" ? (
            <Checkbox
              label={l.text}
              checked={!!l.done}
              onChange={(done) =>
                change([d.id], {
                  log: d.log.map((x) => (x === l ? { ...x, done } : x)),
                })
              }
            />
          ) : (
            <p>{l.text}</p>
          )}
        </div>
      ),
    );
  }
  return (
    <>
      <div id="sales">
        {side && (
          <aside className="side">
            <div className="company">
              <Layers size={20} />
              Northstar
              <Button
                className="push"
                aria-label="Hide sidebar"
                onPress={() => toggle(false)}
              >
                <PanelLeft size={16} />
              </Button>
            </div>
            {nav("Search", Search, () => show("Search records"))}
            {nav("Tasks", ListChecks)}
            {nav("Notes", StickyNote)}
            <div className="heading">Favorites</div>
            {nav("Sales pipeline", Columns3, () => {
              go("Deals");
              layout(true);
            })}
            {rows
              .filter((d) => stars.includes(d.id))
              .map((d) => (
                <Button key={d.id} className="nav" onPress={() => inspect(d)}>
                  {logo(d)}
                  {d.co}
                </Button>
              ))}
            <div className="heading">Records</div>
            {nav("Companies", Building2)}
            {nav("People", Users)}
            {nav("Deals", Handshake)}
            <div className="heading">Saved views</div>
            {nav("My deals", UserRound, () => {
              go("Deals");
              assign(0);
            })}
            {nav("Closed won", CircleCheck, () => {
              go("Deals");
              filter(4);
            })}
            <div className="bottom">
              <Avatar name={owners[0]} />
              <div>
                {owners[0]}
                <small>Workspace admin</small>
              </div>
            </div>
          </aside>
        )}
        <div className="main">
          <div className="bar">
            {!side && (
              <Button aria-label="Show sidebar" onPress={() => toggle(true)}>
                <PanelLeft size={17} />
              </Button>
            )}
            <Handshake size={19} />
            <h1 tabIndex={-1}>{page}</h1>
            <small>
              {logs ? "Across all deals" : list.length + " records"}
            </small>
            <Button
              className="push"
              aria-label="Search records"
              onPress={() => show("Search records")}
            >
              <Search size={17} />
            </Button>
            <Button
              className="solid"
              onPress={() => (logs ? show("Select deal") : edit(fresh()))}
            >
              <Plus size={16} />
              {logs ? "Add " + page.slice(0, -1).toLowerCase() : "Add deal"}
            </Button>
          </div>
          {!logs && (
            <div className="bar tool">
              <Button
                aria-label={board ? "Table layout" : "Board layout"}
                onPress={() => {
                  layout(!board);
                  select([]);
                }}
              >
                {board ? <Columns3 size={16} /> : <Table2 size={16} />}
                {board ? "Sales pipeline" : "All " + page.toLowerCase()}
              </Button>
              <Button onPress={() => show("Filter")}>
                <ListFilter size={16} />
                Filter
              </Button>
              <Button onPress={() => show("Sort")}>
                <ArrowUpDown size={16} />
                {order ? columns[order] : "Sort"}
              </Button>
              {(query || owner >= 0 || stage >= 0) && (
                <Button onPress={clear}>Clear filters</Button>
              )}
              <Button
                className="push border"
                onPress={() => show("View settings")}
              >
                <SlidersHorizontal size={16} />
                View settings
              </Button>
            </div>
          )}
          {!!selected.length && (
            <div className="bar">
              {selected.length} selected
              <Button onPress={() => show("Stage")}>Change stage</Button>
              <Button onPress={() => show("Owner")}>Assign owner</Button>
              <Button onPress={() => select([])}>Clear</Button>
            </div>
          )}
          <div className="scroll">
            {!list.length ? (
              <div className="empty">
                No matching records
                <Button onPress={clear}>Clear search and filters</Button>
              </div>
            ) : logs ? (
              list
                .filter((d) => d.log.some((l) => l.type + "s" === page))
                .map((d) => (
                  <div key={d.id} className="sales-log">
                    <Button onPress={() => inspect(d)}>
                      {logo(d)}
                      {d.co}
                    </Button>
                    {history(d)}
                  </div>
                ))
            ) : board ? (
              <div className="board">
                {stages.map((name, i) => {
                  const deals = list.filter((d) => d.stage === i);
                  return (
                    <div
                      key={name}
                      className="column"
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={(e) => {
                        e.preventDefault();
                        change(
                          [
                            Number(
                              e.dataTransfer.getData("application/x-deal"),
                            ),
                          ],
                          { stage: i },
                        );
                      }}
                    >
                      <div className="full">
                        {phase(i)}
                        {deals.length}
                        <Button
                          className="push"
                          aria-label={"Add to " + name}
                          onPress={() => edit(fresh(i))}
                        >
                          <Plus size={16} />
                        </Button>
                      </div>
                      <small>{total(deals)}</small>
                      {deals.map((d) => (
                        <Button
                          className="card"
                          draggable
                          onDragStart={(e) =>
                            e.dataTransfer.setData(
                              "application/x-deal",
                              String(d.id),
                            )
                          }
                          key={d.id}
                          onPress={() => inspect(d)}
                        >
                          <div className="full">
                            {logo(d)}
                            <strong>{d.co}</strong>
                          </div>
                          {d.title}
                          <div className="full">
                            {money(d.value)}
                            <Avatar name={owners[d.owner]} size="small" />
                          </div>
                          <small>{date(d.due)}</small>
                        </Button>
                      ))}
                    </div>
                  );
                })}
              </div>
            ) : (
              <Table aria-label={page}>
                <thead>
                  <tr>
                    <th>
                      <Checkbox
                        label="Select all"
                        checked={list.every((d) => selected.includes(d.id))}
                        indeterminate={
                          selected.length > 0 && selected.length < list.length
                        }
                        onChange={(v) => select(v ? list.map((d) => d.id) : [])}
                      />
                    </th>
                    {visible.map((k) => (
                      <th
                        key={k}
                        aria-sort={
                          order === k
                            ? direction === 1
                              ? "ascending"
                              : "descending"
                            : "none"
                        }
                      >
                        <Button onPress={() => reorder(k)}>
                          {createElement(fieldIcons[k], { size: 15 })}
                          {columns[k]}
                          {order === k && (direction === 1 ? " ↑" : " ↓")}
                        </Button>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {list.map((d) => (
                    <tr
                      tabIndex={0}
                      key={d.id}
                      className={selected.includes(d.id) ? "chosen" : ""}
                      onClick={(e) => {
                        if (
                          !(e.target as HTMLElement).closest(
                            "label,button,input",
                          )
                        )
                          inspect(d);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && e.target === e.currentTarget)
                          inspect(d);
                      }}
                    >
                      <td>
                        <Checkbox
                          label={"Select " + d.co}
                          checked={selected.includes(d.id)}
                          onChange={(v) =>
                            select(
                              v
                                ? [...selected, d.id]
                                : selected.filter((i) => i !== d.id),
                            )
                          }
                        />
                      </td>
                      {visible.map((k) => (
                        <td key={k}>{cell(d, k)}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </Table>
            )}
          </div>
          <div className="bar foot">
            {list.length} records · {total(list)}
          </div>
        </div>
      </div>
      {panel && (
        <Dialog title={panel} onClose={() => show("")}>
          <Stack>
            {panel === "Filter" ? (
              <>
                <Dropdown
                  label="Owner"
                  value={owners[owner] ?? null}
                  options={owners}
                  onChange={(v) => {
                    assign(v ? owners.indexOf(v) : -1);
                    select([]);
                  }}
                />
                <Dropdown
                  label="Stage"
                  options={stages}
                  value={stages[stage] ?? null}
                  onChange={(v) => {
                    filter(v ? stages.indexOf(v) : -1);
                    select([]);
                  }}
                />
                <Button onPress={() => show("")}>Apply</Button>
              </>
            ) : panel === "Sort" ? (
              keys.map((k) => (
                <Button
                  key={k}
                  variant="quiet"
                  onPress={() => {
                    reorder(k);
                    show("");
                  }}
                >
                  {columns[k]}
                </Button>
              ))
            ) : panel === "View settings" ? (
              keys.map((k) => (
                <Checkbox
                  key={k}
                  label={columns[k]}
                  checked={!hidden.includes(k)}
                  disabled={visible.length === 1 && visible[0] === k}
                  onChange={(v) =>
                    hide(v ? hidden.filter((x) => x !== k) : [...hidden, k])
                  }
                />
              ))
            ) : panel === "Search records" || panel === "Select deal" ? (
              <>
                <Field
                  label="Search companies, deals or contacts"
                  value={query}
                  onChange={(e) => {
                    search(e.target.value);
                    select([]);
                  }}
                />
                {list.map((d) => (
                  <Button
                    variant="quiet"
                    key={d.id}
                    onPress={() => {
                      inspect(d);
                      if (page === "Tasks") log("Task");
                    }}
                  >
                    {d.co} · {d.title}
                  </Button>
                ))}
                {!list.length && <p>No matching records</p>}
              </>
            ) : (
              (panel === "Stage" ? stages : owners).map((name, i) => (
                <Button
                  variant="quiet"
                  key={name}
                  onPress={() => change(selected, { [panel.toLowerCase()]: i })}
                >
                  {name}
                </Button>
              ))
            )}
          </Stack>
        </Dialog>
      )}
      {record && (
        <Canvas
          title={record.co}
          onClose={() => {
            confirmDelete(false);
            open(0);
          }}
        >
          <Stack>
            <Row>
              <Button
                variant="quiet"
                aria-label={stars.includes(id) ? "Unstar" : "Star"}
                onPress={() => star(record)}
              >
                <Star
                  size={18}
                  fill={stars.includes(id) ? "currentColor" : "none"}
                />
              </Button>
              <Button onPress={() => edit(record)}>Edit</Button>
              <Button
                variant="destructive"
                aria-label="Delete deal"
                onPress={() => confirmDelete(true)}
              >
                <Trash2 size={17} />
              </Button>
            </Row>
            <h2>{money(record.value)}</h2>
            <p>{record.title}</p>
            {attributes.map((k) => {
              const options = k === "stage" ? stages : owners;
              return (
                <Dropdown
                  key={k}
                  label={columns[k]}
                  clearable={false}
                  options={options}
                  value={options[record[k]]}
                  onChange={(v) =>
                    v && change([id], { [k]: options.indexOf(v) })
                  }
                />
              );
            })}
            <p>Close date · {date(record.due)}</p>
            <strong>{record.person}</strong>
            {record.email}
            <h3>Activity</h3>
            {history(record)}
            <Dropdown
              label="Activity type"
              clearable={false}
              options={["Note", "Task"]}
              value={kind}
              onChange={(v) => v && log(v)}
            />
            <Field
              label={kind}
              value={note}
              onChange={(e) => write(e.target.value)}
            />
            <Button
              disabled={!note.trim()}
              onPress={() => {
                change([id], activity(record, note.trim(), kind));
                write("");
              }}
            >
              Add {kind.toLowerCase()}
            </Button>
          </Stack>
        </Canvas>
      )}
      {record && deleting && (
        <Confirmation
          destructive
          title="Delete this record and activity?"
          confirmLabel="Delete record"
          onClose={() => confirmDelete(false)}
          onConfirm={() => {
            set({
              ...model,
              rows: rows.filter((d) => d.id !== id),
              stars: stars.filter((x) => x !== id),
            });
            select([]);
            open(0);
            confirmDelete(false);
            write("");
          }}
        >
          {record.co} · {record.title}
        </Confirmation>
      )}
      {draft && (
        <Dialog
          title={draft.id ? "Edit deal" : "New deal"}
          onClose={() => edit(undefined)}
        >
          <Stack>
            {(Object.keys(textFields) as (keyof typeof textFields)[]).map(
              (k) => (
                <Field
                  key={k}
                  type={k === "due" ? "date" : k === "email" ? "email" : "text"}
                  label={textFields[k]}
                  value={draft[k]}
                  onChange={(e) => edit({ ...draft, [k]: e.target.value })}
                />
              ),
            )}
            <CurrencyField
              label="Value (₹)"
              value={String(draft.value)}
              onChange={(v) => edit({ ...draft, value: Number(v) || 0 })}
            />
            {attributes.map((k) => {
              const options = k === "owner" ? owners : stages;
              return (
                <Dropdown
                  key={k}
                  options={options}
                  clearable={false}
                  label={columns[k]}
                  value={options[draft[k]]}
                  onChange={(v) =>
                    v && edit({ ...draft, [k]: options.indexOf(v) })
                  }
                />
              );
            })}
            <Button
              disabled={!valid(draft)}
              onPress={() => {
                const d = draft.id
                  ? draft
                  : { ...draft, id: Math.max(0, ...rows.map((v) => v.id)) + 1 };
                if (draft.id) change([d.id], d);
                else set({ ...model, rows: [d, ...rows] });
                edit(undefined);
                clear();
                inspect(d);
              }}
            >
              {draft.id ? "Save changes" : "Create deal"}
            </Button>
          </Stack>
        </Dialog>
      )}
    </>
  );
}
