const data: [string, number, string, string, number, string, number][] = [
  ["Assagao", 8200, "4.98", "Courtyard home", 0, "Goa", 4],
  ["Alibag", 11400, "4.92", "Pool villa", 1, "Maharashtra", 8],
  ["Manali", 5850, "4.96", "Forest cabin", 2, "Himachal Pradesh", 2],
  ["Varkala", 6700, "4.89", "Beach cottage", 3, "Kerala", 6],
  ["Siolim", 9400, "4.94", "Garden villa", 25, "Goa", 6],
  ["Bandra", 6350, "4.91", "Design studio", 4, "Mumbai", 2],
  ["Nainital", 8450, "4.97", "Lakeside lodge", 7, "Uttarakhand", 4],
  ["Mussoorie", 7100, "4.86", "Hillside hideaway", 10, "Uttarakhand", 4],
  ["Coorg", 7400, "4.95", "Woodland retreat", 17, "Karnataka", 4],
  ["Srinagar", 9800, "4.93", "Snow cabin", 9, "Kashmir", 6],
  ["Ooty", 5700, "4.85", "Country house", 15, "Tamil Nadu", 6],
  ["Karjat", 11700, "4.99", "Pool house", 13, "Maharashtra", 8],
  ["Anjuna", 8900, "4.96", "Sunlit loft", 28, "Goa", 4],
  ["Candolim", 11600, "4.97", "Private oasis", 27, "Goa", 6],
  ["Pune", 7100, "4.94", "Modern apartment", 20, "Maharashtra", 4],
  ["Panaji", 6900, "4.88", "Old town apartment", 23, "Goa", 2],
  ["Kovalam", 12300, "4.96", "Beach resort", 14, "Kerala", 4],
  ["Morjim", 14900, "4.9", "Seaside suite", 16, "Goa", 4],
  ["Jaipur", 11200, "4.94", "Boutique hotel", 12, "Rajasthan", 4],
  ["Udaipur", 15900, "4.97", "Luxury resort", 11, "Rajasthan", 6],
  ["Mumbai", 12800, "4.93", "City hotel", 21, "Maharashtra", 2],
  ["New Delhi", 9650, "4.87", "Deluxe suite", 8, "Delhi", 2],
];
export const stays = data.map(
  ([city, rate, rating, kind, pic, state, capacity], id) => ({
    city,
    rate,
    rating,
    kind,
    pic,
    state,
    capacity,
    id,
    favorite: +rating >= 4.94,
  }),
);
export const groups: [string, number[]][] = [
  ["Popular homes for a long weekend", [0, 1, 4, 5, 11, 12, 13, 15]],
  ["Cabins and country retreats", [2, 6, 8, 9, 10, 7]],
  ["Along the coast", [3, 4, 12, 13, 0, 1]],
  ["Three stays to compare", [0, 2, 1]],
];
export const tabs = ["Homes", "Hotels", "Saved"],
  sorts = ["Recommended", "Lowest price", "Highest rating"];
export const defaults = {
  where: "",
  arrival: "",
  count: 2,
  max: 20000,
  fav: false,
  sort: sorts[0],
};
export const guests = (n: number) => n + (n === 1 ? " guest" : " guests");
export const options = (n: number) =>
  Array.from({ length: n }, (_, i) => guests(i + 1));
export const money = (n: number, usd = false) =>
  usd ? "$" + (n / 85).toFixed(2) : "₹" + n.toLocaleString("en-IN");
export function results(
  q: typeof defaults,
  tab: string,
  saved: number[],
  group = -1,
): [string, number[]][] {
  if (
    tab === tabs[0] &&
    group < 0 &&
    Object.entries(defaults).every(([k, v]) => q[k as keyof typeof q] === v)
  )
    return groups;
  const list = (
    group < 0 ? stays : groups[group][1].map((i) => stays[i])
  ).filter(
    (s) =>
      (tab === "Saved"
        ? saved.includes(s.id)
        : tab === "Hotels"
          ? s.id >= 16
          : s.id < 16) &&
      s.rate <= q.max &&
      (!q.fav || s.favorite) &&
      s.capacity >= q.count &&
      [s.city, s.state, s.kind]
        .join(" ")
        .toLowerCase()
        .includes(q.where.trim().toLowerCase()),
  );
  if (q.sort === sorts[1]) list.sort((a, b) => a.rate - b.rate);
  if (q.sort === sorts[2]) list.sort((a, b) => +b.rating - +a.rating);
  return [
    [
      group >= 0
        ? groups[group][0]
        : tab === "Homes"
          ? q.where
            ? "Stays in " + q.where
            : "Available homes"
          : tab === "Hotels"
            ? tab
            : "Saved stays",
      list.map((s) => s.id),
    ],
  ];
}
export const gallery = [0, 4, 5, 1, 2],
  captions = [
    "Sunlit living room",
    "Open kitchen",
    "Garden and exterior",
    "Outdoor pool",
    "Cabin among trees",
  ],
  title = "Courtyard home near the village",
  review =
    "We spent our mornings on the terrace and walked everywhere. Maya sent clear directions and made check-in easy.";
export function iso(d = new Date()) {
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
}
export const next = (d: number) =>
  iso(new Date(new Date().getFullYear(), new Date().getMonth() + 1, d));
export const fmt = (s: string) =>
  new Date(s + "T12:00").toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
export function nights(a: string, b: string) {
  return a >= iso() && b > a ? (Date.parse(b) - Date.parse(a)) / 86400000 : 0;
}
export const initial = () => ({
  saved: [1],
  start: next(12),
  end: next(15),
  count: 2,
});
export const toggle = (a: number[], id: number) =>
  a.includes(id) ? a.filter((i) => i !== id) : [...a, id];
