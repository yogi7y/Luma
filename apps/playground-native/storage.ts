import { File, Paths } from "expo-file-system";
export function readLocal(
  name:
    | "theme"
    | "kanban"
    | "tasks"
    | "calendar"
    | "pipeline"
    | "finance"
    | "family"
    | "posts"
    | "stays"
    | "inbox"
    | "budget"
    | "reader",
) {
  try {
    const file = new File(Paths.document, "luma-" + name + ".json");
    return file.exists ? file.textSync() : null;
  } catch {
    return null;
  }
}
export function writeLocal(
  name:
    | "theme"
    | "kanban"
    | "tasks"
    | "calendar"
    | "pipeline"
    | "finance"
    | "family"
    | "posts"
    | "stays"
    | "inbox"
    | "budget"
    | "reader",
  value: unknown,
) {
  try {
    const file = new File(Paths.document, "luma-" + name + ".json");
    file.writeSync(JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}
