const DAY = 86400000;
export const today = Math.floor((Date.now() + 19800000) / DAY),
  iso = (d: number) => new Date(d * DAY).toISOString().slice(0, 10),
  date = (d: number, yr = false) =>
    new Date(d * DAY).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      ...(yr ? { year: "numeric" } : {}),
      timeZone: "UTC",
    });
export const num = (n: number) => Math.round(n).toLocaleString("en-US"),
  pct = (n: number) => Number(n.toFixed(1)) + "%",
  dur = (n: number) =>
    Math.floor(Math.round(n) / 60) +
    "m " +
    String(Math.round(n) % 60).padStart(2, "0") +
    "s";
export const sites = ["monsoon.studio", "notes.monsoon.studio"],
  titles = [
    "Unique visitors",
    "Total visits",
    "Total pageviews",
    "Views per visit",
    "Bounce rate",
    "Visit duration",
  ];
export const display = [num, num, num, (n: number) => n.toFixed(2), pct, dur],
  metrics = ["visitors", "visits", "views", "depth", "bounce", "duration"];
export const groups = [
  ["Traffic sources", "source", "channel", "campaign"],
  ["Top pages", "page", "entry", "exit"],
  ["Locations", "country", "city"],
  ["Devices", "device", "browser", "os"],
];
export const labels: Record<string, string> = {
  source: "Source",
  channel: "Channel",
  campaign: "Campaign",
  page: "Page",
  entry: "Entry page",
  exit: "Exit page",
  country: "Country",
  city: "City",
  device: "Device",
  browser: "Browser",
  os: "OS",
};
export const tabs: Record<string, string> = {
  source: "Sources",
  channel: "Channels",
  campaign: "Campaigns",
  page: "Pages",
  entry: "Entry",
  exit: "Exit",
  country: "Countries",
  city: "Cities",
  device: "Size",
  browser: "Browser",
  os: "OS",
};
const src: [string, string, string, number, string][] = [
  ["Web search", "Organic search", "Organic", 35, "search"],
  ["Direct / None", "Direct", "None", 23, "mouse-pointer-2"],
  ["Professional network", "Organic social", "Studio updates", 12, "link"],
  ["Photo feed", "Paid social", "Winter collection", 8, "link"],
  ["Newsletter", "Email", "Monthly digest", 7, "mail"],
  ["Portfolio", "Referral", "Portfolio", 5, "globe"],
  ["Image search", "Organic search", "Organic", 4, "search"],
  ["Design directory", "Referral", "Portfolio", 3, "globe"],
  ["Forum", "Organic social", "Community", 2, "link"],
  ["Private search", "Organic search", "Organic", 1, "search"],
];
const geo: [string, string, number][] = [
  ["Bengaluru", "India", 25],
  ["Mumbai", "India", 13],
  ["New Delhi", "India", 10],
  ["New York", "United States", 9],
  ["San Francisco", "United States", 8],
  ["London", "United Kingdom", 8],
  ["Pune", "India", 6],
  ["Singapore", "Singapore", 5],
  ["Berlin", "Germany", 4],
  ["Toronto", "Canada", 4],
  ["Sydney", "Australia", 3],
  ["Paris", "France", 3],
  ["Tokyo", "Japan", 2],
];
const device: [string, string, string, number][] = [
  ["Desktop", "Atlas", "Desktop A", 31],
  ["Desktop", "Horizon", "Desktop B", 16],
  ["Mobile", "Atlas", "Mobile A", 24],
  ["Mobile", "Horizon", "Mobile B", 16],
  ["Desktop", "Sparrow", "Desktop C", 4],
  ["Desktop", "Glacier", "Desktop A", 4],
  ["Tablet", "Horizon", "Tablet OS", 3],
  ["Tablet", "Atlas", "Mobile A", 2],
];
const paths = [
  [
    "/",
    "/work",
    "/work/nila",
    "/studio",
    "/contact",
    "/journal",
    "/work/tamarind",
    "/services",
    "/journal/type-in-india",
    "/careers",
    "/work/mitti",
    "/journal/colour-studies",
  ],
  [
    "/",
    "/articles",
    "/design-tokens",
    "/about",
    "/newsletter",
    "/archive",
    "/kerala-field-notes",
    "/resources",
    "/type-in-india",
    "/authors",
    "/book-reviews",
    "/colour-studies",
  ],
];
const options: Record<string, string[]> = {
  source: src.map((r) => r[0]),
  channel: src.map((r) => r[1]),
  campaign: src.map((r) => r[2]),
  country: geo.map((r) => r[1]),
  city: geo.map((r) => r[0]),
  device: device.map((r) => r[0]),
  browser: device.map((r) => r[1]),
  os: device.map((r) => r[2]),
};

