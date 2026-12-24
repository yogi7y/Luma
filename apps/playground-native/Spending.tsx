import React, { useState } from "react";
import { View, ScrollView, Pressable, useWindowDimensions } from "react-native";
import {
  AllocationRing,
  Button,
  DatePicker,
  Dropdown,
  Field,
  ScreenHeader,
  Stack,
  Switch,
  Tabs,
  Text,
  corners,
  useColors,
} from "@luma/native";
import {
  ChartPie,
  Wallet,
  Receipt,
  CheckCircle,
  ChevronLeft,
  Plus,
  SlidersHorizontal,
  Utensils,
  ShoppingBasket,
  ShoppingBag,
  Car,
  House,
  Tv,
  HeartPulse,
  Briefcase,
} from "lucide-react-native";
import { wealthColors } from "@luma/core";
import { Sheet, Tool, row, useWorkspace } from "./Workspace";
import { months, seedBudget, useBudget, cats, accounts, money } from "./budget";
import { iso } from "./stays";
const pages = ["Spending", "Budget", "Activity", "Review"];
export function Spending({ back }: { back: () => void }) {
  const [data, set] = useWorkspace("budget", seedBudget),
    b = useBudget(data, set, true),
    d = b.draft,
    c = useColors(),
    colors = [...wealthColors(c.brand, c.ink), c.info, c.warn, c.success],
    large = useWindowDimensions().fontScale > 1.25,
    [sheet, show] = useState(""),
    [az, sort] = useState(false),
    [calendar, pick] = useState(false),
    between = { ...row, justifyContent: "space-between" } as const,
    rule = {
      ...row,
      paddingVertical: 14,
      borderBottomWidth: 1,
      borderColor: c.edge,
    },
    groups = az
      ? [...b.groups].sort((a, z) => cats[a.i].localeCompare(cats[z.i]))
      : b.groups;
  function close() {
    b.close();
    show("");
    pick(false);
  }
  function mark(i: number) {
    const Icon = [
      Utensils,
      ShoppingBasket,
      ShoppingBag,
      Car,
      House,
      Tv,
      HeartPulse,
      Briefcase,
    ][i];
    return (
      <View style={{ padding: 10, backgroundColor: c.desk, ...corners(16) }}>
        <Icon color={colors[i] ?? c.brand} size={21} />
      </View>
    );
  }
  function bar(v: number, max: number, i: number) {
    return (
      <View style={{ height: 7, backgroundColor: c.edge, ...corners(4) }}>
        <View
          style={{
            height: 7,
            ...corners(4),
            width: (Math.min(100, (v / max) * 100) + "%") as `${number}%`,
            backgroundColor: v > max ? c.danger : colors[i],
          }}
        />
      </View>
    );
  }
  function dropdown(
    label: string,
    options: string[],
    i: number,
    change: (n: number) => void,
  ) {
    return (
      <Dropdown
        label={label}
        options={options}
        value={options[i]}
        clearable={false}
        onChange={(v) => v && change(options.indexOf(v))}
      />
    );
  }
  const center = (
    <View style={{ alignItems: "center" }}>
      <Text kind="caption">Total spent</Text>
      <Text kind="heading-lg">{money(b.spent)}</Text>
      <Text kind="caption">
        {b.items.filter((t) => t.c !== 7).length} expenses
      </Text>
    </View>
  );
  return (
    <View style={{ flex: 1, paddingHorizontal: 18, paddingBottom: 68 }}>
      <ScreenHeader
        title={b.page === "Review" ? "Needs review" : b.page}
        leading={<Tool icon={ChevronLeft} label="Back" onPress={back} />}
        trailing={
          <Tool
            primary
            icon={Plus}
            label="Add transaction"
            onPress={() => b.start()}
          />
        }
      />
      <Button variant="quiet" onPress={() => show("Month")}>
        {b.month}
      </Button>
      <ScrollView
        key={b.page + b.month}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingBottom: 25 }}
      >
        {b.page === "Spending" ? (
          <>
            <AllocationRing
              label="Spending by category"
              data={b.groups.map(({ v, i }) => ({
                value: v,
                label: cats[i],
                color: colors[i],
              }))}
              onSelect={(i) => b.go("Activity", b.groups[i].i)}
            >
              {!large && center}
            </AllocationRing>
            {large && center}
            <View
              style={{
                ...between,
                padding: 18,
                marginVertical: 14,
                backgroundColor: c.desk,
                ...corners(20),
              }}
            >
              <View>
                <Text kind="caption">Income</Text>
                <Text kind="heading-md">{money(b.income)}</Text>
              </View>
              <View>
                <Text kind="caption">Net cash flow</Text>
                <Text
                  kind="heading-md"
                  style={{ color: b.income >= b.spent ? c.success : c.danger }}
                >
                  {money(b.income - b.spent)}
                </Text>
              </View>
            </View>
            <View style={between}>
              <Text kind="heading-md">Categories</Text>
              <Button variant="quiet" onPress={() => sort(!az)}>
                {az ? "Name" : "Amount"}
              </Button>
            </View>
            {groups.map(({ v, i }) => (
              <Pressable
                key={i}
                accessibilityRole="button"
                accessibilityLabel={cats[i]}
                style={rule}
                onPress={() => b.go("Activity", i)}
              >
                {mark(i)}
                <View style={{ flex: 1 }}>
                  <Text kind="label-md">{cats[i]}</Text>
                  <Text kind="caption">
                    {b.spent ? ((100 * v) / b.spent).toFixed(1) : 0}% of
                    spending
                  </Text>
                </View>
                <Text kind="label-lg">{money(v)}</Text>
              </Pressable>
            ))}
          </>
        ) : b.page === "Budget" ? (
          <>
            <Stack
              style={{
                padding: 20,
                backgroundColor: c.desk,
                ...corners(20),
                marginBottom: 22,
              }}
            >
              <Text>{b.left < 0 ? "Over budget" : "Left to spend"}</Text>
              <Text kind="metric-lg">{money(Math.abs(b.left))}</Text>
              {bar(b.spent, b.left + b.spent, 0)}
              <View style={between}>
                <Text>{money(b.spent)} spent</Text>
                <Text>{money(b.left + b.spent)} budget</Text>
              </View>
            </Stack>
            <Text kind="heading-md">Monthly limits</Text>
            {b.values.map((v, i) => (
              <Pressable
                key={i}
                accessibilityRole="button"
                accessibilityLabel={cats[i]}
                style={rule}
                onPress={() => b.changeLimit(i)}
              >
                {mark(i)}
                <View style={{ flex: 1, gap: 8 }}>
                  <View style={between}>
                    <Text kind="label-md">{cats[i]}</Text>
                    <Text kind="caption">
                      {money(v)} of {money(b.limits[i])}
                    </Text>
                  </View>
                  {bar(v, b.limits[i], i)}
                </View>
              </Pressable>
            ))}
          </>
        ) : (
          <>
            <View style={row}>
              <View style={{ flex: 1 }}>
                <Field
                  label="Search transactions"
                  value={b.q}
                  onChange={b.search}
                />
              </View>
              <Tool
                label="Filters"
                icon={SlidersHorizontal}
                onPress={() => show("Filters")}
              />
            </View>
            {(b.cat >= 0 || b.account >= 0) && (
              <Button variant="quiet" onPress={() => b.go(b.page)}>
                {[cats[b.cat], accounts[b.account]]
                  .filter(Boolean)
                  .join(" · ") + " ×"}
              </Button>
            )}
            {b.list.map((t, i) => (
              <View key={t.id}>
                {b.list[i - 1]?.date !== t.date && (
                  <Text style={{ marginTop: 20, color: c.mute }} kind="caption">
                    {new Date(t.date + "T12:00").toLocaleDateString("en-US", {
                      weekday: "long",
                      month: "short",
                      day: "numeric",
                    })}
                  </Text>
                )}
                <View style={rule}>
                  <Pressable
                    style={{ ...row, flex: 1 }}
                    accessibilityRole="button"
                    accessibilityLabel={t.name}
                    onPress={() => b.start(t)}
                  >
                    {mark(t.c)}
                    <View style={{ flex: 1 }}>
                      <Text kind="label-md">{t.name}</Text>
                      <Text kind="caption">
                        {cats[t.c]} · {accounts[t.a]}
                      </Text>
                    </View>
                    <Text>{money(t.c === 7 ? t.v : -t.v)}</Text>
                  </Pressable>
                  {t.p && (
                    <Tool
                      label={"Review " + t.name}
                      icon={CheckCircle}
                      onPress={() => b.toggle(t)}
                    />
                  )}
                </View>
              </View>
            ))}
            {!b.list.length && <Text>No transactions</Text>}
          </>
        )}
      </ScrollView>
      <Tabs
        options={pages}
        value={b.page}
        onChange={(v) => b.go(v)}
        renderIcon={(v, color) => {
          const Icon = [ChartPie, Wallet, Receipt, CheckCircle][
            pages.indexOf(v)
          ];
          return <Icon color={color} size={22} />;
        }}
      />
      <Sheet
        title={
          d
            ? d.id
              ? "Edit transaction"
              : "Add transaction"
            : b.limit >= 0
              ? cats[b.limit]
              : sheet
        }
        close={close}
      >
        <Stack>
          {sheet === "Month" ? (
            months.map((m) => (
              <Button
                key={m}
                variant={m === b.month ? "secondary" : "quiet"}
                onPress={() => {
                  b.choose(m);
                  close();
                }}
              >
                {m}
              </Button>
            ))
          ) : sheet === "Filters" ? (
            <>
              {dropdown(
                "Category",
                ["All categories", ...cats],
                b.cat + 1,
                (i) => b.filter(i - 1),
              )}
              {dropdown(
                "Account",
                ["All accounts", ...accounts],
                b.account + 1,
                (i) => b.select(i - 1),
              )}
              <Button onPress={close}>Apply filters</Button>
            </>
          ) : (
            <>
              {d && (
                <Field
                  label="Merchant or source"
                  maxLength={48}
                  value={d.name}
                  onChange={(name) => b.edit({ ...d, name })}
                />
              )}
              <Field
                label={d ? "Amount (₹)" : cats[b.limit] + " monthly limit (₹)"}
                value={b.amount}
                onChange={b.price}
                keyboardType="decimal-pad"
              />
              {d && (
                <>
                  {dropdown("Category", cats, d.c, (c) => b.edit({ ...d, c }))}
                  {dropdown("Account", accounts, d.a, (a) =>
                    b.edit({ ...d, a }),
                  )}
                  <Button variant="secondary" onPress={() => pick(!calendar)}>
                    {"Date · " + d.date}
                  </Button>
                  {calendar && (
                    <DatePicker
                      value={new Date(d.date + "T12:00")}
                      onChange={(v) => {
                        if (v) b.edit({ ...d, date: iso(v) });
                        pick(false);
                      }}
                    />
                  )}
                  {(d.date < "2026-10-01" || d.date > "2026-12-31") && (
                    <Text>Choose October through December 2026.</Text>
                  )}
                  <Field
                    label="Note"
                    value={d.note}
                    onChange={(note) => b.edit({ ...d, note })}
                  />
                  <Switch
                    label="Needs review"
                    value={d.p}
                    onChange={(p) => b.edit({ ...d, p })}
                  />
                  {d.c !== 7 && (
                    <Switch
                      label="Split expense"
                      value={!!b.split}
                      onChange={b.divide}
                    />
                  )}
                  {b.split && (
                    <>
                      {dropdown(
                        "Second category",
                        cats.slice(0, 7),
                        b.c2,
                        b.assign,
                      )}
                      <Field
                        label="Second amount"
                        value={b.other}
                        onChange={b.second}
                        keyboardType="decimal-pad"
                      />
                    </>
                  )}
                </>
              )}
              <Button
                disabled={!b.ok}
                onPress={() => {
                  b.save();
                  pick(false);
                }}
              >
                {d && !d.id ? "Add transaction" : "Save changes"}
              </Button>
              {!!d?.id && (
                <Button variant="destructive" onPress={b.remove}>
                  {b.confirm ? "Confirm deletion" : "Delete transaction"}
                </Button>
              )}
            </>
          )}
        </Stack>
      </Sheet>
    </View>
  );
}
