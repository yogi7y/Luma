export const owners = ["Mira Shah", "Kabir Rao", "Tara Bhat", "Neil Bose"],
  stages = ["Lead", "Qualified", "Proposal", "Negotiation", "Won", "Lost"];
const names =
  "Copperleaf|Lantern|Penfold|Seabrook|Citrine|Juniper|Loomfield|Cliffside|Tempo House|Clearwell|Ambercrest|Quarry|Ash & Elm|Letterpress|Pinewell|Facet|Marigold|Paperkite".split(
    "|",
  );
const people =
  "Aditya Menon|Sarah Chen|Riya Kapoor|Karthik Nair|Ananya Das|Leo Bennett|Tanvi Mehta|Arjun Roy|Maya Patel|Aditi Bose|James Cole|Kavya Jain|Sana Khan|Emma Liu|Vikram Rao|Diya Shah|Varun Sethi|Alex Park".split(
    "|",
  );
export const day = (n: number) => {
  let d = new Date();
  d.setDate(d.getDate() + n);
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
};
export const date = (s: string) =>
    new Date(s + "T12:00").toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }),
  money = (n: number) =>
    "₹" + Number(n).toLocaleString("en-IN", { maximumFractionDigits: 2 });
const seed: Deal[] = names.map((co, i) => ({
  id: i + 1,
  co,
  person: people[i],
  email:
    people[i].split(" ")[0].toLowerCase() +
    "@" +
    co.toLowerCase().replace(/[^a-z]/g, "") +
    ".example",
  title: [
    "Enterprise rollout",
    "Team expansion",
    "Annual renewal",
    "API partnership",
    "Growth plan",
    "India pilot",
    "Platform upgrade",
    "Product analytics",
    "Design systems",
    "Sales enablement",
    "Cloud migration",
    "Partner program",
    "Regional rollout",
    "Team workspace",
    "Data integration",
    "Enterprise plan",
    "Onboarding",
    "Security review",
  ][i],
  stage: [3, 2, 1, 4, 2, 0, 3, 1, 4, 0, 2, 1, 3, 4, 0, 2, 1, 5][i],
  value:
    [24, 8.5, 16, 32, 12.5, 5, 18, 9, 21, 4.5, 26, 15, 8, 22, 7, 13, 16, 6][i] *
    100000,
  owner: [0, 1, 2, 0, 3, 2, 1][i % 7],
  due: day(
    [4, 7, 12, -1, 9, 19, 5, 17, -3, 26, 10, 14, 3, -5, 21, 13, 24, -2][i],
  ),
  age: [0, 1, 3, 2, 0, 5, 1, 4, 3, 8, 2, 3, 0, 9, 12, 6, 2, 15][i],
  log: [
    {
      type: "Note",
      text: [
        "Procurement requested an updated quote for 180 seats.",
        "Discussed additional seats with the product team.",
        "Shared the revised annual pricing with finance.",
        "Reviewed onboarding milestones with the India team.",
      ][i % 4],
      when: date(day(-i % 4)),
    },
    ...(i % 3 === 0 && i !== 3
      ? [
          {
            type: "Task",
            text: [
              "Send revised order form",
              "Confirm the rollout dates",
              "Schedule a technical review",
              "Follow up with finance",
              "Book a pilot kickoff",
              "Share the security checklist",
            ][i / 3],
            when: date(day(1 + (i % 4))),
          },
        ]
      : []),
  ],
}));
export type Deal = {
  id: number;
  co: string;
  title: string;
  person: string;
  email: string;
  stage: number;
  owner: number;
  value: number;
  age: number;
  due: string;
  log: { text: string; type: string; when: string; done?: boolean }[];
};
export function pipeline() {
  return { rows: seed, stars: [1, 3, 7] };
}
export function fresh(stage = 0): Deal {
  return {
    id: 0,
    co: "",
    person: "",
    email: "",
    title: "",
    value: 0,
    stage,
    owner: 0,
    age: 0,
    due: day(14),
    log: [],
  };
}
export function valid(d: Deal) {
  return (
    [d.title, d.co, d.person].every((v) => v.trim()) &&
    /^\S+@\S+\.\S+$/.test(d.email) &&
    d.value >= 0 &&
    d.value <= 999999999 &&
    /^\d{4}-\d\d-\d\d$/.test(d.due) &&
    !isNaN(Date.parse(d.due)) &&
    new Date(d.due).toISOString().startsWith(d.due)
  );
}
export function activity(d: Deal, text: string, type = "Activity") {
  return { ...d, age: 0, log: [{ text, type, when: date(day(0)) }, ...d.log] };
}
export function update(d: Deal, changes: Partial<Deal>) {
  let next = { ...d, ...changes };
  if (next.owner !== d.owner)
    next = activity(next, "Assigned to " + owners[next.owner]);
  if (next.stage !== d.stage)
    next = activity(next, "Moved to " + stages[next.stage]);
  return next;
}
export function matches(d: Deal, query: string, stage: number, owner: number) {
  return (
    (owner < 0 || owner === d.owner) &&
    (stage < 0 || stage === d.stage) &&
    [d.co, d.title, d.person, d.email, stages[d.stage], owners[d.owner]]
      .join(" ")
      .toLowerCase()
      .includes(query.trim().toLowerCase())
  );
}
export function total(rows: Deal[]) {
  return money(rows.reduce((sum, d) => sum + d.value, 0));
}
export const textFields = {
  co: "Company",
  title: "Deal name",
  person: "Contact name",
  email: "Email",
  due: "Close date",
};
export const attributes = ["stage", "owner"] as const;
