export const documents = [
  "Project brief",
  "Interview notes",
  "Release checklist",
  "Accessibility audit",
  "Sprint plan",
  "Research summary",
  "Onboarding guide",
  "Design review",
];
export const activity = [
  ["Updated project brief", "2 min ago"],
  ["Added a sketch", "1 hr ago"],
  ["Shared interview notes", "2 hr ago"],
  ["Reviewed the release checklist", "4 hr ago"],
  ["Published a research summary", "Yesterday"],
  ["Revised the sprint plan", "Monday"],
  ["Archived the first draft", "Sunday"],
  ["Added the onboarding guide", "Friday"],
] as const;
export const tabExamples = {
  segmented: {
    title: "Segmented",
    label: "Booking status",
    views: {
      Upcoming: "Studio visit · Friday, 10:00 am",
      Past: "Design review · Monday, 2:30 pm",
      Cancelled: "No cancelled bookings",
    },
  },
  underline: {
    title: "Underline",
    label: "Project details",
    views: {
      Overview: "Website refresh · 12 of 18 tasks complete",
      Updates: "Maya updated the launch checklist.",
      Files: "Launch checklist · Brand assets",
    },
  },
  pill: {
    title: "Pill",
    label: "Inbox",
    views: {
      All: "8 conversations",
      Unread: "3 unread conversations",
      Flagged: "2 flagged conversations",
    },
  },
};
