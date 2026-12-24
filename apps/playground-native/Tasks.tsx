import React, { useState } from "react";
import { View, Pressable, ScrollView } from "react-native";
import {
  ProgressRing,
  Button,
  Text,
  Stack,
  Tabs,
  Field,
  Dropdown,
  useColors,
  corners,
} from "@luma/native";
import {
  CalendarDays,
  CalendarRange,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Plus,
  SlidersHorizontal,
  Circle,
  CheckCircle,
} from "lucide-react-native";
import { Sheet, Tool, row, useWorkspace } from "./Workspace";
const seed: [string, number, string, number, number, boolean?][] = [
  ["Send the revised estimate to Leena", -1, "", 1, 0],
  ["Review the packaging proofs", 0, "09:30", 0, 0],
  ["Call the framing studio", 0, "11:00", 2, 1],
  ["Share the shortlist with Nikhil", 0, "14:00", 1, 2],
  ["Schedule next week’s newsletter", 0, "16:30", 0, 1],
  ["Pick up the film scans", 0, "", 2, 3],
  ["Order a new desk lamp", 0, "", 3, 3],
  ["Back up yesterday’s photographs", 0, "08:00", 0, 3, true],
  ["Approve the print invoice", 0, "08:30", 1, 1, true],
  ["Gallery walk with Anika", 1, "10:30", 0, 0],
  ["Collect the repaired lens", 1, "", 2, 2],
  ["Send final artwork to the printer", 2, "", 0, 1],
  ["Book a train to Pune", 3, "", 2, 2],
  ["Check the lighting plan", 5, "", 0, 1],
];
const projects = ["Studio launch", "Client work", "Personal", "Home"],
  priorities = ["Priority 1", "Priority 2", "Priority 3", "Priority 4"];
function initial() {
  return seed.map(([title, day, time, project, p, done = false], id) => ({
    title,
    day,
    time,
    project,
    p,
    done,
    id,
  }));
}
type Task = ReturnType<typeof initial>[number];
function date(day: number) {
  const d = new Date();
  d.setDate(d.getDate() + day);
  return d;
}
const long = (day: number) =>
  date(day).toLocaleDateString("en-US", {
    weekday: "long",
    month: "short",
    day: "numeric",
  });
