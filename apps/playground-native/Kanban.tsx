import React, { useState } from "react";
import {
  View,
  Pressable,
  ScrollView,
  useWindowDimensions,
  Keyboard,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  ScreenHeader,
  Stack,
  Text,
  Button,
  SearchField,
  Field,
  TextArea,
  Dropdown,
  Canvas,
  Tabs,
  useColors,
  corners,
} from "@luma/native";
import {
  ChevronLeft,
  ChevronDown,
  ChevronRight,
  Plus,
  Search,
  Blocks,
  CirclePlay,
  GitPullRequest,
  Circle,
  CircleDashed,
  CircleCheck,
  SignalHigh,
  SignalLow,
  SignalMedium,
  TriangleAlert,
} from "lucide-react-native";
import { readLocal, writeLocal } from "./storage";
const seed: [string, number, number, number, number, string?][] = [
  [
    "Build the workspace switcher",
    0,
    0,
    1,
    0,
    "Show recent spaces first and keep the current workspace pinned.",
  ],
  [
    "Fix focus after closing quick capture",
    0,
    1,
    0,
    2,
    "Return keyboard focus to the original field.",
  ],
  [
    "Refine the empty state illustrations",
    0,
    4,
    2,
    3,
    "Include the inbox and saved views.",
  ],
  [
    "Restore last workspace on launch",
    1,
    1,
    1,
    1,
    "Fall back to the first available workspace if access has changed.",
  ],
  [
    "Align toolbar with the editor grid",
    1,
    4,
    2,
    3,
    "Check long titles on small screens.",
  ],
  ["Add shortcuts for pinned views", 2, 2, 2, 0],
  ["Test offline edits on mobile", 2, 3, 1, 4],
  ["Polish invitation emails", 2, 0, 3, 1],
  ["Explore nested collections", 3, 5, 3, 4],
  ["Set up release flags", 4, 3, 1, 0],
  ["Audit navigation labels", 4, 0, 2, 4],
];
const fields = {
  Status: ["In progress", "In review", "Todo", "Backlog", "Done"],
  Assignee: [
    "Mira Patel",
    "Alex Chen",
    "Sam Rivera",
    "Noah Park",
    "Leah Fox",
    "Unassigned",
  ],
  Priority: ["Urgent", "High", "Medium", "Low"],
  Label: ["Feature", "Improvement", "Bug", "Design", "Research"],
};
type Key = keyof typeof fields;
type Issue = Record<Key, number> & { title: string; body: string; id: number };
const keys = Object.keys(fields) as Key[];
function initial(): Issue[] {
  try {
    const saved = JSON.parse(readLocal("kanban") ?? "null");
    if (Array.isArray(saved) && saved.length) return saved;
  } catch {}
  return seed.map(
    ([title, Status, Assignee, Priority, Label, body = ""], i) => ({
      title,
      Status,
      Assignee,
      Priority,
      Label,
      body,
      id: 248 - i,
    }),
  );
}
export function Kanban({ back }: { back: () => void }) {
  const c = useColors(),
    insets = useSafeAreaInsets(),
    { width, fontScale } = useWindowDimensions();
  const [issues, set] = useState(initial),
    [mode, layout] = useState("List"),
    [search, query] = useState<string | null>(null),
    [closed, fold] = useState<number[]>([]),
    [draft, edit] = useState<Issue>(),
    [moving, move] = useState<Issue>(),
    [filters, filter] = useState<Partial<Record<Key, number>>>({}),
    [choices, pick] = useState<typeof filters>(),
    [temporary, flag] = useState(false);
  const row = { flexDirection: "row", alignItems: "center", gap: 8 } as const;
  const board = mode === "Board",
    count = Object.keys(filters).length;
  const visible = issues.filter(
    (t) =>
      keys.every((k) => filters[k] == null || filters[k] === t[k]) &&
      [t.title, t.body, "PRO-" + t.id, ...keys.map((k) => fields[k][t[k]])]
        .join(" ")
        .toLowerCase()
        .includes(search?.trim().toLowerCase() ?? ""),
  );
  function close() {
    Keyboard.dismiss();
    move(undefined);
    edit(undefined);
    pick(undefined);
  }
  function create(s?: number) {
    edit({
      title: "",
      body: "",
      id: 0,
      Assignee: 5,
      Priority: 2,
      Label: 0,
      ...filters,
      Status: s ?? filters.Status ?? 2,
    });
  }
  const scroller = React.useRef<React.ComponentRef<typeof ScrollView>>(null);
  const laneRefs = React.useRef<
    Record<number, React.ComponentRef<typeof ScrollView> | null>
  >({});
  const [reveal, locate] = useState<number>();
  function save(t: Issue) {
    const next = t.id
      ? issues.map((v) => (v.id === t.id ? t : v))
      : [{ ...t, id: Math.max(...issues.map((v) => v.id)) + 1 }, ...issues];
    flag(!writeLocal("kanban", next));
    if (search) query(null);
    if (keys.some((k) => filters[k] != null && filters[k] !== t[k])) filter({});
    locate(t.id || next[0].id);
    set(next);
    fold(closed.filter((i) => i !== t.Status));
    close();
  }
  const laneOffsets = React.useRef<Record<number, number>>({});
  const lanes = fields.Status.map((name, i) => {
    const items = visible.filter((t) => t.Status === i),
      open = !closed.includes(i),
      Icon = [CirclePlay, GitPullRequest, Circle, CircleDashed, CircleCheck][i];
    if (!items.length && (!board || count || search)) return null;
    const body = (
      <Stack gap={0}>
        <View
          style={{ ...row, paddingHorizontal: 18, backgroundColor: c.soft }}
        >
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ expanded: open }}
            onPress={() =>
              fold(open ? [...closed, i] : closed.filter((v) => v !== i))
            }
            style={{ ...row, flex: 1, minHeight: 44 }}
          >
            <Icon size={18} color={c.brand} />
            <Text kind="label-md" style={{ flexShrink: 1 }}>
              {name} · {items.length}
            </Text>
            {open ? (
              <ChevronDown color={c.mute} size={15} />
            ) : (
              <ChevronRight size={15} color={c.mute} />
            )}
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={"Create in " + name}
            onPress={() => create(i)}
            style={{ padding: 12 }}
          >
            <Plus size={20} color={c.mute} />
          </Pressable>
        </View>
        {open &&
          items.map((t) => {
            const Priority = [
                TriangleAlert,
                SignalHigh,
                SignalMedium,
                SignalLow,
              ][t.Priority],
              person = fields.Assignee[t.Assignee];
            return (
              <View
                key={t.id + "-" + (t.id === reveal)}
                onLayout={(e) => {
                  if (reveal !== t.id) return;
                  const y = e.nativeEvent.layout.y;
                  if (board) {
                    scroller.current?.scrollTo({
                      x: i * (Math.max(240, width * 0.82) + 8),
                      animated: false,
                    });
                    laneRefs.current[i]?.scrollTo({
                      y: Math.max(0, y - 48),
                      animated: false,
                    });
                  } else
                    scroller.current?.scrollTo({
                      y: Math.max(0, (laneOffsets.current[i] ?? 0) + y - 48),
                      animated: false,
                    });
                  locate(undefined);
                }}
                style={{
                  ...row,
                  gap: 0,
                  paddingRight: 16,
                  borderBottomWidth: 1,
                  borderColor: c.edge,
                  backgroundColor: c.paper,
                  ...(board ? { margin: 6, ...corners(14) } : {}),
                }}
              >
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={
                    "Change status of PRO-" + t.id + ", " + name
                  }
                  onPress={() => move(t)}
                  style={{ padding: 14 }}
                >
                  <Icon color={c.brand} size={18} />
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => edit(t)}
                  style={{
                    ...row,
                    paddingVertical: 14,
                    flex: 1,
                    flexWrap: fontScale > 1.5 ? "wrap" : "nowrap",
                  }}
                >
                  <Stack gap={6} style={{ flex: 1, minWidth: 120 }}>
                    <Text kind="label-lg">{t.title}</Text>
                    <View style={{ ...row, flexWrap: "wrap" }}>
                      <Priority size={17} color={c.mute} />
                      <Text kind="caption" style={{ color: c.mute }}>
                        PRO-{t.id}
                      </Text>
                      <Text kind="caption" style={{ color: c.brand }}>
                        · {fields.Label[t.Label]}
                      </Text>
                    </View>
                  </Stack>
                  <Text
                    accessibilityLabel={person}
                    kind="label-sm"
                    style={{
                      padding: 6,
                      backgroundColor: c.soft,
                      ...corners(12),
                    }}
                  >
                    {person
                      .split(" ")
                      .map((w) => w[0])
                      .join("")}
                  </Text>
                </Pressable>
              </View>
            );
          })}
      </Stack>
    );
    return board ? (
      <ScrollView
        key={name}
        ref={(node) => {
          laneRefs.current[i] = node;
        }}
        contentContainerStyle={{ paddingBottom: 80 }}
        style={{
          width: Math.max(240, width * 0.82),
          backgroundColor: c.desk,
          marginHorizontal: 4,
        }}
      >
        {body}
      </ScrollView>
    ) : (
      <View
        key={name}
        onLayout={(e) => {
          laneOffsets.current[i] = e.nativeEvent.layout.y;
        }}
      >
        {body}
      </View>
    );
  });
  return (
    <View style={{ flex: 1 }}>
      <ScreenHeader
        title="Workspace 2.0"
        leading={
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Back"
            onPress={back}
            style={{ padding: 12 }}
          >
            <ChevronLeft color={c.brand} />
          </Pressable>
        }
        trailing={
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Create issue"
            onPress={() => create()}
            style={{ padding: 10, backgroundColor: c.brand, ...corners(16) }}
          >
            <Plus size={22} color={c.paper} />
          </Pressable>
        }
      />
      <View style={{ ...row, paddingHorizontal: 18, flexWrap: "wrap" }}>
        <Blocks size={20} color={c.brand} />
        <Text kind="caption">Product</Text>
        <Tabs options={["List", "Board"]} value={mode} onChange={layout} />
        <Button variant="quiet" onPress={() => pick(filters)}>
          {"Filter" + (count ? " · " + count : "")}
        </Button>
        {search === null && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Search issues"
            onPress={() => query("")}
            style={{ padding: 10 }}
          >
            <Search size={21} color={c.brand} />
          </Pressable>
        )}
      </View>
      {search !== null && (
        <Stack style={{ padding: 16 }}>
          <SearchField
            autoFocus
            label="Search issues"
            value={search}
            onChange={(v) => {
              fold([]);
              query(v);
            }}
          />
          <Button variant="quiet" onPress={() => query(null)}>
            Cancel
          </Button>
        </Stack>
      )}
      {temporary && <Text>Storage unavailable</Text>}
      {!visible.length ? (
        <Stack style={{ padding: 24 }}>
          <Text>No matching issues</Text>
          <Button
            onPress={() => {
              filter({});
              query(null);
            }}
          >
            Clear search and filters
          </Button>
        </Stack>
      ) : (
        <ScrollView
          ref={scroller}
          key={mode}
          horizontal={board}
          contentContainerStyle={{ paddingBottom: board ? 0 : 80 }}
        >
          {lanes}
        </ScrollView>
      )}
      <Canvas
        visible={!!(draft || moving || choices)}
        topInset={insets.top}
        bottomInset={insets.bottom}
        title={
          moving
            ? "Move PRO-" + moving.id
            : choices
              ? "Filter issues"
              : draft?.id
                ? "PRO-" + draft.id
                : "New issue"
        }
        onClose={close}
      >
        <Stack>
          {moving ? (
            fields.Status.map((status, i) => (
              <Button
                variant={moving.Status === i ? "secondary" : "quiet"}
                selected={moving.Status === i}
                key={status}
                onPress={() => save({ ...moving, Status: i })}
              >
                {status}
              </Button>
            ))
          ) : (
            <>
              {draft && (
                <>
                  <Field
                    autoFocus
                    label="Issue title"
                    value={draft.title}
                    onChange={(title) => edit({ ...draft, title })}
                  />
                  <TextArea
                    label="Description"
                    value={draft.body}
                    onChange={(body) => edit({ ...draft, body })}
                  />
                </>
              )}
              {choices && (
                <Button
                  variant="quiet"
                  onPress={() => {
                    pick({});
                    filter({});
                    fold([]);
                    close();
                  }}
                >
                  Reset
                </Button>
              )}
              {keys.map((k) => (
                <Dropdown
                  key={k}
                  label={k}
                  options={fields[k]}
                  clearable={!!choices}
                  value={fields[k][(draft ?? choices)?.[k] ?? -1] ?? null}
                  onChange={(v) => {
                    const next = { ...choices };
                    if (v) {
                      const i = fields[k].indexOf(v);
                      if (draft) {
                        edit({ ...draft, [k]: i });
                        return;
                      }
                      next[k] = i;
                    } else delete next[k];
                    pick(next);
                  }}
                />
              ))}
              {draft ? (
                <Button
                  disabled={!draft.title.trim()}
                  onPress={() => save({ ...draft, title: draft.title.trim() })}
                >
                  {draft.id ? "Save" : "Create"}
                </Button>
              ) : (
                <Button
                  onPress={() => {
                    filter(choices ?? {});
                    fold([]);
                    close();
                  }}
                >
                  Apply
                </Button>
              )}
            </>
          )}
        </Stack>
      </Canvas>
    </View>
  );
}
