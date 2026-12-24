import React, { useState } from "react";
import { ScrollView, View, Pressable } from "react-native";
import {
  Stack,
  Text,
  TrendChart,
  Button,
  Tabs,
  useColors,
  corners,
} from "@luma/native";
import {
  ChevronLeft,
  ChevronDown,
  CalendarDays,
  Search,
  MousePointer2,
  BriefcaseBusiness,
  Camera,
  Mail,
  Globe,
  Ellipsis,
  FileText,
  MapPin,
  TrendingUp,
  TrendingDown,
} from "lucide-react-native";
import { Tool, row, Sheet } from "./Workspace";
const sites = ["monsoon.studio", "notes.monsoon.studio"],
  ranges = [7, 14, 30, 90],
  metrics = ["Visitors", "Pageviews", "Bounce rate"],
  groups = ["Sources", "Pages", "Countries"];
const rows = [
  [
    "Web search",
    "Direct",
    "Professional network",
    "Photo feed",
    "Newsletter",
    "Image search",
    "Other",
  ],
  ["/", "/work", "/studio", "/journal", "/contact", "/services"],
  [
    "India",
    "United States",
    "United Kingdom",
    "Germany",
    "Canada",
    "Australia",
  ],
];
const symbols = [
  Search,
  MousePointer2,
  BriefcaseBusiness,
  Camera,
  Mail,
  Globe,
  Ellipsis,
];
const fmt = (n: number, i = 0) =>
  i === 2 ? n.toFixed(1) + "%" : Math.round(n).toLocaleString("en-US");