export function Tasks({ back }: { back: () => void }) {
  const c = useColors(),
    [tasks, set] = useWorkspace("tasks", initial),
    [tab, nav] = useState("Today"),
    [day, select] = useState(0),
    [draft, edit] = useState<Task>(),
    [filter, apply] = useState({ p: -1, project: -1 }),
    [options, pick] = useState<typeof filter>(),
    [hidden, fold] = useState<string[]>([]),
    [before, undo] = useState<Task[]>();
  const list = React.useRef<React.ElementRef<typeof ScrollView>>(null);
  const [reveal, requestReveal] = useState<{ id: number; version: number }>();
  const lastReveal = React.useRef(0);
  const offsets = React.useRef(new Map<string, number>());
  const scope = tasks.filter(
    (t) =>
      (filter.p < 0 || filter.p === t.p) &&
      (filter.project < 0 || filter.project === t.project) &&
      (tab === "Completed"
        ? t.done
        : tab === "Upcoming"
          ? t.day > 0
          : t.day === day || (!day && t.day < 0)),
  );
  const groups = new Map<string, Task[]>();
  for (const t of scope
    .filter((t) => t.done === (tab === "Completed"))
    .sort(
      (a, b) => a.day - b.day || (a.time || "99").localeCompare(b.time || "99"),
    )) {
    const name =
      tab !== "Today"
        ? long(t.day)
        : t.day < 0
          ? "Overdue"
          : !t.time
            ? "Anytime"
            : t.time < "12"
              ? "Morning"
              : t.time < "18"
                ? "Afternoon"
                : "Evening";
    groups.set(name, [...(groups.get(name) ?? []), t]);
  }
  const days = [
    "Yesterday",
    "Today",
    "Tomorrow",
    ...Array.from({ length: 12 }, (_, i) => long(i + 2)),
  ];
  function close() {
    edit(undefined);
    pick(undefined);
  }
  function change(next: Task[]) {
    undo(tasks);
    set(next);
    close();
  }
  function save(t: Task) {
    const id = t.id < 0 ? Math.max(0, ...tasks.map((v) => v.id)) + 1 : t.id;
    change(
      t.id < 0
        ? [...tasks, { ...t, id }]
        : tasks.map((v) => (v.id === t.id ? t : v)),
    );
    apply({
      p: filter.p === t.p ? t.p : -1,
      project: filter.project === t.project ? t.project : -1,
    });
    requestReveal({ id, version: (reveal?.version ?? 0) + 1 });
    fold([]);
    nav(t.done ? "Completed" : t.day > 6 ? "Upcoming" : "Today");
    select(Math.max(0, Math.min(6, t.day)));
  }
  const selected = options ?? draft;
  return (
    <Stack style={{ flex: 1, paddingTop: 8 }}>
      <View style={{ ...row, paddingHorizontal: 12 }}>
        <View style={{ ...row, width: 108, gap: 2 }}>
          <Tool icon={ChevronLeft} label="Back" onPress={back} />
          {tab !== "Completed" && (
            <View style={{ ...row, gap: 4 }}>
              <ProgressRing
                value={scope.filter((t) => t.done).length}
                total={scope.length}
                label="Completed tasks"
              />
              <Text kind="label-md">
                {scope.filter((t) => t.done).length}/{scope.length}
              </Text>
            </View>
          )}
        </View>
        <Stack gap={2} style={{ flex: 1 }}>
          <Text kind="caption" style={{ color: c.mute, textAlign: "center" }}>
            {tab === "Today" ? long(day) : "My tasks"}
          </Text>
          <Text
            kind="heading-lg"
            accessibilityRole="header"
            style={{ textAlign: "center" }}
          >
            {tab === "Today" && day
              ? day === 1
                ? "Tomorrow"
                : date(day).toLocaleDateString("en-US", { weekday: "long" })
              : tab}
          </Text>
        </Stack>
        <View style={{ ...row, width: 108, justifyContent: "flex-end" }}>
          <Tool
            selected={filter.p !== -1 || filter.project !== -1}
            label="Filter tasks"
            icon={SlidersHorizontal}
            onPress={() => pick(filter)}
          />
          <Tool
            primary
            label="Add task"
            icon={Plus}
            onPress={() =>
              edit({
                id: -1,
                done: false,
                day: tab === "Upcoming" ? 1 : day,
                project: Math.max(filter.project, 0),
                time: "",
                title: "",
                p: filter.p < 0 ? 3 : filter.p,
              })
            }
          />
        </View>
      </View>
      {tab === "Today" && (
        <View style={{ ...row, gap: 4, paddingHorizontal: 16 }}>
          {Array.from({ length: 7 }, (_, i) => (
            <Pressable
              key={i}
              accessibilityRole="button"
              accessibilityLabel={long(i)}
              accessibilityState={{ selected: i === day }}
              onPress={() => {
                select(i);
                fold([]);
              }}
              style={{
                ...corners(16),
                minWidth: 42,
                flexGrow: 1,
                alignItems: "center",
                paddingVertical: 10,
                backgroundColor: day === i ? c["background-selected"] : c.paper,
              }}
            >
              <Text kind="caption">
                {date(i).toLocaleDateString("en-US", { weekday: "short" })}
              </Text>
              <Text kind="label-lg">{date(i).getDate()}</Text>
            </Pressable>
          ))}
        </View>
      )}
      <ScrollView
        ref={list}
        key={reveal?.version}
        contentContainerStyle={{ paddingHorizontal: 22, paddingBottom: 40 }}
      >
        {Array.from(groups, ([name, items]) => {
          const open = !hidden.includes(name),
            Icon = open ? ChevronDown : ChevronRight;
          return (
            <View
              key={name}
              onLayout={(e) =>
                offsets.current.set(name, e.nativeEvent.layout.y)
              }
            >
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ expanded: open }}
                onPress={() =>
                  fold(
                    open ? [...hidden, name] : hidden.filter((v) => v !== name),
                  )
                }
                style={{ ...row, minHeight: 48 }}
              >
                <Text
                  kind="label-lg"
                  style={{ color: name === "Overdue" ? c.danger : c.ink }}
                >
                  {name}
                </Text>
                <Text kind="caption">{items.length}</Text>
                <Icon color={c.mute} size={16} />
              </Pressable>
              {open &&
                items.map((t) => {
                  const Mark = t.done ? CheckCircle : Circle;
                  return (
                    <View
                      key={t.id}
                      onLayout={
                        reveal?.id === t.id
                          ? (e) => {
                              if (lastReveal.current === reveal.version) return;
                              lastReveal.current = reveal.version;
                              const y = e.nativeEvent.layout.y;
                              requestAnimationFrame(() => {
                                list.current?.scrollTo({
                                  y: Math.max(
                                    0,
                                    (offsets.current.get(name) ?? 0) + y - 56,
                                  ),
                                  animated: false,
                                });
                              });
                            }
                          : undefined
                      }
                      style={{
                        ...row,
                        borderBottomWidth: 1,
                        borderColor: c.edge,
                      }}
                    >
                      <Pressable
                        accessibilityRole="checkbox"
                        accessibilityState={{ checked: t.done }}
                        accessibilityLabel={
                          (t.done ? "Reopen " : "Complete ") + t.title
                        }
                        onPress={() =>
                          change(
                            tasks.map((v) =>
                              t === v ? { ...v, done: !v.done } : v,
                            ),
                          )
                        }
                        style={{ paddingVertical: 14, paddingRight: 8 }}
                      >
                        <Mark
                          size={23}
                          color={[c.brand, c.warn, c.info, c.line][t.p]}
                        />
                      </Pressable>
                      <Pressable
                        accessibilityRole="button"
                        onPress={() => edit(t)}
                        style={{ flex: 1, paddingVertical: 14, gap: 5 }}
                      >
                        <Text
                          kind="label-md"
                          style={{
                            textDecorationLine: t.done
                              ? "line-through"
                              : "none",
                          }}
                        >
                          {t.title}
                        </Text>
                        <Text kind="caption" style={{ color: c.mute }}>
                          {[t.time, projects[t.project]]
                            .filter(Boolean)
                            .join(" · ")}
                        </Text>
                      </Pressable>
                    </View>
                  );
                })}
            </View>
          );
        })}
        {!groups.size && <Text>No tasks here</Text>}
      </ScrollView>
      <View style={{ paddingHorizontal: 16, paddingBottom: 72 }}>
        {before && (
          <Button
            variant="quiet"
            onPress={() => {
              set(before);
              undo(undefined);
            }}
          >
            Undo
          </Button>
        )}
        <Tabs
          renderIcon={(v, color) => {
            const Icon =
              v === "Today"
                ? CalendarDays
                : v === "Upcoming"
                  ? CalendarRange
                  : CheckCircle;
            return <Icon size={22} color={color} />;
          }}
          options={["Today", "Upcoming", "Completed"]}
          value={tab}
          onChange={(v) => {
            nav(v);
            select(0);
            fold([]);
          }}
        />
      </View>
      <Sheet
        title={
          draft
            ? draft.id < 0
              ? "New task"
              : "Edit task"
            : options
              ? "Filters"
              : ""
        }
        close={close}
      >
        <Stack>
          {draft && (
            <>
              <Field
                label="Task name"
                autoFocus
                maxLength={160}
                value={draft.title}
                onChange={(title) => edit({ ...draft, title })}
              />
              <Dropdown
                label="Due"
                clearable={false}
                value={days[draft.day + 1]}
                options={days}
                onChange={(v) =>
                  v && edit({ ...draft, day: days.indexOf(v) - 1 })
                }
              />
              <Field
                label="Time"
                placeholder="HH:MM"
                maxLength={5}
                value={draft.time}
                onChange={(time) => edit({ ...draft, time })}
              />
            </>
          )}
          {selected &&
            (["project", "p"] as const).map((k) => {
              const list = k === "p" ? priorities : projects;
              return (
                <Dropdown
                  key={k}
                  label={k === "p" ? "Priority" : "Project"}
                  options={list}
                  clearable={!!options}
                  value={list[selected[k]] ?? null}
                  onChange={(v) => {
                    const i = v ? list.indexOf(v) : -1;
                    if (draft) edit({ ...draft, [k]: i });
                    if (options) pick({ ...options, [k]: i });
                  }}
                />
              );
            })}
          {draft && (
            <>
              <Button
                disabled={
                  !draft.title.trim() ||
                  (!!draft.time &&
                    !/^([01]\d|2[0-3]):[0-5]\d$/.test(draft.time))
                }
                onPress={() => save({ ...draft, title: draft.title.trim() })}
              >
                Save
              </Button>
              {draft.id >= 0 && (
                <Button
                  variant="destructive"
                  onPress={() => change(tasks.filter((t) => t.id !== draft.id))}
                >
                  Delete task
                </Button>
              )}
            </>
          )}
          {options && (
            <>
              <Button
                onPress={() => {
                  apply(options);
                  fold([]);
                  close();
                }}
              >
                Apply
              </Button>
              <Button
                variant="quiet"
                onPress={() => {
                  apply({ p: -1, project: -1 });
                  close();
                }}
              >
                Reset
              </Button>
            </>
          )}
        </Stack>
      </Sheet>
    </Stack>
  );
}
