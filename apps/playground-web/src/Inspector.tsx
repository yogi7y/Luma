import { CodeBlock } from "./CodeBlock";
import { useState, type ComponentProps, type ReactNode } from "react";

import {
  Field,
  CurrencyField,
  OTPField,
  DateRange,
  Switch,
  Tabs,
  Chart,
  Canvas,
  Stack,
  Row,
  Text,
  Button,
  Select,
} from "@luma/web";
const components = {
  Field,
  CurrencyField,
  OTPField,
  DateRange,
  Switch,
  Tabs,
  Chart,
  Canvas,
};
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
  Field: {
    guidance:
      "Use a field for one short answer. Keep its label visible and put a specific correction below the input when validation fails.",
    usage:
      '<Field label="Project" value={name} onChange={e => setName(e.target.value)} />',
    props: {
      ...valueProps,
      value: ['InputHTMLAttributes<HTMLInputElement>["value"]', "Optional"],
      onChange: ["ChangeEventHandler<HTMLInputElement>", "Optional"],
      disabled: ["boolean", "false"],
      type: ["HTMLInputTypeAttribute", "text"],
    },
  },
  CurrencyField: {
    guidance:
      "Name the currency in the label. Keep the amount as a string while editing so a trailing decimal is preserved. The field accepts up to two fractional digits.",
    usage:
      '<CurrencyField label="Amount (USD)" value={amount} onChange={setAmount} />',
    props: valueProps,
  },
  OTPField: {
    guidance:
      "Use this for a six-digit verification code. Allow paste and keep the value as text so leading zeros survive.",
    usage:
      '<OTPField label="Verification code" value={code} onChange={setCode} />',
    props: valueProps,
  },
  DateRange: {
    guidance:
      "Use a range for a booking or report period. Store both dates together and check the end date before submitting.",
    usage: "<DateRange value={[start, end]} onChange={setRange} />",
    props: {
      value: ["[string, string] · YYYY-MM-DD", "Required"],
      onChange: ["(range: [string, string]) => void", "Required"],
    },
  },
  Switch: {
    guidance:
      "Use a switch for a setting that takes effect immediately. Name the setting so its label still makes sense when it is off.",
    usage: '<Switch label="Email receipt" checked={send} onChange={setSend} />',
    props: {
      label: ["string", "Required"],
      checked: ["boolean", "Required"],
      onChange: ["(checked: boolean) => void", "Required"],
    },
  },
  Tabs: {
    guidance:
      "Use tabs for closely related views of the same data. Choose a value from the supplied options and use the arrow keys to move between them.",
    usage:
      '<Tabs options={["Day", "Week", "Month"]} value={period} onChange={setPeriod} />',
    props: {
      value: ["T extends string", "Required"],
      options: ["readonly T[]", "Required"],
      onChange: ["(value: T) => void", "Required"],
    },
  },
  Chart: {
    guidance:
      "Compare measurements in order. Give each point a short label and use null for a missing observation. Hover to preview a value or select it to keep it visible.",
    usage:
      '<Chart data={[{label: "Mon", value: 12}, {label: "Tue", value: 30}]} unit="tasks" />',
    props: {
      data: ["{label: string, value: number | null}[]", "Required"],
      unit: ["string", "Required"],
    },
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
      requestKey: ["number · change to reopen", "Optional"],
      onClose: ["() => void", "Required"],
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
    <Stack gap={8}>
      <h3>
        <button
          type="button"
          className="inspect-title"
          aria-expanded={expanded}
          onClick={(e) => {
            e.currentTarget.focus({ preventScroll: true });
            reveal();
          }}
        >
          {name}
        </button>
      </h3>
      {children}
    </Stack>
  );
}
function Editor({
  name,
  flush,
  setFlush,
}: {
  name: ComponentName;
  flush: boolean;
  setFlush: (flush: boolean) => void;
}) {
  const [checked, toggle] = useState(false),
    [disabled, disable] = useState(false);
  const [value, set] = useState(
    (
      {
        Field: "Studio library",
        CurrencyField: "128.50",
        OTPField: "2048",
        Tabs: "Week",
        Chart: "tasks",
      } as Partial<Record<ComponentName, string>>
    )[name] ?? "",
  );
  const [label, write] = useState(
    (
      {
        Switch: "Email receipt",
        Field: "Project",
        CurrencyField: "Amount (USD)",
        OTPField: "Verification code",
      } as Partial<Record<ComponentName, string>>
    )[name] ?? "",
  );
  const [range, dates] = useState<[string, string]>([
    "2026-10-12",
    "2026-10-17",
  ]);
  const [series, choose] = useState("Complete");
  const fieldProps = {
    value,
    label: label || name,
    error: checked ? "Check this value" : undefined,
  };
  let preview: ReactNode, controls: ReactNode;
  switch (name) {
    case "Field":
    case "CurrencyField":
    case "OTPField": {
      const Input = name === "CurrencyField" ? CurrencyField : OTPField;
      preview =
        name === "Field" ? (
          <Field
            {...fieldProps}
            disabled={disabled}
            onChange={(e) => set(e.target.value)}
          />
        ) : (
          <Input {...fieldProps} onChange={set} />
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
    case "Tabs": {
      const options = ["Day", "Week", "Month"];
      preview = <Tabs options={options} value={value} onChange={set} />;
      controls = (
        <label>
          Selected period{" "}
          <Select
            label="Selected period"
            value={value}
            options={options}
            onChange={set}
          />
        </label>
      );
      break;
    }
    case "DateRange":
      preview = <DateRange value={range} onChange={dates} />;
      controls = (
        <Row>
          <Button
            variant="secondary"
            onPress={() => dates(["2026-10-12", "2026-10-18"])}
          >
            One week
          </Button>
          <Button variant="quiet" onPress={() => dates(["", ""])}>
            Clear dates
          </Button>
        </Row>
      );
      break;
    case "Chart": {
      const data = [12, 27, 21, 43, 39].map((v, i) => ({
        value: series === "Gap" && i === 2 ? null : v,
        label: ["Mon", "Tue", "Wed", "Thu", "Fri"][i],
      }));
      preview = (
        <Chart
          data={
            series === "Empty"
              ? []
              : series === "Single"
                ? data.slice(0, 1)
                : data
          }
          unit={value}
        />
      );
      controls = (
        <>
          <Field
            label="Unit"
            value={value}
            onChange={(e) => set(e.target.value)}
          />
          <Tabs
            options={["Complete", "Gap", "Single", "Empty"]}
            value={series}
            onChange={choose}
          />
        </>
      );
      break;
    }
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
      <Stack>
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
