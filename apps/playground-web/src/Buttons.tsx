import {
  Fragment,
  useEffect,
  useRef,
  useState,
  type ComponentProps,
} from "react";
import {
  Button,
  Dialog,
  Row,
  Stack,
  Text,
  Field,
  Switch,
  Select,
  Status,
} from "@luma/web";
import { Heart, PanelRight, RefreshCw, Info } from "lucide-react";
const variants = ["primary", "secondary", "quiet", "destructive"] as const;
const sizes = ["small", "medium", "large"] as const;
const actions = ["Save changes", "Cancel", "Learn more", "Delete"];
type Props = ComponentProps<typeof Button>;
const props = {
  variant: ["primary | secondary | quiet | destructive", "primary"],
  size: ["small | medium | large", "medium"],
  children: ["ReactNode", "none"],
  disabled: ["boolean", "false"],
  loading: ["boolean", "false"],
  onPress: ["() => void", "none"],
  type: ["button | submit | reset", "button"],
  onClick: ["MouseEventHandler<HTMLButtonElement>", "none"],
} satisfies Partial<Record<keyof Props, [string, string]>>;
export function ButtonDetails() {
  const [label, write] = useState("Save changes"),
    [variant, choose] = useState<(typeof variants)[number]>("primary"),
    [size, resize] = useState<(typeof sizes)[number]>("medium"),
    [disabled, disable] = useState(false),
    [loading, load] = useState(false),
    [count, press] = useState(0);
  return (
    <Stack gap={24}>
      <Text kind="heading-lg">Button</Text>
      <Stack>
        <h3>Live preview</h3>
        <Row>
          <Button
            {...{ variant, size, disabled, loading }}
            onPress={() => press((n) => n + 1)}
          >
            {label || "Save changes"}
          </Button>
          {count > 0 && <Status tone="success">Pressed {count} times</Status>}
        </Row>
      </Stack>
      <Stack>
        <h3>Controls</h3>
        <Field
          label="Label"
          value={label}
          maxLength={40}
          onChange={(e) => write(e.target.value)}
        />
        <Row>
          <label>
            Variant{" "}
            <Select
              label="Variant"
              options={variants}
              value={variant}
              onChange={choose}
            />
          </label>
          <label>
            Size{" "}
            <Select
              label="Size"
              options={sizes}
              value={size}
              onChange={resize}
            />
          </label>
        </Row>
        <Row>
          <Switch label="Disabled" checked={disabled} onChange={disable} />
          <Switch label="Loading" checked={loading} onChange={load} />
        </Row>
      </Stack>
      <Stack>
        <h3>Usage</h3>
        <Text kind="code-md">
          {'<Button variant="' +
            variant +
            '" size="' +
            size +
            '"' +
            (disabled ? " disabled" : "") +
            (loading ? " loading" : "") +
            " onPress={save}>{" +
            JSON.stringify(label || "Save changes") +
            "}</Button>"}
        </Text>
      </Stack>
      <Stack>
        <h3>Props</h3>
        <p>
          All props are optional. Native button attributes are supported. Use an
          accessible label for icon-only actions. onClick overrides onPress.
          Loading blocks activation.
        </p>
        {Object.entries(props).map(([name, [type, value]]) => (
          <Stack
            key={name}
            gap={4}
            style={{ borderTop: "1px solid var(--edge)", paddingTop: 12 }}
          >
            <Row className="between">
              <Text kind="label-md">{name}</Text>
              <small>Default · {value}</small>
            </Row>
            <Text kind="code-sm">{type}</Text>
          </Stack>
        ))}
      </Stack>
    </Stack>
  );
}
export function Buttons({
  inspect,
  expanded,
}: {
  inspect: () => void;
  expanded: boolean;
}) {
  const [loading, load] = useState(false),
    [saved, save] = useState(false),
    [notice, notify] = useState(""),
    [dialog, show] = useState("");
  const trigger = useRef<HTMLButtonElement>(null),
    timer = useRef<number>(undefined),
    sync = useRef<number>(undefined);
  useEffect(
    () => () => {
      clearTimeout(timer.current);
      clearTimeout(sync.current);
    },
    [],
  );
  function toast(text: string) {
    notify(text);
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => notify(""), 2200);
  }
  return (
    <section id="buttons">
      <div className="cap">
        <span>07</span>
        <h2>
          <button
            className="inspect-title"
            onClick={inspect}
            aria-expanded={expanded}
          >
            Buttons
          </button>
        </h2>
        <span style={{ marginLeft: "auto" }}>
          Four variants · five states · three sizes
        </span>
        <button
          ref={trigger}
          className="inspect"
          onClick={inspect}
          aria-expanded={expanded}
          aria-label="Button details"
        >
          <PanelRight size={16} />
          Details
        </button>
      </div>
      <div
        className="frame"
        onClick={(e) => {
          if (
            !(e.target as Element).closest("button,input,select,a,label") &&
            !window.getSelection()?.toString()
          ) {
            trigger.current?.focus({ preventScroll: true });
            inspect();
          }
        }}
      >
        <div className="matrix">
          <span />
          {variants.map((v) => (
            <span className="col" key={v}>
              {v[0].toUpperCase() + v.slice(1)}
            </span>
          ))}
          {["Default", "Hover", "Pressed", "Focus", "Disabled"].map((state) => (
            <Fragment key={state}>
              <span>{state}</span>
              {variants.map((variant, i) => (
                <Button
                  key={variant}
                  variant={variant}
                  disabled={state === "Disabled"}
                  className={state.toLowerCase()}
                  onPress={() =>
                    i < 2
                      ? toast(i ? "Cancelled" : "Changes saved")
                      : show(i === 2 ? "Quiet buttons" : "Delete draft?")
                  }
                >
                  {actions[i]}
                </Button>
              ))}
            </Fragment>
          ))}
        </div>
        <Row gap={16} className="controls">
          <small>Sizes</small>
          {sizes.map((size) => (
            <Button
              key={size}
              variant="secondary"
              size={size}
              onPress={() => toast("Draft saved")}
            >
              Save draft
            </Button>
          ))}
          <Button
            className="sync"
            aria-busy={loading}
            aria-disabled={loading}
            onPress={() => {
              if (loading) return;
              load(true);
              sync.current = window.setTimeout(() => {
                load(false);
                toast("Files synced");
              }, 1100);
            }}
          >
            <RefreshCw size={18} />
            {loading ? "Syncing…" : "Sync files"}
          </Button>
          <Button
            variant="quiet"
            className="favorite"
            title="Favorite"
            aria-label="Favorite"
            aria-pressed={saved}
            onPress={() => save(!saved)}
          >
            <Heart size={18} fill={saved ? "currentColor" : "none"} />
          </Button>
        </Row>
      </div>
      {notice && (
        <div className="copy-note lu-toast" role="status">
          {notice}
        </div>
      )}
      {dialog && (
        <Dialog title={dialog} onClose={() => show("")}>
          {dialog === "Quiet buttons" ? (
            <p>
              Use a quiet button for an action that should stay available
              without competing with the main task.
            </p>
          ) : (
            <>
              <p>
                This example shows the confirmation step. Your work is safe.
              </p>
              <Row>
                <Button variant="secondary" onPress={() => show("")}>
                  Cancel
                </Button>
                <Button
                  variant="destructive"
                  onPress={() => {
                    show("");
                    toast("Draft deleted · Demo");
                  }}
                >
                  Delete draft
                </Button>
              </Row>
            </>
          )}
        </Dialog>
      )}
    </section>
  );
}
export function Motion() {
  const [saved, save] = useState(false),
    [alerts, set] = useState(false),
    [delivery, open] = useState(false);
  return (
    <section id="motion">
      <div className="cap">
        <span>06</span>
        <h2>Motion</h2>
      </div>
      <Row gap={32} className="frame">
        <Stack gap={8}>
          <Button
            variant="secondary"
            aria-pressed={saved}
            onPress={() => save(!saved)}
          >
            <Heart
              key={String(saved)}
              style={{ animation: "pop 285ms var(--spring-toggle)" }}
              fill={saved ? "currentColor" : "none"}
              size={18}
            />
            {saved ? "Saved" : "Save"}
          </Button>
          <small>Icon pop</small>
        </Stack>
        <Stack gap={8}>
          <Switch label="Alerts" checked={alerts} onChange={set} />
          <small>Spring slide</small>
        </Stack>
        <Stack gap={8}>
          <Button variant="secondary" onPress={() => open(true)}>
            <Info size={18} />
            Delivery
          </Button>
          <small>Soft entrance</small>
        </Stack>
        {delivery && (
          <Dialog title="Delivery" onClose={() => open(false)}>
            Free delivery in 2–4 days.
          </Dialog>
        )}
      </Row>
    </section>
  );
}
