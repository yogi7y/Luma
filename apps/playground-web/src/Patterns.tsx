import { useEffect, useState, useSyncExternalStore } from "react";
import {
  ChevronRight,
  LockKeyhole,
  CloudOff,
  FolderOpen,
  Loader,
  FileText,
  FileSpreadsheet,
  File,
  Plus,
  RefreshCw,
  ListChecks,
} from "lucide-react";
import { Button, Field, Icon, Row, Skeleton, Stack, Text } from "@luma/web";
import "./Patterns.css";

import { Authentication } from "./Authentication";
export const patterns = [
  {
    slug: "authentication",
    name: "Authentication",
    icon: LockKeyhole,
    description: "Sign in to a workspace with an email and password.",
    Demo: Authentication,
  },
  {
    slug: "loading",
    name: "Loading",
    icon: Loader,
    description: "Preview a file list while it loads.",
    Demo: Files,
  },
  {
    slug: "empty",
    name: "Empty",
    icon: FolderOpen,
    description: "Create your first task list.",
    Demo: EmptyExample,
  },
  {
    slug: "error",
    name: "Error",
    icon: CloudOff,
    description: "Retry a failed activity update.",
    Demo: ErrorExample,
  },
];
function subscribe(notify: () => void) {
  window.addEventListener("hashchange", notify);
  return () => window.removeEventListener("hashchange", notify);
}
const hash = () => location.hash;
export function Patterns() {
  const route = useSyncExternalStore(subscribe, hash);
  const pattern = patterns.find(({ slug }) => route === "#patterns/" + slug);
  if (pattern)
    return (
      <div className="pattern-page" data-pattern={pattern.slug}>
        <pattern.Demo />
      </div>
    );
  return (
    <ul className="pattern-index" aria-label="Patterns">
      {patterns.map(({ slug, name, icon, description }) => (
        <li key={slug}>
          <a className="pattern-link" href={"#patterns/" + slug}>
            <span className="pattern-symbol">
              <Icon icon={icon} size={22} />
            </span>
            <Stack gap={4}>
              <h2>{name}</h2>
              <p>{description}</p>
            </Stack>
            <ChevronRight size={20} aria-hidden="true" />
          </a>
        </li>
      ))}
    </ul>
  );
}

const files = [
  { title: "Project brief", meta: "PDF · 840 KB", icon: File },
  { title: "Interview notes", meta: "Document · 18 KB", icon: FileText },
  {
    title: "Release checklist",
    meta: "Spreadsheet · 56 KB",
    icon: FileSpreadsheet,
  },
  { title: "Accessibility audit", meta: "PDF · 210 KB", icon: File },
  { title: "Sprint plan", meta: "Spreadsheet · 35 KB", icon: FileSpreadsheet },
  { title: "Research summary", meta: "Document · 42 KB", icon: FileText },
  { title: "Onboarding guide", meta: "PDF · 780 KB", icon: File },
  { title: "Design review", meta: "Document · 65 KB", icon: FileText },
];
function Files() {
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    if (!loading) return;
    const timer = setTimeout(() => setLoading(false), 3000);
    return () => clearTimeout(timer);
  }, [loading]);
  return (
    <Stack className="pattern-files" gap={24}>
      <Row style={{ justifyContent: "space-between" }}>
        <h1 tabIndex={-1}>Files</h1>
        <Button
          variant="secondary"
          onPress={() => setLoading(true)}
          disabled={loading}
        >
          <RefreshCw size={16} />
          Reload files
        </Button>
      </Row>
      <p role="status">
        {loading ? "Loading files…" : files.length + " files loaded"}
      </p>
      <ul aria-busy={loading}>
        {files.map(({ title, meta, icon }, i) => (
          <li key={title} aria-hidden={loading}>
            {loading ? (
              <>
                <span className="lu-skeleton pattern-file" />
                <Stack gap={8}>
                  <div style={{ width: [54, 72, 62][i % 3] + "%" }}>
                    <Skeleton lines={1} />
                  </div>
                  <div style={{ width: "36%" }}>
                    <Skeleton lines={1} />
                  </div>
                </Stack>
              </>
            ) : (
              <>
                <span className="pattern-file">
                  <Icon icon={icon} />
                </span>
                <Stack gap={4}>
                  <Text kind="label-lg">{title}</Text>
                  <Text kind="caption" style={{ color: "var(--mute)" }}>
                    {meta}
                  </Text>
                </Stack>
              </>
            )}
          </li>
        ))}
      </ul>
    </Stack>
  );
}

export function EmptyExample() {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState("");
  const [lists, setLists] = useState<string[]>([]);
  return (
    <Stack className="pattern-message" gap={20}>
      <span className="pattern-symbol">
        <Icon icon={lists.length ? ListChecks : FolderOpen} size={32} />
      </span>
      <h1 tabIndex={-1}>
        {editing ? "New list" : lists.length ? "Your lists" : "No lists yet"}
      </h1>
      {editing ? (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            if (!name.trim()) return;
            setLists((previous) => [...previous, name.trim()]);
            setEditing(false);
            setName("");
          }}
        >
          <Stack gap={20}>
            <Field
              label="List name"
              autoFocus
              maxLength={60}
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
            <Row style={{ justifyContent: "center" }}>
              <Button type="submit" disabled={!name.trim()}>
                Save list
              </Button>
              <Button variant="quiet" onPress={() => setEditing(false)}>
                Cancel
              </Button>
            </Row>
          </Stack>
        </form>
      ) : (
        <>
          {lists.length ? (
            <ul aria-live="polite">
              {lists.map((list, i) => (
                <li key={i}>{list}</li>
              ))}
            </ul>
          ) : (
            <p>Create a list to keep related tasks together.</p>
          )}
          <Button onPress={() => setEditing(true)}>
            <Plus size={18} />
            Create list
          </Button>
        </>
      )}
    </Stack>
  );
}

export function ErrorExample() {
  const [phase, setPhase] = useState<"error" | "loading" | "ready">("error");
  useEffect(() => {
    if (phase !== "loading") return;
    const timer = setTimeout(() => setPhase("ready"), 1200);
    return () => clearTimeout(timer);
  }, [phase]);
  const error = phase === "error";
  return (
    <Stack className="pattern-message" gap={20}>
      <span className={"pattern-symbol" + (error ? " pattern-offline" : "")}>
        <Icon icon={error ? CloudOff : FileText} size={32} />
      </span>
      <h1 tabIndex={-1}>{error ? "Activity unavailable" : "Activity"}</h1>
      {error ? (
        <>
          <p role="alert">
            Check your connection and try again. Your edits are saved locally.
          </p>
          <Button onPress={() => setPhase("loading")}>
            <RefreshCw size={18} />
            Try again
          </Button>
        </>
      ) : phase === "loading" ? (
        <>
          <p role="status">Refreshing activity…</p>
          <div style={{ width: "100%" }}>
            <Skeleton lines={2} />
          </div>
        </>
      ) : (
        <>
          <p role="status">Activity updated</p>
          <ul>
            <li>Research notes edited</li>
            <li>Project brief uploaded</li>
          </ul>
          <Button variant="secondary" onPress={() => setPhase("loading")}>
            Refresh activity
          </Button>
        </>
      )}
    </Stack>
  );
}