function split(total: number, group: number) {
  const weights = [
    [37, 24, 15, 10, 7, 4, 3],
    [34, 23, 16, 12, 9, 6],
    [48, 21, 13, 8, 6, 4],
  ][group];
  let rest = total;
  return weights.map((w, i) => {
    const v = i === weights.length - 1 ? rest : Math.round((total * w) / 100);
    rest -= v;
    return v;
  });
}
function traffic(site: number, days: number, offset: number) {
  const samples = Array.from({ length: days }, (_, i) => {
    const t = i + offset - days + 30 + site * 6,
      n = Math.round(
        (site ? 0.32 : 1) *
          (950 +
            3 * t +
            135 * Math.sin(t * 0.74) +
            105 * Math.cos(t * 1.25) +
            240 * Math.exp(-((t - 21) ** 2) / 5) +
            95 * Math.sin(t * 0.33)),
      );
    return [
      n,
      Math.round(n * (2.4 + 0.47 * Math.sin(t * 0.48))),
      38 + 5 * Math.cos(t * 0.72) - 0.075 * t,
    ];
  });
  const sum = (k: number) => samples.reduce((s, r) => s + r[k], 0);
  return {
    samples,
    values: [
      sum(0),
      sum(1),
      samples.reduce((s, r) => s + r[0] * r[2], 0) / sum(0),
    ],
  };
}
const between = { ...row, justifyContent: "space-between" } as const;
export function Analytics({ back }: { back: () => void }) {
  const c = useColors(),
    [site, setSite] = useState(0),
    [days, range] = useState(30),
    [metric, choose] = useState(0),
    [group, setGroup] = useState(0),
    [cursor, select] = useState(21),
    [sheet, show] = useState("");
  const { samples, values } = traffic(site, days, 0),
    previous = traffic(site, days, -days).values,
    change = (values[metric] / previous[metric] - 1) * 100,
    up = change >= 0,
    Icon = up ? TrendingUp : TrendingDown,
    color = up !== (metric === 2) ? c.success : c.danger;
  const data = samples.map((s, i) => ({
    label: new Date(Date.UTC(2026, 5, 31 + i - days)).toLocaleDateString(
      "en-US",
      { timeZone: "UTC", month: "short", day: "numeric" },
    ),
    value: +s[metric].toFixed(1),
  }));
  const counts = split(values[0], group),
    next = (group + 1) % 3,
    detail = counts[rows[group].indexOf(sheet)];
  return (
    <ScrollView
      contentContainerStyle={{
        paddingHorizontal: 20,
        paddingTop: 12,
        paddingBottom: 100,
      }}
    >
      <View style={between}>
        <View style={{ ...row, gap: 0 }}>
          <Tool label="Back" icon={ChevronLeft} onPress={back} />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Website"
            onPress={() => show("Website")}
            style={row}
          >
            <Text kind="heading-md">{sites[site]}</Text>
            <ChevronDown size={16} color={c.ink} />
          </Pressable>
        </View>
        <Text kind="label-sm" style={{ color: c.success }}>
          {site ? 8 : 24} online
        </Text>
      </View>
      <View style={{ ...between, marginTop: 20 }}>
        <Text style={{ color: c.mute }}>{metrics[metric]}</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Date range"
          style={{ ...row, minHeight: 44 }}
          onPress={() => show("Date range")}
        >
          <CalendarDays size={17} color={c.ink} />
          <Text kind="label-md">Last {days} days</Text>
          <ChevronDown size={15} color={c.ink} />
        </Pressable>
      </View>
      <View style={row}>
        <Text kind="metric-lg">{fmt(values[metric], metric)}</Text>
        <View
          style={{
            ...row,
            ...corners(12),
            padding: 6,
            backgroundColor: c.soft,
          }}
        >
          <Icon size={16} color={color} />
          <Text style={{ color }}>{Math.abs(change).toFixed(1)}%</Text>
        </View>
      </View>
      <TrendChart
        label={metrics[metric]}
        unit={metric === 2 ? "%" : metrics[metric].toLowerCase()}
        data={data}
        selected={cursor}
        onSelect={select}
      />
      <View style={{ ...row, marginVertical: 18 }}>
        {metrics.map((m, i) => (
          <Pressable
            key={m}
            accessibilityRole="button"
            accessibilityLabel={m}
            accessibilityState={{ selected: i === metric }}
            style={{
              ...corners(14),
              backgroundColor: i === metric ? c["background-selected"] : c.soft,
              padding: 10,
              flexGrow: 1,
              flexBasis: 88,
            }}
            onPress={() => choose(i)}
          >
            <Text kind="caption">{m}</Text>
            <Text kind="heading-sm">{fmt(values[i], i)}</Text>
          </Pressable>
        ))}
      </View>
      <Tabs
        options={groups}
        value={groups[group]}
        onChange={(v) => setGroup(groups.indexOf(v))}
      />
      <View style={{ ...between, margin: 12 }}>
        <Text kind="caption">{["Source", "Page", "Country"][group]}</Text>
        <Text kind="caption">Visitors</Text>
      </View>
      {counts.map((n, i) => {
        const label = rows[group][i],
          Mark = group === 0 ? symbols[i] : group === 1 ? FileText : MapPin;
        return (
          <Pressable
            key={label}
            accessibilityRole="button"
            accessibilityLabel={label}
            style={{ ...between, padding: 10, minHeight: 46, marginBottom: 4 }}
            onPress={() => show(label)}
          >
            <View
              style={{
                ...corners(10),
                position: "absolute",
                left: 0,
                top: 0,
                bottom: 0,
                width: `${(85 * n) / counts[0]}%`,
                backgroundColor: c["background-selected"],
              }}
            />
            <View style={row}>
              <Mark color={c.mute} size={17} />
              <Text>{label}</Text>
            </View>
            <Text kind="label-md">{fmt(n)}</Text>
          </Pressable>
        );
      })}
      <Sheet title={sheet} close={() => show("")}>
        <Stack>
          {detail !== undefined ? (
            <>
              <Text>
                {data[0].label} – {data[days - 1].label}
              </Text>
              <Text kind="metric-md">{fmt(detail)} visitors</Text>
              <Text kind="heading-md">{groups[next]}</Text>
              {split(detail, next).map((n, i) => (
                <View key={i} style={between}>
                  <Text>{rows[next][i]}</Text>
                  <Text kind="label-md">{fmt(n)}</Text>
                </View>
              ))}
            </>
          ) : (
            (sheet === "Website"
              ? sites
              : ranges.map((d) => "Last " + d + " days")
            ).map((s, i) => (
              <Button
                key={s}
                variant={
                  (sheet === "Website" ? site === i : ranges[i] === days)
                    ? "secondary"
                    : "quiet"
                }
                onPress={() => {
                  if (sheet === "Website") setSite(i);
                  else {
                    range(ranges[i]);
                    select(Math.round((ranges[i] - 1) * 0.72));
                  }
                  show("");
                }}
              >
                {s}
              </Button>
            ))
          )}
        </Stack>
      </Sheet>
    </ScrollView>
  );
}
