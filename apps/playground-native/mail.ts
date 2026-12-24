export const members = [
    "Mira Shah",
    "Arjun Rao",
    "Leah Kim",
    "Kabir Patel",
    "Unassigned",
  ],
  teams = ["Support", "Billing", "Onboarding", "Technical"];
const initial: [
  string,
  string,
  string,
  number,
  number,
  number,
  string,
  number,
][] = [
  [
    "Anika Mehta",
    "Papertrail",
    "Bengaluru",
    1,
    0,
    2,
    "Perfect, thank you! Will the updated invoice show our GST number too?",
    0,
  ],
  [
    "Daniel Brooks",
    "Relay",
    "London",
    3,
    4,
    5,
    "Our webhook keeps timing out. Is there a way to replay the failed events?",
    1,
  ],
  [
    "Rohan Kapoor",
    "Monsoon",
    "Mumbai",
    2,
    1,
    8,
    "I’ve invited the rest of my team but two people haven’t received the email.",
    0,
  ],
  [
    "Maya Chen",
    "Orbit",
    "Singapore",
    0,
    0,
    14,
    "Can I export last month’s activity to a CSV file?",
    0,
  ],
  [
    "Varun Nair",
    "Fold",
    "Kochi",
    1,
    4,
    21,
    "We upgraded yesterday but the dashboard still shows our old plan.",
    1,
  ],
  [
    "Sofia Martins",
    "Index",
    "Lisbon",
    0,
    2,
    28,
    "Thanks for your help with the new workspace. That fixed it!",
    0,
  ],
  [
    "Kabir Jain",
    "Point North",
    "Delhi",
    3,
    3,
    35,
    "The mobile app closes when I try to open a report. I’m on iOS 18.",
    0,
  ],
  [
    "Priya Sen",
    "Kindred",
    "Pune",
    2,
    0,
    46,
    "Could you help us move our project history over from our trial account?",
    1,
  ],
  [
    "Evan Lee",
    "Bridge",
    "Seoul",
    1,
    1,
    62,
    "Where do I update the email for monthly receipts?",
    0,
  ],
  [
    "Ishita Rao",
    "Gather",
    "Chennai",
    0,
    4,
    87,
    "Is there a limit on how many guests I can add to a workspace?",
    1,
  ],
  [
    "Aarav Bansal",
    "Mosaic",
    "Jaipur",
    3,
    3,
    125,
    "Search is only showing results from this week. Are older records archived?",
    0,
  ],
  [
    "Laura Wilson",
    "Signal",
    "Austin",
    2,
    0,
    143,
    "We’d like to schedule a product walkthrough for our new admins.",
    1,
  ],
  [
    "Aditi Patel",
    "Patch",
    "Ahmedabad",
    1,
    2,
    185,
    "I’m waiting on approval from our finance team. Can we revisit this tomorrow?",
    0,
  ],
  [
    "Ryan Liu",
    "Kernel",
    "Sydney",
    3,
    0,
    196,
    "All sorted. The integration is connected again.",
    0,
  ],
];
export function seedInbox() {
  const minute = 60000,
    now = Date.now();
  return initial.map(
    ([name, company, city, team, owner, ago, text, channel], i) => {
      let time = now - ago * minute;
      return {
        id: 4318 - i,
        name,
        company,
        city,
        team,
        owner,
        channel,
        email:
          name.split(" ")[0].toLowerCase() +
          "@" +
          company.toLowerCase().replaceAll(" ", "") +
          ".example",
        plan: ["Business", "Pro", "Starter"][i % 3],
        time,
        status: i === 13 ? 2 : i === 12 ? 1 : 0,
        until: i === 12 ? now + 86400000 : 0,
        priority: i === 1 || i === 6,
        unread: [1, 2, 4, 7, 9].includes(i),
        tags: i
          ? [
              [
                "Export",
                "API",
                "Invitations",
                "Reports",
                "Upgrade",
                "Workspace",
                "Mobile",
                "Migration",
                "Receipts",
                "Seats",
                "Search",
                "Demo",
                "Renewal",
                "Integration",
              ][i],
            ]
          : ["Invoice", "GST"],
        draft: ["", ""],
        messages: [
          ...(i
            ? []
            : [
                [
                  0,
                  "Hi! We switched to the annual Business plan this morning. Could you help me get a revised invoice for our finance team?",
                  time - 15 * minute,
                ],
                [3, "Assigned to Mira Shah in Billing", time - 14 * minute],
                [
                  1,
                  "Hi Anika, happy to help. Can you confirm the workspace name and the invoice number?",
                  time - 12 * minute,
                ],
                [
                  0,
                  "It’s Papertrail, and the invoice is INV-2084. We also changed our billing address last week.",
                  time - 10 * minute,
                ],
                [
                  2,
                  "Annual payment confirmed. Billing address matches the new company profile.",
                  time - 8 * minute,
                ],
                [
                  1,
                  "I’ve updated the address and requested a fresh copy. You’ll find it under Settings → Billing → Invoices in a few minutes.",
                  time - 5 * minute,
                ],
              ]),
          [0, text, time],
        ] as [number, string, number][],
      };
    },
  );
}
export const snippets = [
  [
    "Acknowledge request",
    "I’m looking into this now. I’ll follow up here as soon as I have an update.",
  ],
  [
    "Ask for more detail",
    "Could you share the steps you took and a screenshot of what you saw? Please hide any private details.",
  ],
  [
    "Confirm resolution",
    "Is everything working as expected now? I’m here if you need anything else.",
  ],
  [
    "Invoice details",
    "Yes, your GST number will appear on the revised invoice. You can check it under Settings → Billing → Tax details.",
  ],
];
export const articles = [
  [
    "Download an invoice",
    "To download an invoice, open Settings → Billing → Invoices. Select the billing period and choose Download PDF.",
  ],
  [
    "Resend an invitation",
    "Go to Settings → Members → Pending invitations. Open the menu next to the email and select Resend.",
  ],
  [
    "Export workspace data",
    "Open Settings → Data → Export. Select a date range and choose CSV, then click Create export.",
  ],
];
export type Ticket = ReturnType<typeof seedInbox>[number];
export const folders = ["Inbox", "Snoozed", "Resolved"],
  queues = [
    "All",
    "Mine",
    "Unassigned",
    "Unread",
    "Priority",
    ...teams,
    ...members.slice(0, 4),
  ],
  orders = ["Newest first", "Oldest first", "Priority first"];
