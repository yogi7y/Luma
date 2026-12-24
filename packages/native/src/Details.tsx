import React, { useState, type ReactNode } from "react";
import { View, Pressable } from "react-native";
import { ChevronDown, ChevronRight, Info } from "lucide-react-native";
import {
  Text,
  Stack,
  Button,
  Dialog,
  Field,
  List,
  ListItem,
  corners,
  useColors,
} from "./primitives";
import { SearchField } from "./Controls";

export function TextArea(
  props: Omit<React.ComponentProps<typeof Field>, "multiline">,
) {
  return <Field {...props} multiline />;
}
export function Breadcrumbs({
  items,
  current,
}: {
  items: readonly { label: string; onPress: () => void }[];
  current: string;
}) {
  const c = useColors();
  return (
    <Stack
      gap={4}
      style={{ flexDirection: "row", alignItems: "center", flexWrap: "wrap" }}
    >
      {items.map((item) => (
        <React.Fragment key={item.label}>
          <Pressable
            accessibilityRole="link"
            onPress={item.onPress}
            style={{ minHeight: 44, justifyContent: "center" }}
          >
            <Text kind="label-md" style={{ color: c.brand }}>
              {item.label}
            </Text>
          </Pressable>
          <ChevronRight color={c.mute} size={16} />
        </React.Fragment>
      ))}
      <Text kind="label-md">{current}</Text>
    </Stack>
  );
}
export function Avatar({
  name,
  size = "medium",
}: {
  name: string;
  size?: "small" | "medium" | "large";
}) {
  const c = useColors();
  const n = { small: 32, medium: 44, large: 64 }[size];
  const words = name.trim().split(/\s+/);
  return (
    <View
      accessible
      accessibilityLabel={name}
      accessibilityRole="image"
      style={{
        width: n,
        height: n,
        borderRadius: n / 2,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: c["background-selected"],
      }}
    >
      <Text
        kind={
          size === "small"
            ? "label-sm"
            : size === "large"
              ? "heading-sm"
              : "label-lg"
        }
      >
        {(words.length > 1 ? [words[0], words[words.length - 1]] : words)
          .map((w) => Array.from(w)[0])
          .join("")
          .toUpperCase() || "?"}
      </Text>
    </View>
  );
}
export function Accordion({
  title,
  children,
  defaultOpen = false,
}: {
  title: string;
  children: ReactNode;
  defaultOpen?: boolean;
}) {
  const c = useColors();
  const [expanded, set] = useState(defaultOpen);
  return (
    <Stack
      gap={8}
      style={{ ...corners(), padding: 16, backgroundColor: c.soft }}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded }}
        onPress={() => set(!expanded)}
        style={{
          flexDirection: "row",
          gap: 12,
          alignItems: "center",
          minHeight: 44,
        }}
      >
        <Text kind="label-lg" style={{ flex: 1 }}>
          {title}
        </Text>
        <ChevronDown
          size={18}
          color={c.brand}
          style={{ transform: [{ rotate: expanded ? "180deg" : "0deg" }] }}
        />
      </Pressable>
      {expanded && children}
    </Stack>
  );
}
export function Divider({ vertical = false }: { vertical?: boolean }) {
  const c = useColors();
  return (
    <View
      style={{
        alignSelf: "stretch",
        ...(vertical ? { width: 1 } : { height: 1 }),
        backgroundColor: c.edge,
        borderRadius: 1,
      }}
    />
  );
}
export function Progress({ value, label }: { value: number; label: string }) {
  const c = useColors();
  const now = Number.isFinite(value) ? Math.min(100, Math.max(0, value)) : 0;
  return (
    <Stack
      accessibilityRole="progressbar"
      accessible
      accessibilityLabel={label}
      accessibilityValue={{ min: 0, max: 100, now }}
    >
      <Text kind="label-md">
        {label} · {Math.round(now)}%
      </Text>
      <View
        style={{
          ...corners(4),
          height: 8,
          backgroundColor: c.edge,
          overflow: "hidden",
        }}
      >
        <View
          style={{
            ...corners(4),
            height: 8,
            width: `${now}%`,
            backgroundColor: c.brand,
          }}
        />
      </View>
    </Stack>
  );
}
export function Tooltip({ label, hint }: { label: string; hint: string }) {
  const c = useColors();
  const [open, set] = useState(false);
  return (
    <Stack gap={8}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        accessibilityLabel={label}
        accessibilityHint={hint}
        onPress={() => set(!open)}
        onAccessibilityEscape={() => set(false)}
        style={{
          alignItems: "center",
          flexDirection: "row",
          minHeight: 44,
          gap: 8,
        }}
      >
        <Info size={18} color={c.brand} />
        <Text kind="label-md">{label}</Text>
      </Pressable>
      {open && (
        <Text
          accessibilityLiveRegion="polite"
          kind="body-sm"
          style={{
            ...corners(12),
            backgroundColor: c.ink,
            color: c.paper,
            padding: 12,
          }}
        >
          {hint}
        </Text>
      )}
    </Stack>
  );
}
export function Confirmation({
  visible,
  title,
  children,
  confirmLabel,
  destructive = false,
  onClose,
  onConfirm,
}: React.ComponentProps<typeof Dialog> & {
  confirmLabel: string;
  destructive?: boolean;
  onConfirm: () => void;
}) {
  return (
    <Dialog title={title} visible={visible} onClose={onClose}>
      <Stack>
        {children}
        <Button
          variant={destructive ? "destructive" : "primary"}
          onPress={() => {
            onConfirm();
            onClose();
          }}
        >
          {confirmLabel}
        </Button>
      </Stack>
    </Dialog>
  );
}
export function CommandMenu({
  visible,
  onClose,
  commands,
}: {
  visible: boolean;
  onClose: () => void;
  commands: Record<string, () => void>;
}) {
  const [query, search] = useState("");
  const matches = Object.keys(commands).filter((name) =>
    name.toLowerCase().includes(query.trim().toLowerCase()),
  );
  function close() {
    search("");
    onClose();
  }
  return (
    <Dialog visible={visible} onClose={close} title="Commands">
      <Stack>
        <SearchField label="Search commands" value={query} onChange={search} />
        {matches.length ? (
          <List>
            {matches.map((name) => (
              <ListItem
                key={name}
                title={name}
                onPress={() => {
                  close();
                  commands[name]();
                }}
              />
            ))}
          </List>
        ) : (
          <Text>No matches</Text>
        )}
      </Stack>
    </Dialog>
  );
}
