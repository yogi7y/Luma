import { SquareCheck } from "lucide-react";

const approved = new Set([
  "Type scale",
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
  "Tabs",
  "DatePicker",
  "Breadcrumbs",
  "Card",
]);

export function Approval({ name }: { name: string }) {
  return approved.has(name) ? (
    <span className="approval" aria-hidden="true" title="Approved">
      <SquareCheck size={16} aria-hidden="true" />
    </span>
  ) : null;
}

export function approvalDescription(name: string) {
  return approved.has(name) ? "Approved" : undefined;
}
