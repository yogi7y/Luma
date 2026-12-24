import {
  Users as FlowUsers,
  Files as FlowFiles,
  ListTodo as FlowListTodo,
  FolderPlus as FlowFolderPlus,
} from "lucide-react";
import { Team, Documents, Board, Project } from "./Workflows";
import { Reader } from "./Reader";
import { BookOpen as AppBookOpen } from "lucide-react";
import { Spending } from "./Spending";
import { Receipt as AppReceipt } from "lucide-react";
import { Inbox } from "./Inbox";
import { Inbox as AppInbox } from "lucide-react";
import { Booking } from "./Booking";
import { House as AppHouse } from "lucide-react";
import { Travel } from "./Travel";
import { Plane as AppPlane } from "lucide-react";
import { Editor } from "./Editor";
import { Feather as AppFeather } from "lucide-react";
import { Family } from "./Family";
import { Landmark as AppLandmark } from "lucide-react";
import { Finance } from "./Finance";
import { Wallet as AppWallet } from "lucide-react";
import { Analytics } from "./Analytics";
import { ChartLine as AppChartLine } from "lucide-react";
import { Pipeline } from "./Pipeline";
import { Handshake as AppHandshake } from "lucide-react";
import { Calendar } from "./Calendar";
import { CalendarDays } from "lucide-react";
import { Tasks } from "./Tasks";
import { Approval, approvalDescription } from "./Approval";
import { activity } from "../../playground-native/gallery-data";
import { useRef, useEffect, useState, useSyncExternalStore } from "react";
import {
  Command,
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
  Check,
  Circle,
  NotebookPen,
  Activity,
  FileUp,
  PanelsTopLeft,
} from "lucide-react";
import { Button, Field, Icon, Row, Skeleton, Stack, Text } from "@luma/web";
import "./Patterns.css";

