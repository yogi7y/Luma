import React, { useState } from "react";
import { Pressable, ScrollView, View, Keyboard } from "react-native";
import {
  ChevronLeft,
  ChevronDown,
  CircleDot,
  Circle,
  CircleDashed,
  CircleCheck,
  SignalHigh,
  SignalMedium,
  SignalLow,
  Plus,
  ListFilter,
} from "lucide-react-native";
import {
  ScreenHeader,
  Stack,
  Text,
  SearchField,
  Button,
  Dropdown,
  Dialog,
  Field,
  List,
  useColors,
  corners,
  Tabs,
} from "@luma/native";
import {
  stages,
  priorities,
  people,
  projects,
  type Issue,
  loadIssues,
  matches,
} from "./issues";
import { readLocal, writeLocal } from "./storage";
const icons = {
  "In progress": CircleDot,
  Todo: Circle,
  Backlog: CircleDashed,
  Done: CircleCheck,
  High: SignalHigh,
  Medium: SignalMedium,
  Low: SignalLow,
};
const views = ["All issues", "My issues", "Active", ...projects];
export function ProjectTracker({ back }: { back: () => void }) {
  const c = useColors();
  const [issues, update] = useState(() =>
    loadIssues(() => readLocal("issues")),
  );
  const [view, choose] = useState("All issues");
  const [search, query] = useState("");
  const [owner, assign] = useState<Issue["assignee"] | null>(null);
  const [priority, rank] = useState<Issue["priority"] | null>(null);
  const [filter, show] = useState(false);
  const [draft, edit] = useState<Issue | null>(null);
  const [folded, fold] = useState<string[]>([]);
  const [persisted, persist] = useState(true);
  function reset() {
    assign(null);
    rank(null);
    query("");
    show(false);
    fold([]);
  }
  function create() {
    Keyboard.dismiss();
    edit({
      id: 0,
      title: "",
      status: "Todo",
      priority: priority ?? "Medium",
      project: projects.find((p) => p === view) ?? projects[0],
      assignee: owner ?? people[0],
    });
  }
  function save() {
    if (!draft?.title.trim()) return;
    const item = {
      ...draft,
      title: draft.title.trim(),
      id: draft.id || Math.max(...issues.map((i) => i.id)) + 1,
    };
    const next = draft.id
      ? issues.map((i) => (i.id === item.id ? item : i))
      : [item, ...issues];
    persist(writeLocal("issues", next));
    update(next);
    reset();
    edit(null);
    if (!matches(item, view)) choose("All issues");
  }
  const visible = issues.filter(
    (item) =>
      matches(item, view) &&
      (!owner || item.assignee === owner) &&
      (!priority || priority === item.priority) &&
      [
        "LUM-" + item.id,
        item.title,
        item.status,
        item.priority,
        item.project,
        item.assignee,
      ]
        .join(" ")
        .toLowerCase()
        .includes(search.trim().toLowerCase()),
  );
  return (
    <>
      <ScreenHeader
        title="Studio"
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
            accessibilityLabel="New issue"
            onPress={create}
            style={{ padding: 12 }}
          >
            <Plus color={c.brand} />
          </Pressable>
        }
      />
      <ScrollView
        automaticallyAdjustKeyboardInsets
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ padding: 16, gap: 16 }}
      >
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <Tabs
            options={views}
            value={view}
            onChange={(v) => {
              reset();
              choose(v);
            }}
          />
        </ScrollView>
        <Stack style={{ flexDirection: "row", alignItems: "center" }}>
          <View style={{ flex: 1 }}>
            <SearchField
              label="Search issues"
              value={search}
              onChange={query}
            />
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Filter"
            accessibilityState={{ expanded: filter }}
            onPress={() => show(!filter)}
            style={{
              ...corners(14),
              backgroundColor:
                owner || priority ? c["background-selected"] : c.soft,
              padding: 12,
            }}
          >
            <ListFilter color={c.brand} size={20} />
          </Pressable>
        </Stack>
        {filter && (
          <Stack>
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
          </Stack>
        )}
        <Text kind="heading-md">
          {view} · {visible.length}
        </Text>
        {!persisted && (
          <Text accessibilityRole="alert">
            Storage unavailable. Changes will last until you leave this page.
          </Text>
        )}
        {!visible.length && (
          <Stack>
            <Text>No matching issues</Text>
            <Button onPress={reset}>Clear search and filters</Button>
          </Stack>
        )}
        {stages.map((status) => {
          const group = visible.filter((issue) => issue.status === status);
          if (!group.length) return null;
          const closed = folded.includes(status),
            Icon = icons[status];
          return (
            <Stack key={status} gap={4}>
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ expanded: !closed }}
                onPress={() =>
                  fold(
                    closed
                      ? folded.filter((s) => s !== status)
                      : [...folded, status],
                  )
                }
                style={{
                  flexDirection: "row",
                  gap: 8,
                  alignItems: "center",
                  padding: 12,
                  minHeight: 44,
                  ...corners(12),
                  backgroundColor: c.soft,
                }}
              >
                <ChevronDown
                  size={16}
                  color={c.mute}
                  style={{
                    transform: [{ rotate: closed ? "-90deg" : "0deg" }],
                  }}
                />
                <Icon size={16} color={c.brand} />
                <Text kind="label-lg">
                  {status} · {group.length}
                </Text>
              </Pressable>
              {!closed && (
                <List>
                  {group.map((issue) => {
                    const Priority = icons[issue.priority];
                    return (
                      <Pressable
                        key={issue.id}
                        accessibilityRole="button"
                        accessibilityLabel={[
                          "LUM-" + issue.id,
                          issue.title,
                          issue.priority,
                          issue.project,
                          issue.assignee,
                          status,
                        ].join(", ")}
                        onPress={() => {
                          Keyboard.dismiss();
                          edit(issue);
                        }}
                        style={({ pressed }) => ({
                          padding: 12,
                          gap: 6,
                          backgroundColor: pressed ? c.soft : c.paper,
                          ...corners(12),
                        })}
                      >
                        <Stack
                          gap={8}
                          style={{
                            flexDirection: "row",
                            alignItems: "center",
                            flexWrap: "wrap",
                          }}
                        >
                          <Priority size={16} color={c.mute} />
                          <Text kind="caption" style={{ color: c.mute }}>
                            LUM-{issue.id} · {issue.project}
                          </Text>
                          <Text
                            kind="caption"
                            style={{ marginLeft: "auto", color: c.mute }}
                          >
                            {issue.assignee}
                          </Text>
                        </Stack>
                        <Text>{issue.title}</Text>
                      </Pressable>
                    );
                  })}
                </List>
              )}
            </Stack>
          );
        })}
      </ScrollView>
      {draft && (
        <Dialog
          visible
          title={draft.id ? "LUM-" + draft.id : "New issue"}
          onClose={() => edit(null)}
        >
          <Stack gap={16}>
            <Field
              label="Issue title"
              maxLength={160}
              value={draft.title}
              onChange={(title) => edit({ ...draft, title })}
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
              onChange={(priority) => priority && edit({ ...draft, priority })}
            />
            <Dropdown
              label="Assignee"
              options={people}
              value={draft.assignee}
              clearable={false}
              onChange={(assignee) => assignee && edit({ ...draft, assignee })}
            />
            <Dropdown
              label="Project"
              options={projects}
              value={draft.project}
              clearable={false}
              onChange={(project) => project && edit({ ...draft, project })}
            />
            <Button disabled={!draft.title.trim()} onPress={save}>
              {draft.id ? "Save changes" : "Create issue"}
            </Button>
          </Stack>
        </Dialog>
      )}
    </>
  );
}
