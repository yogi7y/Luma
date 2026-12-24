import React, { useState } from "react";
import {
  ScrollView,
  View,
  Image,
  Pressable,
  useWindowDimensions,
} from "react-native";
import {
  Button,
  Field,
  Dropdown,
  Stack,
  Text,
  Switch,
  Slider,
  Tabs,
  useColors,
  corners,
  DatePicker,
} from "@luma/native";
import {
  Star,
  Heart,
  ChevronRight,
  ChevronLeft,
  House,
  Hotel,
  Search,
  SlidersHorizontal,
} from "lucide-react-native";
import { photos } from "./photos";
import { useWorkspace, Sheet, row, Tool } from "./Workspace";
import {
  initial,
  defaults,
  results,
  stays,
  guests,
  options,
  toggle,
  money,
  tabs,
  sorts,
  iso,
  fmt,
  next,
} from "./stays";
export function Travel({ back }: { back: () => void }) {
  const c = useColors(),
    { width } = useWindowDimensions(),
    size = (width - 52) / 2,
    [data, update] = useWorkspace("stays", initial),
    [q, apply] = useState(defaults),
    [draft, set] = useState(defaults),
    [tab, choose] = useState(tabs[0]),
    [dialog, show] = useState(""),
    [group, focus] = useState(-1),
    [id, select] = useState(0),
    [calendar, pick] = useState(false),
    s = stays[id],
    rows = results(q, tab, data.saved, group),
    rail = rows.length > 1;
  function open(name: string) {
    pick(false);
    show(name);
  }
  const close = () => open("");
  function save(i: number) {
    return (
      <Pressable
        accessibilityLabel={"Save " + stays[i].city}
        accessibilityRole="button"
        accessibilityState={{ selected: data.saved.includes(i) }}
        style={{
          position: "absolute",
          top: 1,
          right: 0,
          padding: 10,
          minHeight: 44,
          minWidth: 44,
        }}
        onPress={() => update({ ...data, saved: toggle(data.saved, i) })}
      >
        <Heart
          size={23}
          color="white"
          fill={data.saved.includes(i) ? c.brand : "#0005"}
        />
      </Pressable>
    );
  }
  function card(i: number) {
    const a = stays[i];
    return (
      <View key={i} style={{ width: size }}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={a.kind + " in " + a.city}
          onPress={() => {
            select(i);
            open(a.kind);
          }}
        >
          <Image
            source={photos[a.pic]}
            style={{
              width: size,
              height: size / 1.07,
              ...corners(24),
              marginBottom: 9,
            }}
          />
          {a.favorite && (
            <View
              style={{
                position: "absolute",
                top: 11,
                left: 9,
                ...corners(16),
                backgroundColor: c.paper,
                paddingHorizontal: 7,
                paddingVertical: 4,
                maxWidth: size - 50,
              }}
            >
              <Text kind="caption">Guest favorite</Text>
            </View>
          )}
          <Text kind="label-md" numberOfLines={1}>
            {a.city}, {a.state}
          </Text>
          <View style={{ ...row, gap: 3 }}>
            <Text kind="caption" style={{ color: c.mute }}>
              {money(a.rate * 3)} for 3 nights ·
            </Text>
            <Star color={c.mute} fill={c.mute} size={12} />
            <Text kind="caption" style={{ color: c.mute }}>
              {a.rating}
            </Text>
          </View>
        </Pressable>
        {save(i)}
      </View>
    );
  }
  return (
    <View style={{ flex: 1, paddingBottom: 68 }}>
      <View
        style={{
          ...row,
          flexWrap: "nowrap",
          paddingHorizontal: 10,
          paddingVertical: 14,
        }}
      >
        <Tool icon={ChevronLeft} label="Back" onPress={back} />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Find a stay"
          style={{
            ...row,
            flexWrap: "nowrap",
            flex: 1,
            padding: 12,
            borderWidth: 1,
            borderColor: c.edge,
            ...corners(32),
          }}
          onPress={() => {
            set(q);
            open("Find a stay");
          }}
        >
          <Search size={22} color={c.ink} />
          <View style={{ flex: 1 }}>
            <Text kind="label-md" numberOfLines={1}>
              {q.where || "Where to?"}
            </Text>
            <Text kind="caption">
              {q.arrival ? fmt(q.arrival) + " · 3 nights" : "Any weekend"} ·{" "}
              {guests(q.count)}
            </Text>
          </View>
        </Pressable>
        <Tool
          icon={SlidersHorizontal}
          label="Filters"
          selected={q.max < defaults.max || q.fav || q.sort !== sorts[0]}
          onPress={() => {
            set(q);
            open("Filters");
          }}
        />
      </View>
      <ScrollView key={tab + group + JSON.stringify(q)}>
        {rows.map(([name, ids], index) => (
          <View key={name} style={{ marginBottom: 18 }}>
            <View style={{ ...row, marginHorizontal: 20, marginBottom: 7 }}>
              <Pressable
                accessibilityRole={rail ? "button" : "header"}
                disabled={!rail}
                style={{ ...row, flex: 1 }}
                onPress={() => focus(index)}
              >
                <Text kind="heading-md">
                  {rail && index === 0 ? "Popular for a long weekend" : name}
                </Text>
                {rail && <ChevronRight color={c.ink} size={20} />}
              </Pressable>
              {!rail && (
                <Button
                  variant="quiet"
                  onPress={() => {
                    focus(-1);
                    apply(defaults);
                    choose("Homes");
                  }}
                >
                  Reset
                </Button>
              )}
            </View>
            {rail ? (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                snapToInterval={size + 12}
                contentContainerStyle={{ paddingHorizontal: 20, gap: 12 }}
              >
                {ids.map(card)}
              </ScrollView>
            ) : (
              <View
                style={{
                  ...row,
                  paddingHorizontal: 20,
                  columnGap: 12,
                  rowGap: 23,
                  alignItems: "flex-start",
                }}
              >
                {ids.length ? ids.map(card) : <Text>No stays found</Text>}
              </View>
            )}
          </View>
        ))}
      </ScrollView>
      <Tabs
        options={tabs}
        value={tab}
        onChange={(v) => {
          choose(v);
          focus(-1);
        }}
        renderIcon={(v, color) => {
          const Icon = [House, Hotel, Heart][tabs.indexOf(v)];
          return <Icon size={23} color={color} />;
        }}
      />
      <Sheet title={dialog} close={close}>
        <Stack>
          {dialog === "Filters" ? (
            <>
              <Slider
                label="Nightly price limit"
                min={5000}
                max={20000}
                step={500}
                value={draft.max}
                format={(v) => money(v)}
                onChange={(max) => set({ ...draft, max })}
              />
              <Dropdown
                label="Sort by"
                options={sorts}
                clearable={false}
                value={draft.sort}
                onChange={(sort) => sort && set({ ...draft, sort })}
              />
              <Switch
                label="Guest favorites only"
                value={draft.fav}
                onChange={(fav) => set({ ...draft, fav })}
              />
              <Button
                onPress={() => {
                  apply(draft);
                  focus(-1);
                  close();
                }}
              >
                Apply filters
              </Button>
            </>
          ) : dialog === "Find a stay" || dialog.startsWith("Your stay") ? (
            <>
              {dialog === "Find a stay" && (
                <Field
                  label="Destination"
                  value={draft.where}
                  onChange={(where) => set({ ...draft, where })}
                  placeholder="City, region or type of stay"
                />
              )}
              <Button variant="secondary" onPress={() => pick(!calendar)}>
                {"Check-in · " +
                  (draft.arrival ? fmt(draft.arrival) : "Any weekend")}
              </Button>
              {calendar && (
                <DatePicker
                  value={new Date((draft.arrival || iso()) + "T12:00")}
                  onChange={(d) => {
                    if (d) set({ ...draft, arrival: iso(d) });
                    pick(false);
                  }}
                />
              )}
              <Dropdown
                label="Guests"
                value={guests(draft.count)}
                options={options(dialog === "Find a stay" ? 8 : s.capacity)}
                clearable={false}
                onChange={(v) => v && set({ ...draft, count: parseInt(v) })}
              />
              {draft.arrival && draft.arrival < iso() ? (
                <Text>Choose a future stay.</Text>
              ) : (
                <Button
                  onPress={() => {
                    apply(draft);
                    focus(-1);
                    open(dialog === "Find a stay" ? "" : s.kind);
                  }}
                >
                  {dialog === "Find a stay" ? "Search" : "Save dates"}
                </Button>
              )}
            </>
          ) : (
            <>
              <View>
                <Image
                  source={photos[s.pic]}
                  style={{
                    width: "100%",
                    height: (width - 48) / 1.55,
                    ...corners(24),
                  }}
                />
                {save(id)}
              </View>
              <Text kind="heading-md">
                {s.city}, {s.state}
              </Text>
              <Text>{guests(s.capacity)} maximum</Text>
              <View style={row}>
                <Star color={c.ink} fill={c.ink} size={16} />
                <Text>
                  {s.rating}
                  {s.favorite ? " · Guest favorite" : ""}
                </Text>
              </View>
              <Text kind="label-lg">{money(s.rate * 3)} for 3 nights</Text>
              <Text>
                {money(s.rate)} per night · {guests(q.count)}
              </Text>
              <Button
                variant="quiet"
                onPress={() => {
                  set({ ...q, arrival: q.arrival || next(12) });
                  open("Your stay in " + s.city);
                }}
              >
                {q.arrival ? fmt(q.arrival) : "Add dates"}
              </Button>
              <Button onPress={close}>Back to stays</Button>
            </>
          )}
        </Stack>
      </Sheet>
    </View>
  );
}
