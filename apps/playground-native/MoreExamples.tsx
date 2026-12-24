import React, { useState } from "react";
import { Keyboard } from "react-native";
import {
  UserRound,
  ChevronsUpDown,
  Minus,
  TextAlignStart,
  Route,
  MessageCircleQuestion,
  ShieldQuestion,
  Command,
  ChartNoAxesColumn,
} from "lucide-react-native";
import {
  Stack,
  Text,
  Field,
  Button,
  Switch,
  SegmentedControl,
  Avatar,
  Accordion,
  Divider,
  TextArea,
  Breadcrumbs,
  Tooltip,
  Confirmation,
  CommandMenu,
  Progress,
} from "@luma/native";

export const more = {
  Avatar: UserRound,
  Accordion: ChevronsUpDown,
  Divider: Minus,
  "Text area": TextAlignStart,
  Breadcrumbs: Route,
  Tooltip: MessageCircleQuestion,
  Confirmation: ShieldQuestion,
  "Command menu": Command,
  Progress: ChartNoAxesColumn,
};
export function MoreExamples({
  name,
  open,
}: {
  name: string;
  open: (name: string) => void;
}) {
  const [size, resize] = useState<"small" | "medium" | "large">("medium");
  const [value, set] = useState("");
  const [active, toggle] = useState(false);
  const [visible, show] = useState(false);
  const [count, change] = useState(3);
  switch (name) {
    case "Avatar":
      return (
        <>
          <Avatar size={size} name={value || "Mira Rao"} />
          <Field
            label="Name"
            value={value}
            onChange={set}
            placeholder="Mira Rao"
          />
          <SegmentedControl
            label="Size"
            options={["small", "medium", "large"] as const}
            value={size}
            onChange={resize}
          />
        </>
      );
    case "Accordion":
      return (
        <Accordion title="What is a polygon?">
          <Text>A closed shape with straight sides.</Text>
        </Accordion>
      );
    case "Divider":
      return (
        <>
          <Stack style={{ flexDirection: active ? "row" : "column" }}>
            <Text>Circle</Text>
            <Divider vertical={active} />
            <Text>Square</Text>
          </Stack>
          <Switch label="Vertical" value={active} onChange={toggle} />
        </>
      );
    case "Text area":
      return (
        <>
          <TextArea
            label="Project notes"
            value={value}
            onChange={set}
            maxLength={500}
            placeholder="Add a note"
            editable={!active}
          />
          <Text kind="caption">{value.length} / 500</Text>
          <Button onPress={() => Keyboard.dismiss()}>Done</Button>
          <Switch label="Read only" value={active} onChange={toggle} />
        </>
      );
    case "Breadcrumbs":
      return (
        <Breadcrumbs
          items={[
            { label: "Luma", onPress: () => open("") },
            { label: "List item", onPress: () => open("List item") },
          ]}
          current="Breadcrumbs"
        />
      );
    case "Tooltip":
      return (
        <>
          <Tooltip
            label="About drafts"
            hint="Drafts stay on this device until you publish."
          />
          <Button onPress={() => set("Draft saved")}>Save draft</Button>
          {value && <Text>{value}</Text>}
        </>
      );
    case "Confirmation":
      return (
        <>
          <Button
            variant={active ? "primary" : "destructive"}
            onPress={() => show(true)}
          >
            {active ? "Publish draft" : "Delete draft"}
          </Button>
          {value && <Text>{value}</Text>}
          <Switch label="Publish instead" value={active} onChange={toggle} />
          <Confirmation
            visible={visible}
            title={active ? "Publish draft?" : "Delete draft?"}
            confirmLabel={active ? "Publish" : "Delete"}
            destructive={!active}
            onClose={() => show(false)}
            onConfirm={() => set(active ? "Draft published" : "Draft deleted")}
          >
            <Text>
              {active
                ? "Everyone in the workspace can read this draft."
                : "This removes the draft."}
            </Text>
          </Confirmation>
        </>
      );
    case "Command menu":
      return (
        <>
          <Button onPress={() => show(true)}>Open commands</Button>
          <CommandMenu
            visible={visible}
            onClose={() => show(false)}
            commands={Object.fromEntries(
              [
                "Button",
                "Checkbox",
                "Tabs",
                "Date picker",
                "Card",
                "Dropdown",
                "Switch",
                "Slider",
              ].map((label) => [label, () => open(label)]),
            )}
          />
        </>
      );
    case "Progress":
      return (
        <>
          <Progress label="Files imported" value={count * 20} />
          <Text>{count} of 5 files</Text>
          <Button onPress={() => change(count === 5 ? 0 : count + 1)}>
            {count === 5 ? "Start over" : "Import next file"}
          </Button>
        </>
      );
  }
}
