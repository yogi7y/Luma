import React, { useRef, useState } from "react";
import { ScrollView, View, Pressable, useWindowDimensions } from "react-native";
import { allocationColors } from "@luma/core";
import {
  AllocationRing,
  Tabs,
  Stack,
  Text,
  Button,
  Field,
  corners,
  useColors,
} from "@luma/native";
import {
  ChevronLeft,
  ChevronDown,
  ChevronRight,
  Landmark,
  Layers,
  ChartPie,
  ChartNoAxesCombined,
} from "lucide-react-native";
import {
  assets,
  classes,
  entities,
  dimensions,
  money,
  percent,
  short,
  initial,
  totals,
  type Holding,
} from "./holdings";
import { Tool, row, Sheet, useWorkspace } from "./Workspace";
const tabs = ["Overview", "Positions", "Performance", "Entities"],
  icons = [ChartPie, Layers, ChartNoAxesCombined, Landmark],
  periods = ["1Y", "3M", "1M"];
const between = { ...row, justifyContent: "space-between" } as const;
export function Family({ back }: { back: () => void }) {
  const c = useColors(),
    colors = allocationColors(c.brand),
    [notes, set] = useWorkspace("family", initial),
    [page, route] = useState("Overview"),
    [entity, choose] = useState(""),
    [period, change] = useState(0),
    [group, filter] = useState(""),
    [modal, show] = useState(""),
    [active, inspect] = useState<Holding>(),
    [note, write] = useState("");
  const list = assets.filter((a) => !entity || a.groups[1] === entity),
    [start, total, gain, rate] = totals(list, period, false),
    performance = page === "Performance",
    byClass = classes
      .map((name) => list.filter((a) => a.groups[0] === name))
      .filter((a) => a.length),
    positions = list
      .filter((a) => !group || a.groups[0] === group)
      .sort((a, b) =>
        performance ? b.rates[period] - a.rates[period] : b.v - a.v,
      );
  const view = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const color = (a: Holding) => colors[classes.indexOf(a.groups[0])];
  function go(p: string, name = "") {
    route(p);
    filter(name);
    show("");
    view.current?.scrollTo?.({ y: 0, animated: false });
  }
  function select(v: string) {
    choose(v);
    go("Overview");
  }
  const returnLabel = (r: number) => (
    <Text kind="label-md" style={{ color: r >= 0 ? c.success : c.danger }}>
      {r > 0 ? "+" : ""}
      {percent(r)}
    </Text>
  );
  const center = (
    <>
      <Text style={{ color: c.mute }}>Total wealth</Text>
      <Text kind="metric-md">{short(total)}</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Portfolio return"
        style={{ ...row, minHeight: 44 }}
        onPress={() => go("Performance")}
      >
        {returnLabel(rate)}
        <Text kind="caption">past {periods[period]}</Text>
        <ChevronRight color={c.mute} size={14} />
      </Pressable>
    </>
  );
  const large = useWindowDimensions().fontScale > 1.2;
  function line(
    name: string,
    sub: string,
    value: React.ReactNode,
    onPress: () => void,
    dot?: string,
    secondary?: string,
    parts?: Holding[],
  ) {
    return (
      <Pressable
        key={name}
        accessibilityRole="button"
        accessibilityLabel={name}
        onPress={onPress}
        style={{
          ...row,
          paddingVertical: 16,
          borderBottomWidth: 1,
          borderColor: c.edge,
        }}
      >
        {dot && (
          <View
            style={{
              width: 10,
              height: 10,
              borderRadius: 5,
              backgroundColor: dot,
            }}
          />
        )}
        <Stack gap={4} style={{ flexGrow: 1, flexBasis: 120 }}>
          <Text kind="label-lg">{name}</Text>
          <Text kind="caption" style={{ color: c.mute }}>
            {sub}
          </Text>
          {parts && (
            <View style={{ flexDirection: "row", gap: 2, marginTop: 8 }}>
              {parts.map((a) => (
                <View
                  key={a.id}
                  style={{
                    height: 8,
                    flex: a.v,
                    backgroundColor: color(a),
                    borderRadius: 4,
                  }}
                />
              ))}
            </View>
          )}
        </Stack>
        <Stack gap={4} style={{ alignItems: "flex-end" }}>
          {typeof value === "string" ? (
            <Text kind="label-lg">{value}</Text>
          ) : (
            value
          )}
          {secondary && (
            <Text kind="caption" style={{ color: c.mute }}>
              {secondary}
            </Text>
          )}
        </Stack>
        <ChevronRight size={16} color={c.mute} />
      </Pressable>
    );
  }
  return (
    <Stack
      style={{
        flex: 1,
        paddingHorizontal: 18,
        paddingBottom: 72,
        paddingTop: 8,
      }}
    >
      <View style={between}>
        <Tool label="Back" icon={ChevronLeft} onPress={back} />
        <Pressable
          style={{ ...row, minHeight: 44, flexShrink: 1 }}
          accessibilityRole="button"
          accessibilityLabel="Portfolio"
          onPress={() => show("Portfolio")}
        >
          <Landmark size={21} color={c.brand} />
          <Text kind="heading-sm">{entity || "Mehta family"}</Text>
          <ChevronDown size={16} color={c.brand} />
        </Pressable>
        <Text kind="caption">30 Jun 2026</Text>
      </View>
      <ScrollView ref={view}>
        {page === "Overview" ? (
          <Stack>
            <AllocationRing
              label="Wealth by asset class"
              data={byClass.map((a) => ({
                label: a[0].groups[0],
                value: totals(a, period)[1],
                color: color(a[0]),
              }))}
              onSelect={(i) => go("Positions", byClass[i][0].groups[0])}
            >
              {!large && center}
            </AllocationRing>
            {large && center}
            <View style={between}>
              <Text kind="heading-md">Allocation</Text>
              <Text kind="caption">{list.length} positions</Text>
            </View>
            <View>
              {byClass.map((a) => {
                const name = a[0].groups[0],
                  v = totals(a, period)[1];
                return line(
                  name,
                  a.length + (a.length === 1 ? " position" : " positions"),
                  short(v),
                  () => go("Positions", name),
                  color(a[0]),
                  ((100 * v) / total).toFixed(1) + "%",
                );
              })}
            </View>
          </Stack>
        ) : (
          <Stack>
            <Text kind="heading-lg" style={{ textAlign: "center" }}>
              {page}
            </Text>
            {page === "Entities" ? (
              <>
                <Text>All entities · {money(totals(assets, period)[1])}</Text>
                <View>
                  {entities.map((name) => {
                    const a = assets.filter((r) => r.groups[1] === name),
                      v = totals(a, period)[1];
                    return line(
                      name,
                      a.length +
                        " positions · " +
                        ((100 * v) / totals(assets, period)[1]).toFixed(1) +
                        "%",
                      short(v),
                      () => select(name),
                      undefined,
                      undefined,
                      a,
                    );
                  })}
                </View>
              </>
            ) : (
              <>
                {performance ? (
                  <>
                    <Tabs
                      options={periods}
                      value={periods[period]}
                      onChange={(p) => change(periods.indexOf(p))}
                    />
                    <Stack
                      style={{
                        ...corners(22),
                        padding: 18,
                        backgroundColor: c["background-selected"],
                      }}
                    >
                      <Text kind="caption">Change in wealth</Text>
                      <View style={between}>
                        <Text kind="metric-md">{money(gain)}</Text>
                        {returnLabel(rate)}
                      </View>
                      <Text kind="caption">Opening value · {money(start)}</Text>
                    </Stack>
                    <Text kind="heading-md">Return by position</Text>
                  </>
                ) : (
                  <View style={between}>
                    <Button
                      variant="secondary"
                      onPress={() => show("Asset class")}
                    >
                      {group || "All asset classes"}
                    </Button>
                    <Text kind="label-lg">
                      {short(totals(positions, period)[1])}
                    </Text>
                  </View>
                )}
                <View>
                  {positions.map((a) =>
                    line(
                      a.name,
                      performance ? short(a.v) : a.groups[1],
                      performance ? returnLabel(a.rates[period]) : short(a.v),
                      () => {
                        inspect(a);
                        write(notes[a.id] ?? "");
                      },
                      color(a),
                      notes[a.id] ? "Note saved" : undefined,
                    ),
                  )}
                </View>
              </>
            )}
          </Stack>
        )}
      </ScrollView>
      <Tabs
        options={tabs}
        value={page}
        onChange={(p) => go(p)}
        renderIcon={(n, color) => {
          const Icon = icons[tabs.indexOf(n)];
          return <Icon color={color} size={22} />;
        }}
      />
      <Sheet
        title={active?.name ?? modal}
        close={() => {
          show("");
          inspect(undefined);
        }}
      >
        <Stack>
          {active ? (
            <>
              <Text kind="metric-md">{money(active.v)}</Text>
              {[...dimensions, "1Y return"].map((d, i) => (
                <View style={between} key={d}>
                  <Text kind="caption">{d}</Text>
                  <Text>{active.groups[i] ?? percent(active.rates[0])}</Text>
                </View>
              ))}
              <Field
                label="Investment note"
                value={note}
                onChange={write}
                multiline
                maxLength={900}
              />
              <Button
                onPress={() => {
                  set({ ...notes, [active.id]: note.trim() });
                  inspect(undefined);
                }}
              >
                Save note
              </Button>
            </>
          ) : (
            (modal === "Portfolio"
              ? ["All entities", ...entities]
              : ["All asset classes", ...byClass.map((a) => a[0].groups[0])]
            ).map((v, i) => (
              <Button
                key={v}
                variant="quiet"
                onPress={() =>
                  modal === "Portfolio"
                    ? select(i ? v : "")
                    : go("Positions", i ? v : "")
                }
              >
                {v}
              </Button>
            ))
          )}
        </Stack>
      </Sheet>
    </Stack>
  );
}
