export const stages = ["In progress", "Todo", "Backlog", "Done"] as const;
export const priorities = ["High", "Medium", "Low"] as const;
export const people = [
  "Alex Chen",
  "Mira Rao",
  "Jamie Kim",
  "Sam Park",
  "Unassigned",
] as const;
export const projects = ["Website", "Mobile", "Platform"] as const;
export type Issue = {
  id: number;
  title: string;
  status: (typeof stages)[number];
  priority: (typeof priorities)[number];
  assignee: (typeof people)[number];
  project: (typeof projects)[number];
};
const seed: Issue[] = [
  "Refine the pricing page layout",
  "Preserve filters on return",
  "Add previews to shared links",
  "Improve mobile keyboard navigation",
  "Check contrast in dark mode",
  "Move email delivery to a queue",
  "Update product screenshots",
  "Add offline drafts",
  "Include a timezone in exports",
  "Simplify account recovery",
  "Make search results easier to scan",
  "Restore the last open workspace",
].map((title, i) => ({
  id: 142 - i,
  title,
  status: stages[Math.floor(i / 3)],
  priority: priorities[(i + Math.floor(i / 3)) % 3],
  assignee: people[i % 5],
  project: projects[i % 3],
}));
export function loadIssues(read: () => string | null): Issue[] {
  try {
    const saved = JSON.parse(read() ?? "null");
    if (
      Array.isArray(saved) &&
      saved.length &&
      new Set(saved.map((issue) => issue.id)).size === saved.length &&
      saved.every(
        (issue) =>
          Number.isSafeInteger(issue.id) &&
          typeof issue.title === "string" &&
          projects.includes(issue.project) &&
          people.includes(issue.assignee) &&
          priorities.includes(issue.priority) &&
          stages.includes(issue.status),
      )
    )
      return saved;
  } catch {
    /* Storage may be disabled. */
  }
  return seed;
}
export function matches(issue: Issue, view: string) {
  switch (view) {
    case "All issues":
      return true;
    case "My issues":
      return issue.assignee === people[0];
    case "Active":
      return issue.status === "In progress" || issue.status === "Todo";
    default:
      return view === issue.project;
  }
}
