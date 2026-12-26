import React, { useState } from "react";
import { ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Sun, Inbox, CalendarDays, Star, Plus } from "lucide-react-native";
import {
  BottomNavigation,
  Button,
  Canvas,
  Checkbox,
  Field,
  SegmentedControl,
  Stack,
  Switch,
  Text,
  corners,
  useColors,
} from "@luma/native";
import { ViewCode } from "./ViewCode";

const icons = { Today: Sun, Week: CalendarDays, Inbox, Starred: Star };
type Route = keyof typeof icons;
const routes = Object.keys(icons) as Route[];
const initial = {
  Today: ["Review the proposal", "Call the design team", "Pick up groceries"],
  Week: ["Book train tickets", "Plan the weekend"],
  Inbox: ["Find a reading lamp", "Check flight prices"],
  Starred: ["Renew the lease", "Send the invoice"],
};
export function NavigationExample() {
  const c = useColors();
  const insets = useSafeAreaInsets();
  const [page, go] = useState<Route>("Today");
  const [count, setCount] = useState<"Three" | "Four">("Three");
  const [style, setStyle] = useState<"Icons and text" | "Icons only">(
    "Icons and text",
  );
  const [action, setAction] = useState(true);
  const [items, setItems] = useState(initial);
  const [done, setDone] = useState<Record<string, boolean>>({});
  const [open, show] = useState(false);
  const [draft, setDraft] = useState("");
  function add() {
    if (!draft.trim()) return;
    setItems({ ...items, [page]: [...items[page], draft.trim()] });
    setDraft("");
    show(false);
  }
  return (
    <>
      <ScrollView contentContainerStyle={{ padding: 20, gap: 24 }}>
        <Stack gap={12}>
          <View style={{ justifyContent: "center", minHeight: 46 }}>
            <Text kind="heading-lg">{page}</Text>
            <ViewCode name="Bottom navigation" inline />
          </View>
          <Stack
            gap={4}
            style={{
              ...corners(),
              backgroundColor: c.paper,
              paddingHorizontal: 16,
              paddingVertical: 8,
            }}
          >
            {items[page].map((item, i) => {
              const key = page + i;
              return (
                <Checkbox
                  key={key}
                  label={item}
                  checked={!!done[key]}
                  onChange={(checked) => setDone({ ...done, [key]: checked })}
                />
              );
            })}
          </Stack>
        </Stack>
        <Stack gap={16}>
          <Text kind="heading-md">Settings</Text>
          <SegmentedControl
            label="Style"
            options={["Icons and text", "Icons only"] as const}
            value={style}
            onChange={setStyle}
          />
          <SegmentedControl
            label="Destinations"
            options={["Three", "Four"] as const}
            value={count}
            onChange={(n) => {
              if (n === "Three" && page === "Starred") go("Today");
              setCount(n);
            }}
          />
          <Switch label="Primary action" value={action} onChange={setAction} />
        </Stack>
      </ScrollView>
      <View style={{ paddingHorizontal: 16, paddingTop: 12, paddingBottom: 8 }}>
        <BottomNavigation
          options={count === "Three" ? routes.slice(0, 3) : routes}
          value={page}
          onChange={go}
          variant={style === "Icons only" ? "icon-only" : "labeled"}
          renderIcon={(name, color) => {
            const Icon = icons[name];
            return <Icon size={22} color={color} />;
          }}
          action={
            action
              ? {
                  label: "Add task",
                  renderIcon: (color) => <Plus color={color} size={28} />,
                  onPress: () => show(true),
                }
              : undefined
          }
        />
      </View>
      <Canvas
        visible={open}
        title="New task"
        onClose={() => show(false)}
        topInset={insets.top}
        bottomInset={insets.bottom}
      >
        <Stack gap={16}>
          <Field
            label="Task name"
            value={draft}
            onChange={setDraft}
            onSubmitEditing={add}
          />
          <Button disabled={!draft.trim()} onPress={add}>
            {"Add to " + page}
          </Button>
        </Stack>
      </Canvas>
    </>
  );
}