import { CommandPalette } from "./CommandPalette";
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
  {
    slug: "command-palette",
    name: "Command Palette",
    Demo: CommandPalette,
    description: "Find destinations, manage favorites and copy links.",
    icon: Command,
  },
  {
    name: "Team access",
    slug: "team-access",
    icon: FlowUsers,
    Demo: Team,
    description: "Find members, invite a teammate and change roles.",
  },
  {
    name: "Shared documents",
    slug: "shared-documents",
    icon: FlowFiles,
    Demo: Documents,
    description: "Recover a file list and page through shared documents.",
  },
  {
    name: "Project dashboard",
    slug: "project-dashboard",
    icon: FlowListTodo,
    Demo: Board,
    description: "Search, edit and complete launch issues.",
  },
  {
    name: "Create a project",
    slug: "create-a-project",
    icon: FlowFolderPlus,
    Demo: Project,
    description: "Choose access, review your draft and retry a failed save.",
  },
];
function subscribe(notify: () => void) {
  window.addEventListener("hashchange", notify);
  return () => window.removeEventListener("hashchange", notify);
}
const hash = () => location.hash;
import { Kanban } from "./Kanban";
export const applications = [
  {
    slug: "my-tasks",
    name: "My tasks",
    icon: ListChecks,
    Demo: Tasks,
    description: "Plan today, schedule tasks and organize projects.",
  },
  {
    name: "Client pipeline",
    slug: "client-pipeline",
    icon: AppHandshake,
    Demo: Pipeline,
    description: "Manage deals, contacts and activity.",
  },
  {
    name: "Store analytics",
    slug: "store-analytics",
    icon: AppChartLine,
    Demo: Analytics,
    description: "Inspect traffic and visitor behavior.",
  },
  {
    slug: "project-tracker",
    Demo: Kanban,
    name: "Project tracker",
    icon: PanelsTopLeft,
    description: "Plan projects, assign issues and track progress.",
  },
  {
    name: "Finance tracker",
    slug: "finance-tracker",
    icon: AppWallet,
    Demo: Finance,
    description: "Track balances, transfers and requests.",
  },
  {
    name: "Family office",
    slug: "family-office",
    icon: AppLandmark,
    Demo: Family,
    description: "Review portfolio allocation and holding returns.",
  },
  {
    name: "Blog editor",
    slug: "blog-editor",
    icon: AppFeather,
    Demo: Editor,
    description: "Write, preview and publish on this device.",
  },
  {
    name: "Travel & stays",
    slug: "travel-stays",
    icon: AppPlane,
    Demo: Travel,
    description: "Browse homes, compare prices and save stays.",
  },
  {
    name: "Listing & reservation",
    slug: "listing-reservation",
    icon: AppHouse,
    Demo: Booking,
    description: "Explore a courtyard home and preview a reservation.",
  },
  {
    name: "Support inbox",
    slug: "support-inbox",
    icon: AppInbox,
    Demo: Inbox,
    description: "Triage messages, reply and add internal notes.",
  },
  {
    name: "Spending",
    slug: "spending",
    icon: AppReceipt,
    Demo: Spending,
    description: "Review transactions, split expenses and set monthly limits.",
  },
  {
    name: "Studio calendar",
    slug: "studio-calendar",
    icon: CalendarDays,
    Demo: Calendar,
    description: "Plan your week and manage shared calendars.",
  },
  {
    name: "Reader",
    slug: "reader",
    icon: AppBookOpen,
    Demo: Reader,
    description:
      "Save articles, highlight passages and return to your reading.",
  },
];
export function Patterns() {
  const route = useSyncExternalStore(subscribe, hash);
  const pattern = patterns.find(({ slug }) => route === "#patterns/" + slug);
  if (pattern)
    return (
      <div className="pattern-page" data-pattern={pattern.slug}>
        <pattern.Demo />
      </div>
    );
  return <GalleryIndex section="Patterns" />;
}
export function GalleryIndex({
  section,
}: {
  section: "Patterns" | "Applications";
}) {
  const items = section === "Patterns" ? patterns : applications;
  return (
    <ul className="pattern-index" aria-label={section}>
      {items.map(({ slug, name, icon, description }) => (
        <li key={slug}>
          <a
            className="pattern-link"
            aria-description={approvalDescription(name)}
            href={"#" + section.toLowerCase() + "/" + slug}
          >
            <span className="pattern-symbol">
              <Icon icon={icon} size={22} />
            </span>
            <Stack gap={4}>
              <h2>
                {name} <Approval name={name} />
              </h2>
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

function WorkspaceArt({ offline = false }: { offline?: boolean }) {
  return (
    <div aria-hidden="true" className="workspace-art">
      <div className="workspace-sheet">
        <Row>
          <Icon icon={offline ? Activity : ListChecks} size={22} />
          {offline ? "Activity" : "Launch plan"}
        </Row>
        {offline ? (
          <svg viewBox="0 0 172 64">
            <path
              d="M4 44 Q16 42 26 29 T52 34 T84 24 M119 42 Q130 44 140 23 T168 15"
              fill="none"
              stroke="currentColor"
              strokeWidth="5"
              strokeLinecap="round"
            />
          </svg>
        ) : (
          ["Write the brief", "Review designs", "Share with team"].map(
            (text, i) => (
              <Row key={text}>
                <Icon icon={i ? Circle : Check} size={16} />
                {text}
              </Row>
            ),
          )
        )}
      </div>
      <span>
        <Icon icon={offline ? CloudOff : Plus} size={24} />
      </span>
    </div>
  );
}
function Workspace({
  activity = false,
  recovered = false,
  children,
}: {
  activity?: boolean;
  recovered?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="pattern-workspace">
      <div className="workspace-heading">
        <Icon icon={activity ? Activity : FolderOpen} size={22} />
        {activity ? "Team activity" : "My lists"}
      </div>
      <div className="workspace-layout">
        <Stack className="pattern-message" gap={20}>
          {children}
        </Stack>
        {!recovered && <WorkspaceArt offline={activity} />}
      </div>
    </div>
  );
}
export function EmptyExample() {
  const [editing, edit] = useState(false);
  const [name, rename] = useState("");
  const [lists, save] = useState<string[]>([]);
  const origin = useRef<HTMLDivElement>(null);
  function close() {
    edit(false);
    rename("");
    requestAnimationFrame(() =>
      origin.current?.querySelector("button")?.focus(),
    );
  }
  return (
    <Workspace recovered={!!lists.length}>
      <h1 tabIndex={-1}>
        {editing ? "New list" : lists.length ? "Your lists" : "No lists yet"}
      </h1>
      {editing ? (
        <form
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              e.preventDefault();
              close();
            }
          }}
          onSubmit={(e) => {
            e.preventDefault();
            if (!name.trim()) return;
            save([...lists, name.trim()]);
            close();
          }}
        >
          <Stack gap={20}>
            <Field
              label="List name"
              autoFocus
              maxLength={60}
              value={name}
              onChange={(e) => rename(e.target.value)}
              placeholder="Weekend plans"
            />
            <Row>
              <Button type="submit" disabled={!name.trim()}>
                Save list
              </Button>
              <Button variant="quiet" onPress={close}>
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
                <li key={i}>
                  <ListChecks size={18} />
                  {list}
                </li>
              ))}
            </ul>
          ) : (
            <p>
              Start with a project or a few errands. Keep related tasks together
              in one list.
            </p>
          )}
          <div ref={origin}>
            <Button onPress={() => edit(true)}>
              <Plus size={18} />
              Create list
            </Button>
          </div>
        </>
      )}
    </Workspace>
  );
}
export function ErrorExample() {
  const [phase, set] = useState<"error" | "loading" | "ready">("error");
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (phase !== "loading") return;
    const timer = setTimeout(() => {
      set("ready");
      heading.current?.focus();
    }, 1200);
    return () => clearTimeout(timer);
  }, [phase]);
  return (
    <Workspace activity recovered={phase === "ready"}>
      <h1 tabIndex={-1} ref={heading}>
        {phase === "error" ? "Activity unavailable" : "Activity"}
      </h1>
      {phase === "error" ? (
        <>
          <p role="alert">
            We couldn’t fetch the latest updates. Check your connection and try
            again.
          </p>
          <Button onPress={() => set("loading")}>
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
          <ul aria-label="Recent activity">
            {activity.map(([title, time]) => (
              <li key={title}>
                <Icon
                  icon={title.startsWith("Added") ? FileUp : NotebookPen}
                  size={18}
                />
                {title}
                <Text
                  kind="caption"
                  style={{
                    marginLeft: "auto",
                    color: "var(--mute)",
                    flexShrink: 0,
                  }}
                >
                  {time}
                </Text>
              </li>
            ))}
          </ul>
          <Button variant="secondary" onPress={() => set("loading")}>
            {" "}
            <RefreshCw size={18} /> Refresh activity
          </Button>
        </>
      )}
    </Workspace>
  );
}
