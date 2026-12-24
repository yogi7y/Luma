import { CircleCheck } from "lucide-react";

const approved = new Set([
  "Type scale",
  "Icons",
  "Colors",
  "Authentication",
  "Loading",
  "Empty",
  "Error",
  "Tabs",
  "Toast",
  "Confirmation",
  "Progress",
  "ListItem",
  "Avatar",
  "Accordion",
  "Divider",
  "Pie chart",
  "Horizontal bar chart",
  "Bar chart",
  "Spacing",
  "Border radius",
  "Elevation",
  "Motion",
  "Buttons",
  "Checkbox",
  "RadioGroup",
  "Switch",
  "SegmentedControl",
  "Chip",
  "Slider",
  "Field",
  "Dropdown",
  "TextArea",
  "CurrencyField",
  "Canvas",
  "Status",
  "Callout",
  "DatePicker",
  "Breadcrumbs",
  "Card",
]);

export function Approval({ name }: { name: string }) {
  return approved.has(name) ? (
    <span className="approval" aria-hidden="true" title="Approved">
      <CircleCheck
        size={16}
        fill="var(--success)"
        color="var(--paper)"
        strokeWidth={2.75}
        aria-hidden="true"
      />
    </span>
  ) : null;
}

export function approvalDescription(name: string) {
  return approved.has(name) ? "Approved" : undefined;
}
