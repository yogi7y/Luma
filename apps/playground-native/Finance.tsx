import React, { useState, useRef } from "react";
import { View, ScrollView, Pressable } from "react-native";
import {
  Stack,
  Button,
  Field,
  SearchField,
  CurrencyField,
  Dropdown,
  Text,
  TrendChart,
  Tabs,
  useColors,
  corners,
} from "@luma/native";
import {
  Orbit,
  House,
  ArrowLeftRight,
  CreditCard,
  Wallet,
  ArrowUpRight,
  ArrowDownLeft,
  Repeat2,
  Banknote,
  Search,
  ChevronDown,
  ChevronLeft,
  Eye,
  EyeOff,
} from "lucide-react-native";
import {
  initial,
  accounts,
  numbers,
  cash,
  holders,
  cards,
  ranges,
  date,
  period,
  balance,
  trend,
  matches,
  payment,
  record,
  save,
  lock,
  type Entry,
  type Payment,
} from "./ledger";
import { Tool, row, Sheet, useWorkspace } from "./Workspace";
const routes = ["Home", "Accounts", "Activity", "Cards"],
  icons = [House, Wallet, ArrowLeftRight, CreditCard],
  ops = [Repeat2, ArrowUpRight, ArrowDownLeft, Banknote],
  moves = ["Transfer", "Send", "Request", "Deposit"];
