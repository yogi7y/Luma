import {
  cloneElement,
  useEffect,
  useId,
  useState,
  type ReactElement,
  type ReactNode,
} from "react";
import {
  CircleCheck,
  CircleAlert,
  Info,
  TriangleAlert,
  X,
  type LucideIcon,
} from "lucide-react";
import type { Tone } from "@luma/core";
import { Button, Dialog, Row, Stack, Text } from "./index.js";

const symbols = {
  success: CircleCheck,
  error: CircleAlert,
  warning: TriangleAlert,
  info: Info,
} satisfies Record<Tone, LucideIcon>;
export function Icon({
  icon: Symbol,
  size = 20,
  label,
}: {
  icon: LucideIcon;
  size?: number;
  label?: string;
}) {
  return (
    <Symbol
      size={size}
      aria-hidden={label ? undefined : true}
      role={label ? "img" : undefined}
      aria-label={label}
    />
  );
}

export function Shortcut({
  keys,
  label,
}: {
  keys: readonly string[];
  label?: string;
}) {
  return (
    <span className="lu-shortcut">
      <kbd>{keys.join(" ")}</kbd>
      {label}
    </span>
  );
}

export function Callout({
  tone,
  title,
  children,
}: {
  tone: Tone;
  title: string;
  children: ReactNode;
}) {
  return (
    <div
      className="lu-callout"
      role={tone === "error" ? "alert" : "status"}
      style={{
        color: "var(--" + tone + ")",
        background: "var(--feedback-" + tone + "-tint)",
      }}
    >
      <Icon icon={symbols[tone]} />
      <Stack gap={4}>
        <Text kind="label-lg">{title}</Text>
        {children}
      </Stack>
    </div>
  );
}

export function Tooltip({
  label,
  children,
}: {
  label: string;
  children: ReactElement<{ "aria-describedby"?: string }>;
}) {
  const id = useId();
  const [focused, focus] = useState(false),
    [hovered, hover] = useState(false),
    [dismissed, dismiss] = useState(false);
  const visible = (focused || hovered) && !dismissed;
  useEffect(() => {
    if (!visible) return;
    function escape(e: KeyboardEvent) {
      if (e.key === "Escape" && !e.isComposing) {
        e.preventDefault();
        dismiss(true);
      }
    }
    document.addEventListener("keydown", escape, true);
    return () => document.removeEventListener("keydown", escape, true);
  }, [visible]);
  return (
    <span
      className="lu-tooltip"
      onFocus={() => {
        focus(true);
        dismiss(false);
      }}
      onBlur={() => focus(false)}
      onMouseEnter={() => {
        hover(true);
        dismiss(false);
      }}
      onMouseLeave={() => hover(false)}
    >
      {cloneElement(children, {
        "aria-describedby": [children.props["aria-describedby"], id]
          .filter(Boolean)
          .join(" "),
      })}
      <span role="tooltip" id={id} hidden={!visible}>
        {label}
      </span>
    </span>
  );
}

export function Toast({
  message,
  onDismiss,
  duration = 4000,
  tone = "info",
}: {
  message: string;
  onDismiss: () => void;
  duration?: number;
  tone?: Tone;
}) {
  const [hovered, hover] = useState(false),
    [focused, focus] = useState(false);
  useEffect(() => {
    if (hovered || focused || duration <= 0) return;
    const timer = setTimeout(onDismiss, duration);
    return () => clearTimeout(timer);
  }, [message, tone, duration, onDismiss, hovered, focused]);
  return (
    <div
      className="lu-toast"
      style={{
        color: "var(--" + tone + ")",
        backgroundColor: "var(--feedback-" + tone + "-tint)",
      }}
      onMouseEnter={() => hover(true)}
      onMouseLeave={() => hover(false)}
      onFocus={() => focus(true)}
      onBlur={() => focus(false)}
    >
      <Icon icon={symbols[tone]} size={24} />
      <span role={tone === "error" ? "alert" : "status"}>{message}</span>
      <Button
        size="small"
        variant="quiet"
        aria-label="Dismiss notification"
        onPress={onDismiss}
      >
        <Icon icon={X} size={16} />
      </Button>
    </div>
  );
}

export function Confirmation({
  title,
  children,
  confirmLabel,
  onConfirm,
  onClose,
  destructive = false,
}: {
  title: string;
  children: ReactNode;
  confirmLabel: string;
  onConfirm: () => void;
  onClose: () => void;
  destructive?: boolean;
}) {
  return (
    <Dialog title={title} onClose={onClose}>
      {children}
      <Row style={{ justifyContent: "flex-end" }}>
        <Button variant="secondary" onPress={onClose}>
          Cancel
        </Button>
        <Button
          variant={destructive ? "destructive" : "primary"}
          onPress={onConfirm}
        >
          {confirmLabel}
        </Button>
      </Row>
    </Dialog>
  );
}

export function Progress({ label, value }: { label: string; value: number }) {
  const percent = Number.isFinite(value)
    ? Math.min(100, Math.max(0, value))
    : 0;
  return (
    <div
      className="lu-progress"
      role="progressbar"
      aria-label={label}
      aria-valuenow={percent}
    >
      <div style={{ width: percent + "%" }} />
    </div>
  );
}

export function Skeleton({ lines = 2 }: { lines?: number }) {
  return (
    <Stack gap={10} aria-hidden="true">
      {Array.from({ length: lines }, (_, i) => (
        <div key={i} className="lu-skeleton" />
      ))}
    </Stack>
  );
}

type StateProps =
  | { state: "loading"; title: string; lines?: number }
  | { state: "empty"; title: string; description: string; action?: ReactNode }
  | { state: "error"; title: string; description: string; onRetry: () => void };
export function ContentState(props: StateProps) {
  return (
    <Stack
      className="lu-content-state"
      role={props.state === "error" ? "alert" : "status"}
      gap={12}
    >
      {props.state === "loading" ? (
        <>
          <Text kind="caption">{props.title}</Text>
          <Skeleton lines={props.lines} />
        </>
      ) : (
        <>
          <Text kind="heading-lg">{props.title}</Text>
          <Text style={{ color: "var(--mute)" }}>{props.description}</Text>
          {props.state === "error" ? (
            <Button size="small" variant="secondary" onPress={props.onRetry}>
              Try again
            </Button>
          ) : (
            props.action
          )}
        </>
      )}
    </Stack>
  );
}
