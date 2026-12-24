const seed: [number, string, number, number, string][] = [
  [0, "Harbor Payments", 1826520, 0, "ACH in"],
  [0, "Design tools", -9600, 0, "Debit card"],
  [1, "Atlas Design Co.", -248000, 0, "Wire"],
  [1, "Staff payroll", -1649430, 1, "ACH out"],
  [2, "Issue tracking", -8000, 0, "Debit card"],
  [3, "Northwind Labs", 4220000, 0, "Wire"],
  [4, "Cloud hosting", -348152, 0, "Debit card"],
  [6, "Index funds", 168030, 3, "Dividend"],
  [8, "Bridge Studio", 1745200, 0, "ACH in"],
  [9, "Staff payroll", -1454000, 1, "ACH out"],
  [10, "Studio Savings", 42160, 2, "Interest"],
  [12, "Harbor Payments", 2423720, 0, "ACH in"],
  [13, "Team docs", -18000, 0, "Debit card"],
  [14, "Lattice Works", -648000, 0, "ACH out"],
  [16, "Broadway Partners", 2192600, 0, "Wire"],
  [18, "Staff payroll", -1620000, 1, "ACH out"],
  [20, "Orbit Capital", 3824100, 3, "Wire"],
  [21, "Canopy", -1273000, 0, "ACH out"],
  [23, "Harbor Payments", 2482700, 0, "ACH in"],
  [25, "Cloud storage", -392650, 0, "Debit card"],
  [26, "Pine Ventures", 2792100, 2, "Wire"],
  [27, "Card settlement", -1418400, 0, "ACH out"],
  [28, "Harbor Payments", 1380000, 0, "ACH in"],
];
export const accounts = ["Operating", "Payroll", "Reserves", "Treasury"],
  numbers = ["4918", "7304", "8612", "2296"],
  holders = ["Aarav Rao", "Isha Narang", "Ravi Kumar"],
  cards = [9367, 5102, 6703],
  ranges = [7, 30, 90],
  moves = ["Send", "Request", "Transfer", "Deposit"];
const opening = [13825216, 15984234, 24938000, 70165290];
export const cash = (n: number) =>
  (n < 0 ? "−" : "") +
  "$" +
  (Math.abs(n) / 100).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
export const date = (n: number) =>
  new Date(Date.UTC(2026, 11, 23 - n)).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
export const period = (n: number) => "Last " + n + " days";
export type Entry = {
  id: string;
  age: number;
  name: string;
  cents: number;
  account: number;
  kind: string;
  memo: string;
};
export function initial() {
  const rows: Entry[] = [0, 1, 2].flatMap((m) =>
    seed.map(([age, name, value, account, kind], i) => ({
      age: age + 30 * m,
      name,
      cents: Math.round(value * (1 + m * ((i % 3) - 1) * 0.08)),
      account,
      kind,
      id: "tx" + m + "-" + i,
      memo: "",
    })),
  );
  return {
    rows,
    pending: [] as Entry[],
    locked: [false, false, false],
    seq: 1,
  };
}
export type Ledger = ReturnType<typeof initial>;
export function balance(s: Ledger, account = -1, days = 0) {
  return s.rows.reduce(
    (sum, r) =>
      sum +
      (r.age >= days && (account < 0 || account === r.account) ? r.cents : 0),
    account < 0 ? opening.reduce((a, b) => a + b, 0) : opening[account],
  );
}
export function trend(s: Ledger, account: number, range: number) {
  return Array.from({ length: range + 1 }, (_, i) => ({
    label: date(range - i),
    value: balance(s, account, range - i) / 100,
  }));
}
export function matches(r: Entry, account: number, q: string) {
  return (
    (account < 0 || r.account === account) &&
    [r.name, r.kind, r.memo, accounts[r.account], cash(r.cents)]
      .join(" ")
      .toLowerCase()
      .includes(q.trim().toLowerCase())
  );
}
export function payment(action: string, account: number) {
  const from = Math.max(account, 0);
  return {
    action,
    from,
    to: (from + 1) % accounts.length,
    who: "",
    amount: "",
    memo: "",
  };
}
export type Payment = ReturnType<typeof payment>;
export function record(s: Ledger, p: Payment): Ledger | string {
  const { action, from, to, who, amount, memo } = p,
    transfer = action === "Transfer",
    out = transfer || action === "Send",
    v = Math.round(Number(amount) * 100);
  if (!/^\d+(\.\d{1,2})?$/.test(amount) || v < 1 || v > 9999999900)
    return "Enter an amount between $0.01 and $99,999,999.";
  if (transfer && from === to) return "Choose a different destination.";
  if (!transfer && !who.trim()) return "Enter a name or company.";
  if (out && v > balance(s, from)) return "Amount exceeds available balance.";
  const item: Entry = {
    age: 0,
    name: transfer ? accounts[to] : who.trim(),
    cents: out ? -v : v,
    account: from,
    kind: transfer ? "Transfer" : out ? "ACH out" : "ACH in",
    id: "m" + s.seq,
    memo,
  };
  const pair = transfer
    ? [
        {
          ...item,
          name: accounts[from],
          cents: v,
          account: to,
          id: item.id + "b",
        },
      ]
    : [];
  return {
    ...s,
    seq: s.seq + 1,
    ...(action === "Request"
      ? { pending: [item, ...s.pending] }
      : { rows: [item, ...pair, ...s.rows] }),
  };
}
export function save(s: Ledger, item: Entry) {
  return s.pending.some((r) => r.id === item.id)
    ? {
        ...s,
        pending: s.pending.filter((r) => r.id !== item.id),
        rows: [item, ...s.rows],
      }
    : { ...s, rows: s.rows.map((r) => (r.id === item.id ? item : r)) };
}
export function lock(s: Ledger, i: number) {
  return { ...s, locked: s.locked.map((v, j) => (j === i ? !v : v)) };
}