const between = { ...row, justifyContent: "space-between" } as const;
export function Finance({ back }: { back: () => void }) {
  const c = useColors(),
    [s, set] = useWorkspace("finance", initial),
    [page, route] = useState("Home"),
    [account, choose] = useState(-1),
    [range, span] = useState(30),
    [cursor, seek] = useState(30),
    [mask, hide] = useState(false),
    [q, search] = useState(""),
    [modal, show] = useState(""),
    [detail, inspect] = useState<Entry>(),
    [draft, edit] = useState<Payment>(),
    [error, report] = useState(""),
    [notice, say] = useState("");
  const view = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const home = page === "Home",
    overview = home || page === "Accounts",
    list = s.rows.filter((r) => matches(r, account, q)),
    pending = s.pending.filter((r) => matches(r, account, q)),
    total = balance(s, account),
    delta = total - balance(s, account, range),
    money = (n: number) => (mask ? "••••••" : cash(n));
  const transfer = draft?.action === "Transfer",
    out = transfer || draft?.action === "Send",
    requested = s.pending.some((r) => r.id === detail?.id);
  function close() {
    show("");
    inspect(undefined);
    edit(undefined);
    report("");
  }
  function go(name: string) {
    close();
    route(name);
    search("");
    say("");
    view.current?.scrollTo?.({ y: 0, animated: false });
  }
  function entry(r: Entry) {
    const Icon =
      r.kind === "Transfer"
        ? Repeat2
        : r.kind === "Debit card"
          ? CreditCard
          : r.cents > 0
            ? ArrowDownLeft
            : ArrowUpRight;
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={r.name}
        key={r.id}
        onPress={() => inspect(r)}
        style={{
          ...row,
          borderBottomWidth: 1,
          borderColor: c.edge,
          paddingVertical: 12,
        }}
      >
        <View style={{ ...corners(14), backgroundColor: c.soft, padding: 10 }}>
          <Icon size={20} color={c.brand} />
        </View>
        <Stack gap={4} style={{ flex: 1 }}>
          <Text kind="label-lg">{r.name}</Text>
          <Text kind="caption" style={{ color: c.mute }}>
            {date(r.age)} · {accounts[r.account]}
          </Text>
        </Stack>
        <Text
          kind="label-md"
          style={{ color: r.cents > 0 ? c.success : c.ink }}
        >
          {money(r.cents)}
        </Text>
      </Pressable>
    );
  }
  const tiles = accounts.map((a, i) => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={a}
      accessibilityState={{ selected: i === account }}
      key={a}
      style={{
        ...corners(17),
        backgroundColor: account === i ? c["background-selected"] : c.soft,
        padding: 16,
        marginRight: home ? 10 : 0,
        marginBottom: 8,
        minWidth: 160,
        gap: 8,
      }}
      onPress={() => {
        choose(account === i ? -1 : i);
        seek(range);
        view.current?.scrollTo?.({ y: 0 });
      }}
    >
      <Text kind="label-md">
        {a} · {numbers[i]}
      </Text>
      <Text kind="heading-md">{money(balance(s, i))}</Text>
    </Pressable>
  ));
  return (
    <Stack
      style={{
        flex: 1,
        paddingHorizontal: 16,
        paddingBottom: 72,
        paddingTop: 8,
      }}
    >
      <View style={between}>
        <View style={{ width: page === "Activity" ? 44 : 96 }}>
          <Tool icon={ChevronLeft} label="Back" onPress={back} />
        </View>
        <Text kind="heading-md" style={{ flex: 1, textAlign: "center" }}>
          {home ? "Meridian Labs" : page}
        </Text>
        <Tool
          label={mask ? "Show amounts" : "Hide amounts"}
          icon={mask ? Eye : EyeOff}
          onPress={() => hide(!mask)}
        />
        {page !== "Activity" && (
          <Tool
            label="Search activity"
            icon={Search}
            onPress={() => go("Activity")}
          />
        )}
      </View>
      <ScrollView ref={view} keyboardShouldPersistTaps="handled">
        {!!notice && (
          <Text accessibilityLiveRegion="polite" style={{ color: c.success }}>
            {notice}
          </Text>
        )}
        {overview ? (
          <Stack>
            <View style={between}>
              <Text kind="label-md">
                {accounts[account] ?? "Total balance"}
              </Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="History range"
                style={{ ...row, minHeight: 44 }}
                onPress={() => show("Balance history")}
              >
                <Text>{period(range)}</Text>
                <ChevronDown size={16} color={c.brand} />
              </Pressable>
            </View>
            <Text kind="metric-lg">{money(total)}</Text>
            <Text style={{ color: delta < 0 ? c.danger : c.success }}>
              {!mask && delta >= 0 ? "+" : ""}
              {money(delta)} · past {range} days
            </Text>
            {!mask && (
              <TrendChart
                compact
                label="Daily balance"
                data={trend(s, account, range)}
                selected={cursor}
                onSelect={seek}
                unit="USD"
              />
            )}
            <View style={between}>
              {moves.map((m, i) => {
                const Icon = ops[i];
                return (
                  <Pressable
                    key={m}
                    accessibilityRole="button"
                    accessibilityLabel={m}
                    onPress={() => edit(payment(m, account))}
                    style={{ flexGrow: 1, alignItems: "center", gap: 8 }}
                  >
                    <View
                      style={{
                        ...corners(20),
                        backgroundColor: c["background-selected"],
                        padding: 14,
                      }}
                    >
                      <Icon size={25} color={c.brand} />
                    </View>
                    <Text kind="label-md">{m}</Text>
                  </Pressable>
                );
              })}
            </View>
            {home ? (
              <>
                <View style={between}>
                  <Text kind="heading-md">Accounts</Text>
                  <Button variant="quiet" onPress={() => go("Accounts")}>
                    View all
                  </Button>
                </View>
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  {tiles}
                </ScrollView>
              </>
            ) : (
              <View>{tiles}</View>
            )}
            <View style={between}>
              <Text kind="heading-md">Recent activity</Text>
              <Button variant="quiet" onPress={() => go("Activity")}>
                View all
              </Button>
            </View>
            <View>{list.slice(0, 5).map(entry)}</View>
          </Stack>
        ) : page === "Activity" ? (
          <Stack>
            <SearchField
              label="Find transactions"
              value={q}
              onChange={search}
            />
            <Dropdown
              label="Filter accounts"
              options={["All accounts", ...accounts]}
              value={accounts[account] ?? "All accounts"}
              clearable={false}
              onChange={(v) => choose(accounts.indexOf(v ?? ""))}
            />
            {!!pending.length && (
              <>
                <Text kind="heading-md">Pending requests</Text>
                {pending.map(entry)}
                <Text kind="heading-md">Transactions</Text>
              </>
            )}
            <View>{list.map(entry)}</View>
            {!list.length && !pending.length && (
              <Text>No matching transactions</Text>
            )}
          </Stack>
        ) : (
          holders.map((name, i) => (
            <Stack key={name} style={{ marginBottom: 24 }}>
              <Stack
                gap={32}
                style={{
                  ...corners(20),
                  backgroundColor:
                    i === 0
                      ? c.brand
                      : i === 1
                        ? c.ink
                        : c["background-selected"],
                  padding: 22,
                }}
              >
                {[
                  <View key="debit" style={between}>
                    <Orbit size={26} color={[c.on, c.paper, c.ink][i]} />
                    <Text style={{ color: [c.on, c.paper, c.ink][i] }}>
                      Debit
                    </Text>
                  </View>,
                  <Text
                    key="digits"
                    kind="heading-md"
                    style={{ color: [c.on, c.paper, c.ink][i] }}
                  >
                    •••• •••• •••• {cards[i]}
                  </Text>,
                  <Text key="name" style={{ color: [c.on, c.paper, c.ink][i] }}>
                    {name}
                  </Text>,
                ]}
              </Stack>
              <View style={between}>
                <Text>{s.locked[i] ? "Locked" : "Active"}</Text>
                <Button variant="secondary" onPress={() => set(lock(s, i))}>
                  {s.locked[i] ? "Unlock card" : "Lock card"}
                </Button>
              </View>
            </Stack>
          ))
        )}
      </ScrollView>
      <Tabs
        options={routes}
        value={page}
        onChange={go}
        renderIcon={(name, color) => {
          const Icon = icons[routes.indexOf(name)];
          return <Icon size={21} color={color} />;
        }}
      />
      <Sheet
        title={draft ? draft.action + " money" : (detail?.name ?? modal)}
        close={close}
      >
        {draft ? (
          <Stack>
            <Text kind="caption">
              Local preview only. No money or messages will be sent.
            </Text>
            <Dropdown
              label={out ? "From" : "To"}
              options={accounts}
              value={accounts[draft.from]}
              clearable={false}
              onChange={(v) =>
                v && edit({ ...draft, from: accounts.indexOf(v) })
              }
            />
            <Text kind="caption">
              {money(balance(s, draft.from))} available
            </Text>
            {transfer ? (
              <Dropdown
                label="To"
                options={accounts}
                value={accounts[draft.to]}
                clearable={false}
                onChange={(v) =>
                  v && edit({ ...draft, to: accounts.indexOf(v) })
                }
              />
            ) : (
              <Field
                label={out ? "Recipient" : "Payer"}
                value={draft.who}
                maxLength={48}
                onChange={(who) => edit({ ...draft, who })}
              />
            )}
            <CurrencyField
              label="Amount (USD)"
              value={draft.amount}
              onChange={(amount) => edit({ ...draft, amount })}
            />
            <Field
              label="Memo"
              maxLength={140}
              value={draft.memo}
              onChange={(memo) => edit({ ...draft, memo })}
            />
            {!!error && <Text style={{ color: c.danger }}>{error}</Text>}
            <Button
              onPress={() => {
                const next = record(s, draft);
                if (typeof next === "string") return report(next);
                set(next);
                if (draft.action === "Request") {
                  choose(-1);
                  go("Activity");
                } else close();
                say(
                  draft.action === "Request"
                    ? "Payment request saved"
                    : transfer
                      ? "Transfer recorded"
                      : "Transaction recorded",
                );
              }}
            >
              {"Record " + draft.action.toLowerCase()}
            </Button>
          </Stack>
        ) : detail ? (
          <Stack>
            <Text kind="metric-md">{money(detail.cents)}</Text>
            <Text>
              {accounts[detail.account]} · {numbers[detail.account]} ·{" "}
              {date(detail.age)}, 2026
            </Text>
            <Text>{requested ? "Payment requested" : detail.kind}</Text>
            <Field
              label="Memo"
              maxLength={140}
              value={detail.memo}
              onChange={(memo) => inspect({ ...detail, memo })}
            />
            <Button
              onPress={() => {
                set(save(s, detail));
                close();
                say(requested ? "Payment recorded" : "Memo saved");
              }}
            >
              {requested ? "Mark received" : "Save memo"}
            </Button>
          </Stack>
        ) : (
          <Stack>
            {ranges.map((n) => (
              <Button
                key={n}
                variant={range === n ? "primary" : "secondary"}
                onPress={() => {
                  span(n);
                  seek(n);
                  close();
                }}
              >
                {period(n)}
              </Button>
            ))}
          </Stack>
        )}
      </Sheet>
    </Stack>
  );
}
