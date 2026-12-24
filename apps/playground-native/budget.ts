import { useState } from "react";
export const cats = [
  "Dining out",
  "Groceries",
  "Shopping",
  "Transport",
  "Housing",
  "Subscriptions",
  "Health",
  "Income",
];
export const accounts = ["Checking • 4612", "Credit • 1805", "Cash"],
  budgets = [8500, 13000, 7000, 4500, 35000, 2000, 3000];
const sample: [number, string, number, number, number, number?][] = [
  [23, "Lunch delivery", 0, 648, 0, 1],
  [23, "Blue Door Coffee", 0, 380, 1],
  [23, "Fresh market", 1, 1374, 0],
  [22, "Cab ride", 3, 426, 1, 1],
  [22, "Clothing store", 2, 2799, 0, 1],
  [22, "Film subscription", 5, 649, 1],
  [21, "Produce market", 1, 2130, 1],
  [21, "Coffee bar", 0, 312, 2],
  [20, "Pharmacy", 6, 1195, 0, 1],
  [19, "Metro recharge", 3, 1000, 0],
  [18, "Online store", 2, 2450, 1],
  [17, "Grocery delivery", 1, 1222, 0],
  [16, "Music subscription", 5, 139, 1],
  [15, "Freelance design", 7, 21500, 0],
  [14, "Petrol", 3, 1750, 1],
  [12, "Dinner", 0, 2875, 1],
  [10, "Fitness club", 6, 1550, 0],
  [9, "Bookshop", 2, 954, 2],
  [8, "Supermarket", 1, 3580, 0],
  [6, "Home cleaning", 4, 1800, 1],
  [5, "Internet", 5, 999, 0],
  [4, "Dinner delivery", 0, 1050, 1],
  [3, "Apartment rent", 4, 28500, 0],
  [2, "Corner store", 1, 2921, 1],
  [1, "Studio salary", 7, 118500, 0],
];
export const months = ["December 2026", "November 2026", "October 2026"],
  reviews = ["All statuses", "Needs review", "Reviewed"];
export const money = (v: number) =>
  (v < 0 ? "−" : "") +
  "₹" +
  Math.abs(v).toLocaleString("en-IN", { maximumFractionDigits: 2 });
export function seedBudget() {
  return {
    items: [12, 11, 10].flatMap((m) =>
      sample.map(([day, name, c, v, a, p], idx) => ({
        id: m * 100 + idx,
        date: "2026-" + m + "-" + String(day).padStart(2, "0"),
        name,
        c,
        v: v + (idx % 4 === 0 ? (12 - m) * 58 : 0),
        a,
        p: !!p && m === 12,
        note: "",
      })),
    ),
    limits: {} as Record<string, number[]>,
  };
}
type Budget = ReturnType<typeof seedBudget>;
type Entry = Budget["items"][number];
const sum = (values: number[]) =>
  values.reduce((n, v) => n + Math.round(v * 100), 0) / 100;
const valid = (s: string) =>
  /^\d+(\.\d{1,2})?$/.test(s) && +s > 0 && +s <= 9999999;
export function useBudget(
  data: Budget,
  set: (v: Budget) => void,
  native = false,
) {
  const [month, choose] = useState(months[0]),
    [page, route] = useState(native ? "Spending" : "Transactions"),
    [q, search] = useState(""),
    [cat, filter] = useState(-1),
    [account, select] = useState(-1),
    [review, check] = useState(0),
    [limit, cap] = useState(-1),
    [amount, price] = useState(""),
    [split, divide] = useState(false),
    [other, second] = useState(""),
    [c2, assign] = useState(1),
    [confirm, ask] = useState(false),
    [draft, edit] = useState<Entry>();
  const prefix = "2026-" + (12 - months.indexOf(month)),
    limits = data.limits[prefix] ?? budgets,
    items = data.items.filter((x) => x.date.startsWith(prefix)),
    list = items
      .filter(
        (t) =>
          (account < 0 || t.a === account) &&
          (cat < 0 || cat === t.c) &&
          (!review || t.p === (review === 1)) &&
          [t.name, t.note, t.v, cats[t.c], accounts[t.a]]
            .join(" ")
            .toLowerCase()
            .includes(q.trim().toLowerCase()),
      )
      .sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id);
  const active = native || page === "Budget" ? items : list,
    values = budgets.map((_, i) =>
      sum(active.filter((t) => t.c === i).map((t) => t.v)),
    ),
    spent = sum(values),
    income = sum(active.filter((t) => t.c === 7).map((t) => t.v)),
    left = sum(limits) - spent,
    groups = values.map((v, i) => ({ v, i })).sort((a, b) => b.v - a.v);
  function go(p: string, category = -1) {
    route(p);
    filter(category);
    check(["Needs review", "Review"].includes(p) ? 1 : 0);
    search("");
    select(accounts.indexOf(p));
  }
  function start(t?: Entry) {
    edit(
      t ?? {
        id: 0,
        date: prefix + "-23",
        name: "",
        note: "",
        a: Math.max(0, account),
        c: Math.max(0, cat),
        v: 0,
        p: review === 1,
      },
    );
    price(t ? String(t.v) : "");
    divide(false);
    second("");
    assign(t?.c === 1 ? 0 : 1);
    ask(false);
  }
  function close() {
    edit(undefined);
    cap(-1);
  }
  function changeLimit(i: number) {
    cap(i);
    price(String(limits[i]));
  }
  function remove() {
    if (!confirm) {
      ask(true);
      return;
    }
    set({ ...data, items: data.items.filter((t) => t.id !== draft?.id) });
    close();
  }
  const dividing = split && draft?.c !== 7,
    ok =
      valid(amount) &&
      (limit >= 0
        ? +amount >= 1
        : !!draft?.name.trim() &&
          draft.date >= "2026-10-01" &&
          draft.date <= "2026-12-31" &&
          (!dividing || (valid(other) && +other < +amount)));
  function save() {
    if (!ok) return;
    if (limit >= 0)
      set({
        ...data,
        limits: {
          ...data.limits,
          [prefix]: limits.map((n, i) => (i === limit ? +amount : n)),
        },
      });
    else if (draft) {
      const entry = {
        ...draft,
        name: draft.name.trim(),
        id: draft.id || Date.now(),
        v: sum([+amount, dividing ? -Number(other) : 0]),
      };
      set({
        ...data,
        items: [
          entry,
          ...(dividing
            ? [{ ...entry, id: Date.now() + 1, c: c2, v: +other }]
            : []),
          ...data.items.filter((t) => t.id !== entry.id),
        ],
      });
      choose(months[12 - Number(entry.date.slice(5, 7))]);
      if (!draft.id)
        go(
          native && ["Spending", "Budget"].includes(page)
            ? page
            : native
              ? "Activity"
              : "Transactions",
        );
    }
    close();
  }
  function toggle(t: Entry) {
    set({
      ...data,
      items: data.items.map((x) => (x === t ? { ...x, p: !x.p } : x)),
    });
  }
  return {
    month,
    choose,
    page,
    go,
    q,
    search,
    cat,
    filter,
    account,
    select,
    review,
    check,
    limit,
    amount,
    price,
    split: dividing,
    divide,
    other,
    second,
    c2,
    assign,
    confirm,
    draft,
    edit,
    prefix,
    limits,
    items,
    list,
    values,
    spent,
    income,
    left,
    groups,
    start,
    close,
    changeLimit,
    remove,
    ok,
    save,
    toggle,
  };
}