export function filterMail(
  all: Ticket[],
  status: number,
  scope: string,
  query: string,
  order: number,
) {
  return all
    .filter(
      (x) =>
        x.status === status &&
        (scope === "All" ||
          (scope === "Mine" && x.owner === 0) ||
          (scope === "Unassigned" && x.owner === 4) ||
          (scope === "Unread" && x.unread) ||
          (scope === "Priority" && x.priority) ||
          teams[x.team] === scope ||
          members[x.owner] === scope) &&
        [
          x.name,
          x.company,
          x.email,
          teams[x.team],
          ...x.tags,
          ...x.messages.map((m) => m[1]),
        ]
          .join(" ")
          .toLowerCase()
          .includes(query.trim().toLowerCase()),
    )
    .sort((a, b) =>
      order === 1
        ? a.time - b.time
        : (order === 2 ? +b.priority - +a.priority : 0) || b.time - a.time,
    );
}
export function age(t: number) {
  const n = Math.floor((Date.now() - t) / 60000);
  return n < 1
    ? "now"
    : n < 60
      ? n + "m"
      : n < 1440
        ? Math.floor(n / 60) + "h"
        : Math.floor(n / 1440) + "d";
}
export const stamp = (t: number) =>
  new Date(t).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
export const initials = (x: Ticket) =>
  x.name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2);
export const snippet = (x: Ticket) =>
  x.messages.filter((m) => m[0] !== 3).at(-1)?.[1] || "New conversation";
export function log(x: Ticket, body: string, kind = 3): Ticket {
  const time = Date.now();
  return { ...x, time, messages: [...x.messages, [kind, body, time]] };
}
export function draft(x: Ticket, mode: number, text: string) {
  return { ...x, draft: x.draft.map((v, i) => (i === mode ? text : v)) };
}
export function send(x: Ticket, mode: number, close = false) {
  const body = x.draft[mode].trim();
  return body
    ? log(
        { ...draft(x, mode, ""), status: close ? 2 : mode ? x.status : 0 },
        body,
        mode + 1,
      )
    : x;
}
export function wake(all: Ticket[]) {
  return all.map((x) =>
    x.status === 1 && x.until <= Date.now()
      ? log({ ...x, status: 0 }, "Returned to inbox")
      : x,
  );
}
