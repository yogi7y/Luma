import React, { useState } from "react";
import { View, Pressable } from "react-native";
import { Canvas, useColors, corners } from "@luma/native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { readLocal, writeLocal } from "./storage";
import { ChevronLeft } from "lucide-react-native";
export function useWorkspace<T>(
  id:
    | "tasks"
    | "calendar"
    | "pipeline"
    | "finance"
    | "family"
    | "posts"
    | "stays"
    | "inbox"
    | "budget"
    | "reader",
  initial: () => T,
) {
  const [state, set] = useState<T>(() => {
    try {
      return JSON.parse(readLocal(id) ?? "null") ?? initial();
    } catch {
      return initial();
    }
  });
  function update(next: T) {
    set(next);
    writeLocal(id, next);
  }
  return [state, update] as const;
}
export function Tool({
  label,
  icon: Icon,
  onPress,
  primary = false,
  selected,
}: {
  label: string;
  icon: typeof ChevronLeft;
  onPress: () => void;
  primary?: boolean;
  selected?: boolean;
}) {
  const c = useColors();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected }}
      onPress={onPress}
      style={{
        ...corners(16),
        height: 44,
        width: 44,
        backgroundColor: primary
          ? c.brand
          : selected
            ? c["background-selected"]
            : "transparent",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Icon size={21} color={primary ? c.on : c.brand} />
    </Pressable>
  );
}
export function Sheet({
  title,
  close,
  children,
}: {
  title: string;
  close: () => void;
  children: React.ReactNode;
}) {
  const { top, bottom } = useSafeAreaInsets();
  return (
    <Canvas
      visible={!!title}
      title={title}
      onClose={close}
      topInset={top}
      bottomInset={bottom}
    >
      {children}
    </Canvas>
  );
}
export const row = {
  flexDirection: "row",
  gap: 8,
  alignItems: "center",
  flexWrap: "wrap",
} as const;
