import { ScreenHeader } from "@luma/native";
import { pipelineColors } from "@luma/core";
import React, { useState } from "react";
import { View, Pressable, ScrollView } from "react-native";
import {
  Stack,
  Text,
  Field,
  SearchField,
  CurrencyField,
  Avatar,
  Button,
  Dropdown,
  Tabs,
  corners,
  useColors,
} from "@luma/native";
import {
  ChevronLeft,
  ChevronDown,
  ChevronRight,
  Plus,
  Star,
  SlidersHorizontal,
  Layers,
  Users,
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
} from "lucide-react-native";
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
} from "./deals";
import { useWorkspace, Tool, Sheet, row } from "./Workspace";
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
const orders = ["Recent", "Highest value", "Close date"];
export function Pipeline({ back }: { back: () => void }) {
  const c = useColors(),
    tones = pipelineColors;
  const [model, set] = useWorkspace("pipeline", pipeline),
    { rows, stars } = model;
  const [tab, go] = useState("Deals"),
    [query, search] = useState(""),
    [filters, filter] = useState({ stage: -1, owner: -1, sort: 0 }),
    [temp, pick] = useState<typeof filters>(),
    [id, open] = useState(0),
    [draft, edit] = useState<Deal>(),
    [note, write] = useState("");
  const { stage, owner, sort } = filters,
    record = rows.find((d) => d.id === id);
  const list = rows
    .filter(
      (d) =>
        matches(d, query, stage, owner) &&
        (tab !== "Starred" || stars.includes(d.id)) &&
        (stage !== -1 || tab !== "Deals" || d.stage < 4),
    )
    .sort((a, b) =>
      sort === 1
        ? b.value - a.value
        : sort === 2
          ? a.due.localeCompare(b.due)
          : tab === "Contacts"
            ? a.person.localeCompare(b.person)
            : a.age - b.age,
    );
  function reset() {
    filter({ stage: -1, owner: -1, sort: 0 });
    search("");
    pick(undefined);
  }
  function save(d: Deal) {
    const existing = rows.find((v) => v.id === d.id),
      next = existing
        ? update(existing, d)
        : { ...d, id: Math.max(...rows.map((r) => r.id)) + 1 };
    set({
      ...model,
      rows: existing
        ? rows.map((r) => (r === existing ? next : r))
        : [next, ...rows],
    });
    edit(undefined);
    open(next.id);
  }
  function mark(d: Deal) {
    const Mark = marks[(d.id - 1) % marks.length];
    return (
      <View
        style={{
          ...corners(13),
          width: 42,
          height: 42,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: c.soft,
        }}
      >
        <Mark size={21} color={tones[d.id % 6]} />
      </View>
    );
  }
  const starred = stars.includes(id);
  if (draft)
    return (
      <ScrollView
        automaticallyAdjustKeyboardInsets
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ padding: 18, gap: 14, paddingBottom: 90 }}
      >
        <ScreenHeader
          title={id ? "Edit deal" : "New deal"}
          leading={
            <Tool
              icon={ChevronLeft}
              label="Back"
              onPress={() => edit(undefined)}
            />
          }
        />{" "}
        {(Object.keys(textFields) as (keyof typeof textFields)[]).map((k) => (
          <Field
            label={textFields[k]}
            key={k}
            keyboardType={k === "email" ? "email-address" : "default"}
            placeholder={k === "due" ? "YYYY-MM-DD" : undefined}
            value={draft[k]}
            onChange={(v) => edit({ ...draft, [k]: v })}
          />
        ))}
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
              label={k === "owner" ? "Owner" : "Stage"}
              options={options}
              value={options[draft[k]]}
              clearable={false}
              onChange={(v) => v && edit({ ...draft, [k]: options.indexOf(v) })}
            />
          );
        })}
        <Button disabled={!valid(draft)} onPress={() => save(draft)}>
          {id ? "Save changes" : "Create deal"}
        </Button>
      </ScrollView>
    );
  if (record)
    return (
      <ScrollView
        automaticallyAdjustKeyboardInsets
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ padding: 18, gap: 18, paddingBottom: 94 }}
      >
        <ScreenHeader
          actionWidth={118}
          title={record.co}
          leading={
            <Tool label="Back" icon={ChevronLeft} onPress={() => open(0)} />
          }
          trailing={
            <View style={row}>
              <Tool
                label={starred ? "Unstar" : "Star"}
                selected={starred}
                icon={Star}
                onPress={() =>
                  set({
                    ...model,
                    stars: starred
                      ? stars.filter((n) => n !== id)
                      : [...stars, id],
                  })
                }
              />
              <Button variant="secondary" onPress={() => edit(record)}>
                Edit
              </Button>
            </View>
          }
        />{" "}
        <View style={row}>
          {mark(record)}
          <Stack>
            <Text kind="heading-lg">{money(record.value)}</Text>
            <Text>{record.title}</Text>
          </Stack>
        </View>
        <Dropdown
          label="Stage"
          clearable={false}
          options={stages}
          value={stages[record.stage]}
          onChange={(v) => v && save({ ...record, stage: stages.indexOf(v) })}
        />
        <Text>Owner · {owners[record.owner]}</Text>
        <Text>Close date · {date(record.due)}</Text>
        <Text kind="heading-sm">Contact</Text>
        <Text>
          {record.person}
          {"\n"}
          {record.email}
        </Text>
        <Text kind="heading-sm">Activity</Text>
        {record.log.map((l, i) => (
          <Stack gap={4} key={i}>
            <Text kind="caption" style={{ color: c.mute }}>
              {l.type} · {l.when}
            </Text>
            <Text>{l.text}</Text>
          </Stack>
        ))}
        <Field
          label="Note"
          placeholder="Write a note"
          value={note}
          onChange={write}
        />
        <Button
          disabled={!note.trim()}
          onPress={() => {
            save(activity(record, note.trim(), "Note"));
            write("");
          }}
        >
          Add
        </Button>
      </ScrollView>
    );
  return (
    <Stack style={{ flex: 1, padding: 16, paddingBottom: 74 }}>
      <ScreenHeader
        actionWidth={96}
        title={tab}
        leading={<Tool label="Back" icon={ChevronLeft} onPress={back} />}
        trailing={
          <View style={row}>
            <Tool
              icon={SlidersHorizontal}
              selected={stage !== -1 || owner >= 0 || !!sort}
              label="Filter and sort"
              onPress={() => pick(filters)}
            />
            <Tool
              primary
              label="Add deal"
              icon={Plus}
              onPress={() => edit(fresh())}
            />
          </View>
        }
      />{" "}
      <SearchField
        label="Search companies, deals or contacts"
        value={query}
        onChange={search}
      />
      <ScrollView keyboardShouldPersistTaps="handled">
        <Stack
          style={{
            ...corners(16),
            padding: 16,
            backgroundColor: c.soft,
            marginBottom: 8,
          }}
        >
          <View style={{ ...row, justifyContent: "space-between" }}>
            <Stack gap={4} style={{ flexGrow: 1, flexShrink: 1 }}>
              <Text kind="caption">
                {list.length} {tab === "Contacts" ? "contact" : "deal"}
                {list.length === 1 ? "" : "s"}
                {owner >= 0 ? " · " + owners[owner] : ""}
              </Text>
              <Text kind="heading-lg">
                {tab === "Contacts" ? "People" : total(list)}
              </Text>
            </Stack>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={
                stage === -1 && tab === "Deals"
                  ? "Open pipeline"
                  : (stages[stage] ?? "All stages")
              }
              onPress={() => pick(filters)}
              style={{
                ...row,
                ...corners(12),
                backgroundColor: c.paper,
                paddingHorizontal: 12,
                minHeight: 44,
              }}
            >
              <Text kind="label-md">
                {stage === -1 && tab === "Deals"
                  ? "Open pipeline"
                  : (stages[stage] ?? "All stages")}
              </Text>
              <ChevronDown size={16} color={c.ink} />
            </Pressable>
          </View>
          {tab !== "Contacts" && (
            <View style={{ flexDirection: "row", gap: 2 }}>
              {stages.map((s, i) => {
                const value = list
                  .filter((d) => d.stage === i)
                  .reduce((n, d) => n + d.value, 0);
                return value > 0 ? (
                  <View
                    key={s}
                    style={{
                      flex: value,
                      height: 6,
                      borderRadius: 3,
                      backgroundColor: tones[i],
                    }}
                  />
                ) : null;
              })}
            </View>
          )}
        </Stack>
        {list.map((d) => (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={tab === "Contacts" ? d.person : d.co}
            key={d.id}
            onPress={() => {
              open(d.id);
              write("");
            }}
            style={{
              ...row,
              borderBottomWidth: 1,
              borderColor: c.edge,
              paddingVertical: 14,
            }}
          >
            {tab === "Contacts" ? <Avatar name={d.person} /> : mark(d)}
            <Stack gap={6} style={{ flex: 1, minWidth: 0 }}>
              <View style={{ ...row, justifyContent: "space-between" }}>
                <Text kind="label-lg">
                  {tab === "Contacts" ? d.person : d.co}
                </Text>
                {tab === "Contacts" ? (
                  <ChevronRight color={c.mute} size={17} />
                ) : (
                  <Text kind="label-md">{money(d.value)}</Text>
                )}
              </View>
              <View style={{ ...row, justifyContent: "space-between" }}>
                <Text kind="caption" style={{ color: c.mute, flexShrink: 1 }}>
                  {tab === "Contacts" ? d.co : d.title}
                </Text>
                <View style={{ ...row, gap: 5, marginLeft: "auto" }}>
                  <View
                    style={{
                      width: 8,
                      height: 8,
                      borderRadius: 4,
                      backgroundColor: tones[d.stage],
                    }}
                  />
                  <Text kind="caption" style={{ color: c.mute }}>
                    {stages[d.stage]}
                  </Text>
                </View>
              </View>
            </Stack>
          </Pressable>
        ))}
        {!list.length && (
          <Button variant="quiet" onPress={reset}>
            Clear search and filters
          </Button>
        )}
      </ScrollView>
      <Tabs
        options={["Deals", "Contacts", "Starred"]}
        value={tab}
        renderIcon={(name, color) => {
          const Icon =
            name === "Deals" ? Layers : name === "Contacts" ? Users : Star;
          return <Icon size={22} color={color} />;
        }}
        onChange={(name) => {
          reset();
          go(name);
        }}
      />
      <Sheet title={temp ? "Filter & sort" : ""} close={() => pick(undefined)}>
        {temp && (
          <Stack>
            {(["stage", "owner", "sort"] as const).map((k) => {
              const list =
                k === "stage"
                  ? [
                      tab === "Deals" ? "Open deals" : "All stages",
                      ...stages,
                      ...(tab === "Deals" ? ["All deals"] : []),
                    ]
                  : k === "owner"
                    ? ["Anyone", ...owners]
                    : orders;
              const offset = k === "sort" ? 0 : 1;
              return (
                <Dropdown
                  key={k}
                  label={
                    k === "stage" ? "Stage" : k === "owner" ? "Owner" : "Sort"
                  }
                  options={list}
                  clearable={false}
                  value={
                    list[temp[k] === -2 ? list.length - 1 : temp[k] + offset]
                  }
                  onChange={(v) =>
                    v &&
                    pick({
                      ...temp,
                      [k]: v === "All deals" ? -2 : list.indexOf(v) - offset,
                    })
                  }
                />
              );
            })}
            <Button
              onPress={() => {
                filter(temp);
                pick(undefined);
              }}
            >
              Apply
            </Button>
            <Button variant="quiet" onPress={reset}>
              Reset
            </Button>
          </Stack>
        )}
      </Sheet>
    </Stack>
  );
}
