import { ViewCode } from "./ViewCode";
import { Approval, approvalDescription } from "./Approval";
import { CodeBlock } from "./CodeBlock";
import { useState, type ComponentProps, type ReactNode } from "react";

import {
  Field,
  CurrencyField,
  Switch,
  Canvas,
  Card,
  Stack,
  Row,
  Text,
  Button,
} from "@luma/web";
const components = { CurrencyField, Canvas };
export type ComponentName = keyof typeof components;
type Catalog = {
  [K in ComponentName]: {
    guidance: string;
    usage: string;
    props: Partial<
      Record<
        keyof ComponentProps<(typeof components)[K]>,
        [type: string, defaultOrRequired: string]
      >
    >;
  };
};
const valueProps = {
  label: ["string", "Required"],
  value: ["string", "Required"],
  onChange: ["(value: string) => void", "Required"],
  error: ["string", "Optional"],
} satisfies Catalog["CurrencyField"]["props"];
const catalog: Catalog = {
  CurrencyField: {
    guidance:
      "Name the currency in the label. Keep the amount as a string while editing so a trailing decimal is preserved. The field accepts up to two fractional digits.",
    usage:
      '<CurrencyField label="Amount (USD)" value={amount} onChange={setAmount} />',
    props: valueProps,
  },
  Canvas: {
    guidance:
      "Open a Canvas for details that belong beside the current task. Keep it mounted while closing so the exit animation can finish.",
    usage:
      '<Canvas title="Review" open={open} onClose={() => setOpen(false)}>{children}</Canvas>',
    props: {
      title: ["string", "Required"],
      open: ["boolean", "true"],
      flush: ["boolean", "false"],
      dismissOnOutsidePress: ["boolean", "true"],
      requestKey: ["number · change to reopen", "Optional"],
      onClose: ["() => void", "Required"],
      onWidthChange: ["(pixels: number) => void · target width", "Optional"],
      onCollapsedChange: ["(collapsed: boolean) => void", "Optional"],
      children: ["ReactNode", "Optional"],
    },
  },
};
export function Sample({
  name,
  children,
  expanded,
  reveal,
}: {
  name: ComponentName;
  children: ReactNode;
  expanded: boolean;
  reveal: () => void;
}) {
  return (
    <section>
      <ViewCode name={name} />
      <div className="cap">
        <h2>
          <button
            type="button"
            className="inspect-title"
            aria-description={approvalDescription(name)}
            aria-expanded={expanded}
            onClick={(e) => {
              e.currentTarget.focus({ preventScroll: true });
              reveal();
            }}
          >
            {name}
            <Approval name={name} />
          </button>
        </h2>
      </div>
      <Card gap={16}>{children}</Card>
    </section>
  );
}
type EditorName = ComponentName | "Field" | "Switch";
export function Editor({
  name,
  flush = false,
  setFlush = () => {},
}: {
  name: EditorName;
  flush?: boolean;
  setFlush?: (flush: boolean) => void;
}) {
  const [checked, toggle] = useState(false),
    [disabled, disable] = useState(false);
  const [value, set] = useState(
    (
      {
        Field: "Studio library",
        CurrencyField: "128.50",
      } as Partial<Record<EditorName, string>>
    )[name] ?? "",
  );
  const [label, write] = useState(
    (
      {
        Switch: "Email receipt",
        Field: "Project",
        CurrencyField: "Amount (USD)",
      } as Partial<Record<EditorName, string>>
    )[name] ?? "",
  );
  const fieldProps = {
    value,
    label: label || name,
    error: checked ? "Check this value" : undefined,
  };
  let preview: ReactNode, controls: ReactNode;
  switch (name) {
    case "Field":
    case "CurrencyField": {
      preview =
        name === "Field" ? (
          <Field
            {...fieldProps}
            disabled={disabled}
            onChange={(e) => set(e.target.value)}
          />
        ) : (
          <CurrencyField {...fieldProps} onChange={set} />
        );
      controls = (
        <>
          <Field
            label="Label"
            value={label}
            onChange={(e) => write(e.target.value)}
          />
          <Row>
            <Switch label="Show error" checked={checked} onChange={toggle} />
            {name === "Field" && (
              <Switch label="Disabled" checked={disabled} onChange={disable} />
            )}
            <Button variant="secondary" onPress={() => set("")}>
              Clear value
            </Button>
          </Row>
        </>
      );
      break;
    }
    case "Switch":
      preview = (
        <Switch label={label || name} checked={checked} onChange={toggle} />
      );
      controls = (
        <>
          <Field
            label="Label"
            value={label}
            onChange={(e) => write(e.target.value)}
          />
          <Switch label="Checked" checked={checked} onChange={toggle} />
        </>
      );
      break;
    case "Canvas":
      preview = (
        <p>
          This inspector is the live Canvas. Drag its grip or focus it and use
          the arrow keys. Home collapses it, Enter restores it and End expands
          it.
        </p>
      );
      controls = (
        <Switch label="Flush layout" checked={flush} onChange={setFlush} />
      );
  }
  return (
    <>
      <Stack>
        <h3>Live preview</h3>
        {preview}
      </Stack>
      <Stack>
        <h3>Controls</h3>
        {controls}
      </Stack>
    </>
  );
}
export function Inspector({
  name,
  flush,
  setFlush,
}: {
  name: ComponentName;
  flush: boolean;
  setFlush: (flush: boolean) => void;
}) {
  const { guidance, usage, props } = catalog[name];
  return (
    <Stack gap={24}>
      <Text kind="heading-lg">{name}</Text>
      <Editor key={name} name={name} flush={flush} setFlush={setFlush} />
      <Stack>
        <h3>Usage</h3>
        <p>{guidance}</p>
        <CodeBlock code={usage} />
      </Stack>
      <Stack className="inspector-props">
        <h3>Props</h3>
        {Object.entries(props).map(([key, [type, status]]) => (
          <Stack
            key={key}
            gap={4}
            style={{ borderTop: "1px solid var(--edge)", paddingTop: 12 }}
          >
            <Row className="between">
              <Text kind="label-md">{key}</Text>
              <small>
                {["Required", "Optional"].includes(status)
                  ? status
                  : "Default · " + status}
              </small>
            </Row>
            <Text kind="code-sm">{type}</Text>
          </Stack>
        ))}
      </Stack>
    </Stack>
  );
}
