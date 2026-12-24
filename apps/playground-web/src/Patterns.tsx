import { useSyncExternalStore, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CloudOff,
  FolderOpen,
  Loader,
} from "lucide-react";
import { Icon, Stack, Text } from "@luma/web";
import { PatternDemo, FeedbackInspector } from "./FeedbackGallery";
import "./Patterns.css";

const patterns = [
  {
    name: "Loading",
    icon: Loader,
    description: "Show the shape of a file list while its contents load.",
  },
  {
    name: "Empty",
    icon: FolderOpen,
    description: "Help someone create their first task list.",
  },
  {
    name: "Error",
    icon: CloudOff,
    description:
      "Recover from a connection failure without losing local edits.",
  },
] as const;
function subscribe(notify: () => void) {
  window.addEventListener("hashchange", notify);
  return () => window.removeEventListener("hashchange", notify);
}
const hash = () => location.hash;
export function Patterns() {
  const route = useSyncExternalStore(subscribe, hash);
  const pattern = patterns.find(
    ({ name }) => route === "#patterns/" + name.toLowerCase(),
  );
  if (!pattern)
    return (
      <div className="pattern-index">
        {patterns.map(({ name, icon, description }) => (
          <a
            key={name}
            href={"#patterns/" + name.toLowerCase()}
            className="pattern-link"
          >
            <span className="pattern-symbol">
              <Icon icon={icon} size={24} />
            </span>
            <Stack gap={8}>
              <h2>{name}</h2>
              <p>{description}</p>
            </Stack>
            <ArrowRight size={20} aria-hidden="true" />
          </a>
        ))}
      </div>
    );
  return <Example key={pattern.name} pattern={pattern} />;
}
function Example({ pattern }: { pattern: (typeof patterns)[number] }) {
  const [open, set] = useState(false);
  return (
    <Stack className="pattern-page" gap={24}>
      <a className="pattern-back" href="#patterns">
        <ArrowLeft size={18} aria-hidden="true" />
        All patterns
      </a>
      <Stack gap={8}>
        <h2>
          <button
            type="button"
            className="inspect-title"
            data-canvas-access=""
            onClick={() => set(true)}
          >
            {pattern.name}
          </button>
        </h2>
        <Text style={{ color: "var(--mute)" }}>{pattern.description}</Text>
      </Stack>
      <div className="pattern-stage">
        <div className="pattern-demo">
          <PatternDemo name={pattern.name} />
        </div>
      </div>
      <FeedbackInspector
        name={pattern.name}
        open={open}
        onClose={() => set(false)}
      />
    </Stack>
  );
}