export type Filters = Record<string, string[]>;
type Sample = {
  day: number;
  hour: number;
  source: string;
  channel: string;
  campaign: string;
  city: string;
  country: string;
  device: string;
  browser: string;
  os: string;
  entry: string;
  page: string[];
  exit: string;
  visitors: number;
  visits: number;
  views: number;
  bounces: number;
  seconds: number;
};
const cache = new Map<string, Sample[]>();
export function choices(site: number, key: string) {
  return [...new Set(options[key] ?? paths[site])];
}
function generate(day: number, site: number) {
  const id = site + ":" + day;
  const existing = cache.get(id);
  if (existing) return existing;
  let seed = (day * 901711 + site * 31337) >>> 0;
  function rand() {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  function weighted<T extends (number | string)[]>(arr: T[], index: number): T {
    let r = rand() * 100;
    return (
      arr.find((item) => (r -= Number(item[index])) < 0) || arr[arr.length - 1]
    );
  }
  const weekend = [0, 6].includes(new Date(day * DAY).getUTCDay()),
    pages = paths[site],
    rows: Sample[] = [];
  const volume =
    (site ? 510 : 1560) *
    (weekend ? 0.68 : 1) *
    (0.81 + 0.41 * rand()) *
    (1 + 0.085 * Math.sin(day * 0.56)) *
    Math.exp(Math.max(-2, (day - today) * 0.0032)) *
    (day % 19 === 3 ? 1.42 : 1);
  for (let hour = 0; hour < 24; hour++) {
    const peak =
      0.13 +
      0.99 * Math.exp(-Math.pow((hour - 13) / 5.9, 2)) +
      0.48 * Math.exp(-Math.pow((hour - 20) / 3.6, 2));
    const count = Math.round(((volume * peak) / 16) * (0.75 + rand() * 0.5));
    for (let j = 0; j < Math.min(12, count); j++) {
      const [source, channel, campaign] = weighted(src, 3),
        [city, country] = weighted(geo, 2),
        [size, browser, os] = weighted(device, 3);
      const visitors = Math.floor(count / 12) + (j < count % 12 ? 1 : 0),
        visits = visitors + Math.round(visitors * rand() * 0.28);
      const bounced = rand() < (size === "Mobile" ? 0.53 : 0.38),
        depth = bounced ? 1 : 2 + Math.floor(rand() * 4);
      const entry = pages[Math.floor(Math.pow(rand(), 2.7) * pages.length)],
        page = [entry];
      while (page.length < depth) {
        const p = pages[Math.floor(Math.pow(rand(), 1.65) * pages.length)];
        if (!page.includes(p)) page.push(p);
      }
      rows.push({
        day,
        hour,
        source,
        channel,
        campaign,
        city,
        country,
        device: size,
        browser,
        os,
        entry,
        page,
        exit: page[page.length - 1],
        visitors,
        visits,
        views: visits * depth,
        bounces: bounced ? visits : 0,
        seconds: bounced
          ? 0
          : Math.round(visits * (depth - 1) * (33 + rand() * 105)),
      });
    }
  }
  if (cache.size > 380) cache.delete(cache.keys().next().value!);
  cache.set(id, rows);
  return rows;
}
function aggregate(rows: Sample[]): Record<string, number> {
  let visitors = 0,
    visits = 0,
    views = 0,
    bounces = 0,
    seconds = 0;
  for (const r of rows) {
    visitors += r.visitors;
    visits += r.visits;
    views += r.views;
    bounces += r.bounces;
    seconds += r.seconds;
  }
  return {
    visitors,
    visits,
    views,
    depth: views / (visits || 1),
    bounce: (bounces * 100) / (visits || 1),
    duration: seconds / (visits || 1),
  };
}
export function initial() {
  return {
    site: 0,
    start: today - 30,
    days: 30,
    compare: "Previous period",
    custom: today - 60,
    metric: 0,
    filters: {} as Filters,
    saved: [] as { site: number; name: string; filters: Filters }[],
    interval: "Daily",
    type: "line",
    dims: groups.map((g) => g[1]),
  };
}
export type Settings = ReturnType<typeof initial>;
function dimensions(row: Sample, key: string) {
  return key === "page" ? row.page : [String(row[key as keyof Sample])];
}
export function period(
  start: number,
  { site, days, filters, interval }: Settings,
) {
  const criteria = Object.entries(filters);
  const rows = Array.from({ length: days }, (_, i) => generate(start + i, site))
    .flat()
    .filter((row) =>
      criteria.every(([key, allowed]) =>
        dimensions(row, key).some((v) => allowed.includes(v)),
      ),
    );
  const hourly = interval === "Hourly",
    step = interval === "Weekly" ? 7 : 1;
  const chunks = Array.from(
    { length: hourly ? 24 : Math.ceil(days / step) },
    (): Sample[] => [],
  );
  for (const r of rows)
    chunks[hourly ? r.hour : Math.floor((r.day - start) / step)].push(r);
  const points = chunks.map((chunk, i) => ({
    label: hourly ? i + ":00" : date(start + i * step),
    values: aggregate(chunk),
  }));
  function report(key: string) {
    const buckets = new Map<string, Sample[]>();
    for (const row of rows)
      for (const value of dimensions(row, key)) {
        if (!buckets.has(value)) buckets.set(value, []);
        buckets.get(value)!.push(row);
      }
    return Array.from(buckets, ([name, group]) => ({
      name,
      values: aggregate(group),
    }));
  }
  return {
    name:
      days === 1
        ? date(start, true)
        : date(start) + " – " + date(start + days - 1, true),
    totals: aggregate(rows),
    report,
    points,
  };
}
export function comparison({ compare, start, days, custom }: Settings) {
  if (compare === "Off") return null;
  if (compare === "Custom period") return custom;
  if (compare === "Year over year") {
    const d = new Date(start * DAY);
    return d.setUTCFullYear(d.getUTCFullYear() - 1) / DAY;
  }
  return start - days;
}
export function download(
  state: Settings,
  active: ReturnType<typeof period>,
  prior: ReturnType<typeof period> | null,
) {
  const rows = [["Website", "Period", "Report", "Value", ...titles, "Filters"]];
  const filter = Object.entries(state.filters)
    .map(([k, v]) => labels[k] + " = " + v.join(" or "))
    .join(" and ");
  for (const set of [active, prior]) {
    if (!set) continue;
    function append(report: string, label: string, v: Record<string, number>) {
      rows.push([
        sites[state.site],
        set!.name,
        report,
        label,
        ...metrics.map((k) => String(+v[k].toFixed(2))),
        filter,
      ]);
    }
    append("Total", set === active ? "Selected" : "Comparison", set.totals);
    for (const p of set.points) append(state.interval, p.label, p.values);
    for (const key of Object.keys(labels))
      for (const r of set.report(key)) append(labels[key], r.name, r.values);
  }
  const csv = rows
    .map((row) => row.map((v) => '"' + v.replaceAll('"', '""') + '"').join(","))
    .join("\r\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([csv], { type: "text/csv;charset=utf-8" }),
  );
  a.download = sites[state.site] + "-" + iso(state.start) + ".csv";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
