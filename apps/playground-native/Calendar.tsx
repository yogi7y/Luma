import { ScreenHeader } from "@luma/native";
import React, { useState } from "react";
import { Pressable, ScrollView, View, useWindowDimensions } from "react-native";
import {
  Text,
  Button,
  Field,
  Stack,
  Dropdown,
  DatePicker,
  corners,
  useColors,
} from "@luma/native";
import {
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  ChevronDown,
  Plus,
  MapPin,
  Video,
  CalendarDays,
} from "lucide-react-native";
import { useWorkspace, row, Tool } from "./Workspace";
const names = ["Work", "Personal", "Focus", "Team"];
const seed: [string, string, string, string, number][] = [
  ["Morning run", "07:30", "08:15", "Cubbon Park", 1],
  ["Design stand-up", "09:30", "10:00", "Meet", 3],
  ["Sketch the new homepage", "10:30", "12:00", "Studio", 2],
  ["Lunch with Anya", "12:30", "13:30", "The Courtyard", 1],
  ["Product review", "15:00", "16:00", "Conference room B", 0],
  ["Pottery class", "18:30", "20:00", "Clay Station", 1],
];
function add(d: Date, n: number) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, 12);
}
const key = (d: Date) =>
  [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
function initial() {
  return Array.from({ length: 37 }, (_, i) => i - 15).flatMap((n) => {
    const d = add(new Date(), n);
    return seed.flatMap(([title, start, end, place, c], i) =>
      n && (d.getDay() % 6 === 0 ? i !== 0 : (i + n) % 3 !== 0)
        ? []
        : [{ date: key(d), title, start, end, place, c, id: key(d) + i }],
    );
  });
}
type Entry = ReturnType<typeof initial>[number];
const valid = (s: string) => /^([01]\d|2[0-3]):[0-5]\d$/.test(s);
export function Calendar({ back }: { back: () => void }) {
  const c = useColors(),
    colors = [c.brand, c.good, c.warn, c.info],
    { fontScale } = useWindowDimensions();
  const [events, set] = useWorkspace("calendar", initial),
    [day, select] = useState(new Date()),
    [expanded, toggle] = useState(false),
    [draft, edit] = useState<Entry>(),
    [confirm, ask] = useState(false),
    [picker, show] = useState(false);
  function open(event?: Entry) {
    ask(false);
    show(false);
    edit(
      event ?? {
        id: "",
        date: key(day),
        title: "",
        place: "",
        c: 0,
        start: "10:00",
        end: "11:00",
      },
    );
  }
  function list(d: Date) {
    return events
      .filter((e) => e.date === key(d))
      .sort((a, b) => a.start.localeCompare(b.start));
  }
  const rows = list(day),
    first = expanded ? new Date(day.getFullYear(), day.getMonth(), 1) : day,
    start = add(first, -((first.getDay() + 6) % 7)),
    count = expanded
      ? 7 *
        Math.ceil(
          (new Date(day.getFullYear(), day.getMonth() + 1, 0).getDate() +
            ((first.getDay() + 6) % 7)) /
            7,
        )
      : 7;
  function travel(n: number) {
    select(
      expanded
        ? new Date(day.getFullYear(), day.getMonth() + n, 1)
        : add(day, 7 * n),
    );
  }
  const invalid =
    draft &&
    (!valid(draft.start) || !valid(draft.end) || draft.start >= draft.end);
  if (draft)
    return (
      <ScrollView
        automaticallyAdjustKeyboardInsets
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ padding: 18, paddingBottom: 96, gap: 18 }}
      >
        <ScreenHeader
          actionWidth={92}
          title={draft.id ? "Edit event" : "New event"}
          leading={
            <Button variant="quiet" onPress={() => edit(undefined)}>
              Cancel
            </Button>
          }
          trailing={
            <Button
              disabled={!draft.title.trim() || !!invalid}
              onPress={() => {
                set([
                  ...events.filter((e) => e.id !== draft.id),
                  { ...draft, id: draft.id || String(Date.now()) },
                ]);
                select(new Date(draft.date + "T12:00"));
                edit(undefined);
              }}
            >
              Save
            </Button>
          }
        />{" "}
        <Field
          autoFocus
          label="Event title"
          value={draft.title}
          onChange={(title) => edit({ ...draft, title })}
        />
        <Button variant="secondary" onPress={() => show(!picker)}>
          {"Date · " + draft.date}
        </Button>
        {picker && (
          <DatePicker
            value={new Date(draft.date + "T12:00")}
            onChange={(d) => {
              if (d) edit({ ...draft, date: key(d) });
              show(false);
            }}
          />
        )}
        <Field
          label="Start"
          value={draft.start}
          placeholder="HH:MM"
          onChange={(start) => edit({ ...draft, start })}
        />
        <Field
          label="End"
          value={draft.end}
          placeholder="HH:MM"
          error={invalid ? "Use HH:MM and choose a later end time." : undefined}
          onChange={(end) => edit({ ...draft, end })}
        />
        <Field
          label="Location"
          value={draft.place}
          onChange={(place) => edit({ ...draft, place })}
        />
        <Dropdown
          label="Calendar"
          value={names[draft.c]}
          options={names}
          clearable={false}
          onChange={(v) => v && edit({ ...draft, c: names.indexOf(v) })}
        />
        {!!draft.id && (
          <Button
            variant="destructive"
            onPress={() => {
              if (confirm) {
                set(events.filter((e) => e.id !== draft.id));
                edit(undefined);
              } else ask(true);
            }}
          >
            {confirm ? "Confirm deletion" : "Delete event"}
          </Button>
        )}
      </ScrollView>
    );
  const Chevron = expanded ? ChevronUp : ChevronDown;
  return (
    <View style={{ flex: 1 }}>
      <View style={{ ...row, padding: 10, gap: 4 }}>
        <View style={{ width: 92 }}>
          <Tool label="Back" icon={ChevronLeft} onPress={back} />
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Toggle month"
          style={{
            ...row,
            flex: 1,
            justifyContent: "center",
            minHeight: 44,
            gap: 2,
          }}
          onPress={() => toggle(!expanded)}
        >
          <Text
            kind="heading-md"
            style={{ textAlign: "center", flexShrink: 1 }}
          >
            {day.toLocaleDateString("en-US", {
              month: "long",
              year: "numeric",
            })}
          </Text>
          <Chevron size={18} color={c.brand} />
        </Pressable>
        <Tool label="Previous" icon={ChevronLeft} onPress={() => travel(-1)} />
        <Tool label="Next" icon={ChevronRight} onPress={() => travel(1)} />
      </View>
      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: 18,
          paddingBottom: 32,
          gap: 12,
        }}
      >
        <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
          {Array.from("MTWTFSS", (v, i) => (
            <Text
              key={i}
              kind="caption"
              style={{ width: "14.285%", textAlign: "center", color: c.mute }}
            >
              {v}
            </Text>
          ))}
          {Array.from({ length: count }, (_, i) => {
            const d = add(start, i),
              picked = key(day) === key(d);
            return (
              <Pressable
                accessibilityRole="button"
                key={key(d)}
                accessibilityLabel={d.toDateString()}
                accessibilityState={{ selected: picked }}
                onPress={() => select(d)}
                style={{
                  ...corners(16),
                  minHeight: 46,
                  width: "14.285%",
                  alignItems: "center",
                  justifyContent: "center",
                  backgroundColor: picked ? c.brand : c.paper,
                }}
              >
                <Text
                  kind="label-md"
                  maxFontSizeMultiplier={1.4}
                  style={{
                    color: picked
                      ? c.on
                      : d.getMonth() === day.getMonth()
                        ? c.ink
                        : c.mute,
                  }}
                >
                  {d.getDate()}
                </Text>
                <View style={{ flexDirection: "row", gap: 3, height: 5 }}>
                  {Array.from(new Set(list(d).map((e) => e.c)))
                    .slice(0, 3)
                    .map((v) => (
                      <View
                        key={v}
                        style={{
                          width: 4,
                          height: 4,
                          borderRadius: 2,
                          backgroundColor: picked ? c.on : colors[v],
                        }}
                      />
                    ))}
                </View>
              </Pressable>
            );
          })}
        </View>
        <View
          style={{
            ...row,
            justifyContent: "space-between",
            paddingVertical: 10,
          }}
        >
          <Text kind="heading-lg">
            {key(day) === key(new Date())
              ? "Today"
              : day.toLocaleDateString("en-US", { weekday: "long" })}
            ,{" "}
            {day.toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
            })}
          </Text>
          <Text kind="caption">
            {rows.length} {rows.length === 1 ? "event" : "events"}
          </Text>
        </View>
        {rows.map((event) => {
          const Icon =
            event.place === "Meet"
              ? Video
              : event.place
                ? MapPin
                : CalendarDays;
          return (
            <Pressable
              key={event.id}
              accessibilityRole="button"
              accessibilityLabel={event.title}
              onPress={() => open(event)}
              style={{
                ...row,
                alignItems: "flex-start",
                flexDirection: fontScale > 1.6 ? "column" : "row",
              }}
            >
              <Stack gap={4} style={{ paddingTop: 10 }}>
                <Text kind="label-md">{event.start}</Text>
                <Text kind="caption" style={{ color: c.mute }}>
                  {event.end}
                </Text>
              </Stack>
              <Stack
                gap={6}
                style={{
                  ...corners(16),
                  padding: 14,
                  borderLeftWidth: 4,
                  borderColor: colors[event.c],
                  backgroundColor: c.soft,
                  flexGrow: 1,
                  flexShrink: 1,
                  minWidth: "68%",
                }}
              >
                <Text kind="label-lg">{event.title}</Text>
                <View style={row}>
                  <Icon size={14} color={c.mute} />
                  <Text kind="caption">{event.place || names[event.c]}</Text>
                </View>
              </Stack>
            </Pressable>
          );
        })}
        {!rows.length && (
          <Button variant="quiet" onPress={() => open()}>
            Add the first event
          </Button>
        )}
      </ScrollView>
      <View
        style={{
          ...row,
          padding: 12,
          paddingBottom: 74,
          justifyContent: "space-between",
        }}
      >
        <Button
          variant="quiet"
          onPress={() => {
            select(new Date());
            toggle(false);
          }}
        >
          Today
        </Button>
        <Button variant="secondary" onPress={() => toggle(!expanded)}>
          {expanded ? "Week" : "Month"}
        </Button>
        <Tool icon={Plus} label="Add event" primary onPress={() => open()} />
      </View>
    </View>
  );
}
