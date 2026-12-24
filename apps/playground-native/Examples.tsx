import React, { useState, useEffect } from "react";
import { Animated, Pressable } from "react-native";
import {
  CheckSquare,
  Tag,
  CircleDot,
  SlidersHorizontal,
  Search,
  CalendarDays,
  ChevronDown,
  ListFilter,
  Columns2,
  Info,
  Bell,
  LoaderCircle,
  Inbox,
  RefreshCw,
  Square,
} from "lucide-react-native";
import {
  Text,
  Stack,
  Button,
  Switch,
  Checkbox,
  RadioGroup,
  Slider,
  Dropdown,
  SearchField,
  Select,
  Chip,
  SegmentedControl,
  DatePicker,
  type DatePickerRange,
  Callout,
  Toast,
  ContentState,
  Status,
  useColors,
  useSpring,
  springs,
  corners,
  Card,
} from "@luma/native";

export const examples = {
  Checkbox: CheckSquare,
  "Radio group": CircleDot,
  Slider: SlidersHorizontal,
  Dropdown: ListFilter,
  Select: ChevronDown,
  Chip: Tag,
  "Segmented control": Columns2,
  Search,
  "Date picker": CalendarDays,
  Callout: Info,
  Toast: Bell,
  Loading: LoaderCircle,
  "Empty state": Inbox,
  "Retryable error": RefreshCw,
  Card: Square,
};
export const usage = {
  Text: "Choose a role for the meaning of each line. Use metric roles for aligned numbers.",
  Stack:
    "Group related items vertically and adjust the gap to show how closely they belong together.",
  List: "Group related destinations under one heading. Place dividers only between rows.",
  "List item":
    "Give the whole row one action. Use the leading icon to help readers scan.",
  Button:
    "Name the action with a verb. Keep its width stable and prevent repeat taps while saving.",
  Switch:
    "Use for a setting that takes effect immediately. Tap the label or the track to change it.",
  Field:
    "Label the value above the input. Keep the entry visible when validation fails.",
  "Currency field":
    "Include the currency in the label. Keep the editable amount separate from its formatted display.",
  "OTP field":
    "Use one field for a six-digit code so people can paste it or use autofill.",
  Tabs: "Switch between related views while keeping the current screen open.",
  Status: "Describe the result in words so color is never the only signal.",
  Dialog:
    "Ask for one focused decision. Keep entered values available after closing.",
  Canvas:
    "Open supporting content without losing the current screen. Drag the handle or use Expand.",
  Checkbox:
    "Let people choose independent options. A mixed mark means only some items are selected.",
  "Radio group":
    "Show mutually exclusive choices when the whole set fits on screen.",
  Slider:
    "Drag or tap the track for an approximate value. Assistive controls adjust one step at a time.",
  Dropdown:
    "Filter a long list by typing. Clear the search to see all options or clear the selection to start over.",
  Select:
    "Use a short list when one choice is required and search would add extra work.",
  Chip: "Toggle a single filter without leaving the current view.",
  "Segmented control":
    "Switch between a few short, related options in the same space.",
  Search:
    "Filter as people type and leave the query intact when no results match.",
  "Date picker":
    "Choose one date, toggle several dates or select both ends of a range. Use the arrows to move between months.",
  Callout: "Keep important context next to the action it affects.",
  Toast:
    "Confirm a completed action briefly. Keep critical information on screen instead.",
  Loading:
    "Show a placeholder while the duration is unknown. Replace it with the result when ready.",
  "Empty state":
    "Explain why the list is empty and offer a useful first action.",
  "Retryable error":
    "Keep the current work intact and offer a retry when a request fails.",
  Card: "Group related content on a single surface. Use padding to separate it from neighboring content.",
};
const cities = [
  "Amsterdam",
  "Berlin",
  "Copenhagen",
  "Lisbon",
  "London",
  "Madrid",
  "Paris",
  "Rome",
  "Tokyo",
];
export function ControlDemo({ name }: { name: string }) {
  const [checked, check] = useState(false),
    [disabled, disable] = useState(false),
    [mixed, mix] = useState(false);
  const [level, setLevel] = useState(40),
    [city, setCity] = useState<string | null>(null),
    [query, search] = useState(""),
    [choice, choose] = useState("Daily"),
    [date, pick] = useState<Date | null>(new Date()),
    [mode, setMode] = useState("Single"),
    [multiple, setMultiple] = useState<Date[]>([]),
    [range, setRange] = useState<DatePickerRange>([]);
  const [retry, setRetry] = useState<"error" | "loading" | "done">("error");
  useEffect(() => {
    if (retry === "loading") {
      const timer = setTimeout(() => setRetry("done"), 1200);
      return () => clearTimeout(timer);
    }
  }, [retry]);
  const group = {
    label: "Summary",
    options: ["Daily", "Weekly", "Monthly"],
    value: choice,
    onChange: choose,
    disabled,
  };
  const settings = (
    <Switch label="Disabled" value={disabled} onChange={disable} />
  );
  const matches = cities.filter((v) =>
    v.toLowerCase().includes(query.trim().toLowerCase()),
  );
  switch (name) {
    case "Checkbox":
      return (
        <>
          <Checkbox
            label="Select all reminders"
            checked={checked}
            disabled={disabled}
            indeterminate={mixed}
            onChange={(v) => {
              mix(false);
              check(v);
            }}
          />
          <Switch label="Mixed state" value={mixed} onChange={mix} />
          {settings}
        </>
      );
    case "Radio group":
      return (
        <>
          <RadioGroup {...group} />
          {settings}
        </>
      );
    case "Segmented control":
      return (
        <>
          <SegmentedControl {...group} />
          {settings}
        </>
      );
    case "Select":
      return (
        <>
          <Select {...group} />
          {settings}
        </>
      );
    case "Dropdown":
      return (
        <>
          <Dropdown
            label="City"
            options={cities}
            value={city}
            onChange={setCity}
            searchable={!checked}
            disabled={disabled}
          />
          <Switch
            label="Searchable"
            value={!checked}
            onChange={(v) => check(!v)}
          />
          {settings}
        </>
      );
    case "Chip":
      return (
        <>
          <Chip
            checked={checked}
            label="Unread"
            onChange={check}
            disabled={disabled}
          />
          {settings}
        </>
      );
    case "Slider":
      return (
        <>
          <Slider
            label="Volume"
            value={level}
            onChange={setLevel}
            step={5}
            disabled={disabled}
            format={(n) => n + "%"}
          />
          {settings}
        </>
      );
    case "Search":
      return (
        <>
          <SearchField label="Search cities" value={query} onChange={search} />
          {matches.length ? (
            matches.map((v) => <Text key={v}>{v}</Text>)
          ) : (
            <ContentState
              state="empty"
              title="No matching cities"
              description="Try a shorter name."
              action={<Button onPress={() => search("")}>Clear search</Button>}
            />
          )}
        </>
      );
    case "Date picker":
      return (
        <>
          <SegmentedControl
            label="Selection mode"
            options={["Single", "Multiple", "Range"]}
            value={mode}
            onChange={setMode}
          />
          {mode === "Range" ? (
            <DatePicker
              key={mode}
              mode="range"
              value={range}
              onChange={setRange}
            />
          ) : mode === "Multiple" ? (
            <DatePicker
              key={mode}
              mode="multiple"
              value={multiple}
              onChange={setMultiple}
            />
          ) : (
            <>
              <DatePicker
                value={date}
                onChange={pick}
                onClear={() => pick(null)}
              />
              <Button variant="quiet" onPress={() => pick(new Date())}>
                Today
              </Button>
            </>
          )}
        </>
      );
    case "Callout":
      return (
        <>
          <Callout
            tone={checked ? "warning" : "info"}
            title={checked ? "Offline" : "Connected"}
          >
            {checked
              ? "Changes will sync when you reconnect."
              : "Changes sync automatically."}
          </Callout>
          <Switch label="Offline" value={checked} onChange={check} />
        </>
      );
    case "Toast":
      return (
        <>
          <Button onPress={() => check(true)} disabled={checked}>
            Save changes
          </Button>
          {checked && (
            <Toast message="Changes saved" onDismiss={() => check(false)} />
          )}
        </>
      );
    case "Loading":
      return (
        <>
          {checked ? (
            <Status tone="success">Reminders loaded</Status>
          ) : (
            <ContentState
              state="loading"
              title="Loading reminders…"
              lines={3}
            />
          )}
          <Button onPress={() => check(!checked)}>
            {checked ? "Load again" : "Finish loading"}
          </Button>
        </>
      );
    case "Empty state":
      return checked ? (
        <>
          <Text>Morning walk</Text>
          <Button onPress={() => check(false)}>Remove reminder</Button>
        </>
      ) : (
        <ContentState
          state="empty"
          title="No reminders yet"
          description="Add a reminder for your morning walk."
          action={<Button onPress={() => check(true)}>Add reminder</Button>}
        />
      );
    case "Retryable error":
      return retry === "error" ? (
        <ContentState
          state="error"
          title="Couldn’t load reminders"
          description="Check your connection and try again."
          onRetry={() => setRetry("loading")}
        />
      ) : retry === "loading" ? (
        <ContentState state="loading" title="Loading reminders…" />
      ) : (
        <>
          <Status tone="success">Reminders loaded</Status>
          <Button onPress={() => setRetry("error")}>Simulate error</Button>
        </>
      );
    case "Card":
      return (
        <>
          <Card style={{ padding: checked ? 12 : 20 }}>
            <Text kind="heading-sm">Meeting notes</Text>
            <Text>Review open questions before Friday.</Text>
          </Card>
          <Switch label="Compact" value={checked} onChange={check} />
        </>
      );
  }
}
export function Motion() {
  return (
    <>
      <Text>
        Tap a track to move its marker. Tap again during motion to reverse it.
      </Text>
      {(Object.keys(springs) as (keyof typeof springs)[]).map((p) => (
        <Track preset={p} key={p} />
      ))}
    </>
  );
}
function Track({ preset }: { preset: keyof typeof springs }) {
  const c = useColors(),
    { value, move, reduced } = useSpring(0, preset),
    [end, setEnd] = useState(false),
    [width, setWidth] = useState(0);
  const { stiffness, damping } = springs[preset];
  return (
    <Stack gap={8}>
      <Text kind="heading-sm" style={{ textTransform: "capitalize" }}>
        {preset}
      </Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={"Play " + preset}
        onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
        onPress={() => {
          move(end ? 0 : 1);
          setEnd(!end);
        }}
        style={{ ...corners(), padding: 12, backgroundColor: c.soft }}
      >
        <Animated.View
          style={{
            ...corners(12),
            width: 32,
            height: 32,
            backgroundColor: c.brand,
            transform: [
              {
                translateX: value.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0, Math.max(0, width - 56)],
                }),
              },
            ],
          }}
        />
      </Pressable>
      <Text kind="caption" style={{ color: c.mute }}>
        {reduced
          ? "Reduce Motion is on · instant transition"
          : `Stiffness ${stiffness} · damping ${damping}`}
      </Text>
    </Stack>
  );
}
