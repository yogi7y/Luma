import { useEffect, useState } from "react";
const documents = [
  "Release checklist",
  "Research notes",
  "Customer interviews",
  "Roadmap",
  "Design review",
  "Project brief",
  "Launch copy",
  "Brand assets",
];
const filters = ["All files", "Shared", "Starred"];
export const roles = ["Viewer", "Editor", "Admin"];
const names = [
  "Alex Chen",
  "John Doe",
  "Jamie Kim",
  "Arun Shah",
  "Amal Das",
  "Sofia Cruz",
  "Ravi Menon",
  "Tara Roy",
];
export function useTeam() {
  const [members, update] = useState(
      names.map((name, i) => ({
        name,
        role: roles[[1, 0, 1, 2, 0, 1, 0, 1][i]],
        status: i === 2 ? "Invited" : "Active",
      })),
    ),
    [q, search] = useState(""),
    [invite, show] = useState(false),
    [email, enter] = useState(""),
    [role, choose] = useState(roles[0]),
    [message, say] = useState(""),
    [error, warn] = useState("");
  function change(name: string, role: string) {
    update(members.map((t) => (t.name === name ? { ...t, role } : t)));
    say("Role updated for " + name);
  }
  function submit() {
    const name = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(name))
      return warn("Enter a valid email address.");
    if (members.some((t) => t.name === name))
      return warn("This address is already invited.");
    update([{ name, role, status: "Invited" }, ...members]);
    say("Invitation added for " + name);
    search("");
    show(false);
    enter("");
    choose(roles[0]);
    warn("");
  }
  const rows = members.filter((t) =>
    t.name.toLowerCase().includes(q.trim().toLowerCase()),
  );
  return {
    rows,
    count: rows.length + " member" + (rows.length === 1 ? "" : "s"),
    change,
    q,
    search,
    invite,
    show,
    email,
    enter,
    role,
    choose,
    submit,
    message,
    error,
  };
}
export const stages = ["Loading", "Empty", "Error", "Ready"];
export function useDocuments() {
  const [stage, show] = useState(stages[0]),
    [page, go] = useState(1),
    [filter, choose] = useState(filters[0]),
    [selected, select] = useState("");
  useEffect(() => {
    if (stage === "Loading") {
      const id = setTimeout(() => show("Ready"), 1600);
      return () => clearTimeout(id);
    }
  }, [stage]);
  const files = documents.filter(
    (_, i) => filter === filters[0] || i % 2 === filters.indexOf(filter) - 1,
  );
  return {
    filters,
    filter,
    change: (v: string) => {
      choose(v);
      go(1);
    },
    pages: Math.ceil(files.length / 3),
    stage,
    show,
    page,
    go,
    selected,
    select,
    files: files.slice((page - 1) * 3, page * 3),
  };
}
export const states = ["Planned", "In progress", "Done"],
  owners = ["John Doe", "Alex Chen", "Jamie Kim"],
  priorities = ["High", "Medium", "Low"],
  statuses = ["All issues", ...states];
const issues: [string, number, number, number][] = [
  ["Review the onboarding flow", 1, 0, 0],
  ["Write release notes", 0, 1, 1],
  ["Test keyboard navigation", 1, 2, 0],
  ["Refine empty states", 0, 0, 2],
  ["Archive the old templates", 2, 2, 2],
  ["Publish the color guide", 2, 1, 1],
  ["Verify the mobile layout", 0, 1, 0],
  ["Update the help center", 1, 2, 1],
];
const initial = issues.map(([name, state, owner, priority], i) => ({
  id: i + 41,
  name,
  state,
  owner,
  priority,
}));
export function useBoard() {
  const [all, set] = useState(initial),
    [draft, edit] = useState<(typeof initial)[number]>(),
    [q, query] = useState(""),
    [tab, route] = useState(statuses[0]),
    [ordered, sort] = useState(false),
    [ids, check] = useState<number[]>([]),
    [message, say] = useState("");
  const rows = all.filter(
    (x) =>
      (tab === statuses[0] || states[x.state] === tab) &&
      [x.name, owners[x.owner], "P-" + x.id]
        .join(" ")
        .toLowerCase()
        .includes(q.trim().toLowerCase()),
  );
  if (ordered) rows.sort((a, b) => a.priority - b.priority);
  function clear() {
    check([]);
  }
  function search(v: string) {
    query(v);
    clear();
  }
  function go(v: string) {
    route(v);
    clear();
  }
  function reset() {
    search("");
    go(statuses[0]);
  }
  function start() {
    edit({ id: 0, name: "", owner: 0, priority: 1, state: 0 });
  }
  function save() {
    if (!draft?.name.trim()) return;
    const next = { ...draft, name: draft.name.trim() };
    if (!draft.id) {
      set([{ ...next, id: 41 + all.length }, ...all]);
      reset();
    } else set(all.map((x) => (x.id === draft.id ? next : x)));
    say(draft.id ? "Changes saved" : "Issue created");
    edit(undefined);
    clear();
  }
  function complete() {
    set(all.map((x) => (ids.includes(x.id) ? { ...x, state: 2 } : x)));
    say(ids.length + " marked done");
    clear();
  }
  function toggle(id: number) {
    check(ids.includes(id) ? ids.filter((i) => id !== i) : [...ids, id]);
  }
  const selectAll = {
    label: "Select all issues",
    checked: !!rows.length && ids.length === rows.length,
    indeterminate: !!ids.length && ids.length < rows.length,
    disabled: !rows.length,
    onChange: (v: boolean) => check(v ? rows.map((t) => t.id) : []),
  };
  return {
    selectAll,
    rows,
    count: rows.length + " of " + all.length,
    go,
    search,
    q,
    tab,
    ordered,
    sort,
    ids,
    clear,
    reset,
    edit,
    draft,
    save,
    start,
    complete,
    toggle,
    message,
  };
}
export const access = ["Everyone in the workspace", "Only invited members"],
  steps = ["Details", "Access", "Review", "Created"];
const project = {
  name: "",
  desc: "",
  scope: access[0],
  notify: true,
  fail: false,
};
export function useProject() {
  const [draft, edit] = useState(project),
    [step, go] = useState(0),
    [busy, wait] = useState(false),
    [error, warn] = useState("");
  function patch(fields: Partial<typeof project>) {
    edit({ ...draft, ...fields });
    warn("");
  }
  function reset() {
    edit(project);
    go(0);
    warn("");
  }
  function back() {
    if (!busy) {
      go(step - 1);
      warn("");
    }
  }
  function advance() {
    if (busy) return;
    if (!draft.name.trim()) return warn("Give the project a name.");
    if (step === 3) return reset();
    if (step === 2) {
      wait(true);
      warn("");
      return;
    }
    go(step + 1);
  }
  useEffect(() => {
    if (!busy) return;
    const id = setTimeout(() => {
      wait(false);
      if (draft.fail) {
        edit({ ...draft, fail: false });
        warn("Couldn’t save the project. Your draft is safe.");
      } else go(3);
    }, 600);
    return () => clearTimeout(id);
  }, [busy, draft]);
  return {
    draft,
    patch,
    step,
    reset,
    back,
    advance,
    busy,
    error,
    label: busy
      ? "Saving…"
      : step === 2 && error
        ? "Try again"
        : ["Continue", "Review", "Create project", "Create another"][step],
  };
}
