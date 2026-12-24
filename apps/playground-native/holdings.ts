export const classes = [
    "Public equity",
    "Fixed income",
    "Private equity",
    "Real assets",
    "Cash & equivalents",
  ],
  entities = [
    "Mehta Family Trust",
    "AM Holdings",
    "Mehta Foundation",
    "Directly owned",
  ],
  banks = [
    "Cedar Wealth",
    "River Bank",
    "Granite Securities",
    "Held away",
    "Summit Bank",
  ];
const seed: [string, number, number, number, number, number, number, number][] =
  [
    ["Large Cap 50 Index Fund", 0, 0, 0, 68452340, 15.8, 4.4, 1.2],
    ["Global Opportunities Fund", 0, 1, 2, 39352870, 11.3, -1.3, -0.72],
    ["Banking Equity", 0, 3, 1, 22680810, 7.21, 1.8, -0.4],
    ["Midcap Leaders PMS", 0, 2, 4, 16854100, 18.4, 5.25, 2.1],
    ["7.18% Government of India 2033", 1, 0, 1, 48240650, 7.6, 2.4, 0.64],
    ["Corporate Bond Fund", 1, 2, 0, 31800920, 7.95, 1.9, 0.5],
    ["Tax-free Infrastructure Bonds", 1, 3, 4, 13052630, 5.92, 1.35, 0.45],
    ["Growth Partners Fund III", 2, 1, 3, 58420350, 22.8, 6.2, 0],
    ["Seed Capital Fund II", 2, 0, 3, 26582400, -3.15, -1.6, 0],
    ["Office Parks REIT", 3, 0, 2, 22395250, 9.83, 2.67, 0.98],
    ["Bengaluru Commercial Property", 3, 1, 3, 35000000, 6.92, 0, 0],
    ["Gold ETF", 3, 3, 0, 12854100, 13.5, 3.9, 1.1],
    ["Overnight Fund", 4, 2, 1, 12584000, 5.8, 1.4, 0.42],
    ["Operating Cash", 4, 3, 4, 6845200, 2.6, 0.6, 0.2],
  ];
export const assets = seed.map(([name, c, e, b, v, ...rates], id) => ({
  id,
  name,
  groups: [classes[c], entities[e], banks[b]],
  v,
  rates,
}));
export type Holding = (typeof assets)[number];
export const initial = (): Record<number, string> => ({});
export const dimensions = ["Asset class", "Legal entity", "Custodian"];
export const money = (n: number) =>
  (n < 0 ? "−" : "") + "₹" + Math.round(Math.abs(n)).toLocaleString("en-IN");
export const short = (n: number) =>
  "₹" + (n >= 1e7 ? (n / 1e7).toFixed(2) + " Cr" : (n / 1e5).toFixed(2) + " L");
export const percent = (n: number) => n.toFixed(2) + "%";
export function totals(list: Holding[], period: number, rounded = true) {
  let start = 0,
    end = 0;
  for (const a of list) {
    end += a.v;
    const raw = a.v / (1 + a.rates[period] / 100);
    start += rounded ? Math.round(raw) : raw;
  }
  return [start, end, end - start, start ? ((end - start) / start) * 100 : 0];
}
export function groups(list: Holding[], index: number, period: number) {
  return [...new Set(list.map((a) => a.groups[index]))]
    .map((name) => {
      const children = list.filter((a) => a.groups[index] === name);
      return { name, children, values: totals(children, period) };
    })
    .sort((a, b) => b.values[1] - a.values[1]);
}
