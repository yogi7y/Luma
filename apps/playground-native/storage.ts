import { File, Paths } from "expo-file-system";
export function readLocal(name: "theme" | "issues") {
  try {
    const file = new File(Paths.document, "luma-" + name + ".json");
    return file.exists ? file.textSync() : null;
  } catch {
    return null;
  }
}
export function writeLocal(name: "theme" | "issues", value: unknown) {
  try {
    const file = new File(Paths.document, "luma-" + name + ".json");
    file.writeSync(JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}
