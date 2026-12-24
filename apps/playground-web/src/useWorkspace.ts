import { useEffect, useState } from "react";
export function useWorkspace<T>(id: string, initial: () => T) {
  const key = "luma.demo." + id;
  const [value, set] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(key);
      if (raw) return JSON.parse(raw);
    } catch {}
    return initial();
  });
  const [temporary, flag] = useState(false);
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      flag(true);
    }
  }, [key, value]);
  return [value, set, temporary] as const;
}
export function day(offset = 0, base = new Date()) {
  const d = new Date(base);
  d.setDate(d.getDate() + offset);
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
}
export function useKeys(fn: (key: string, e: KeyboardEvent) => boolean | void) {
  useEffect(() => {
    function handler(e: KeyboardEvent) {
      if (
        e.defaultPrevented ||
        e.altKey ||
        e.isComposing ||
        document.querySelector("dialog[open],.lu-canvas:not([data-state=closed])") ||
        (e.target as HTMLElement)?.closest?.(
          "input,textarea,select,[contenteditable=true]",
        )
      )
        return;
      if (fn((e.metaKey || e.ctrlKey ? "mod+" : "") + e.key.toLowerCase(), e))
        e.preventDefault();
    }
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  });
}
