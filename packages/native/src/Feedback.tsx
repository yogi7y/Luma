import React, { useEffect, ReactNode } from "react";
import { View, Pressable, AccessibilityInfo } from "react-native";
import { X } from "lucide-react-native";
import { Tone } from "@luma/core";
import {
  Text,
  Stack,
  Button,
  corners,
  useColors,
  LoadingIndicator,
} from "./primitives";

export function Toast({
  message,
  onDismiss,
  duration = 4000,
}: {
  message: string;
  onDismiss: () => void;
  duration?: number;
}) {
  const c = useColors();
  useEffect(() => {
    AccessibilityInfo.announceForAccessibility(message);
    if (duration <= 0) return;
    const t = setTimeout(onDismiss, duration);
    return () => clearTimeout(t);
  }, [message, duration, onDismiss]);
  return (
    <Stack
      style={{
        ...corners(),
        backgroundColor: c.ink,
        flexDirection: "row",
        alignItems: "center",
        paddingLeft: 16,
        paddingRight: 4,
        paddingVertical: 4,
      }}
    >
      <Text style={{ color: c.paper, flex: 1 }}>{message}</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Dismiss"
        onPress={onDismiss}
        style={{ padding: 12 }}
      >
        <X color={c.paper} size={20} />
      </Pressable>
    </Stack>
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
  const c = useColors();
  return (
    <Stack
      gap={4}
      style={{
        ...corners(),
        padding: 16,
        backgroundColor: c[`feedback-${tone}-tint`],
      }}
    >
      <Text kind="heading-sm" style={{ color: c[tone] }}>
        {title}
      </Text>
      <Text>{children}</Text>
    </Stack>
  );
}
export function Skeleton({ lines = 2 }: { lines?: number }) {
  const c = useColors();
  return (
    <Stack accessibilityState={{ busy: true }} gap={8}>
      {Array.from({ length: lines }, (_, i) => (
        <View
          key={i}
          style={{
            ...corners(12),
            height: 16,
            backgroundColor: c.edge,
            marginRight: i === lines - 1 ? 64 : 0,
          }}
        />
      ))}
    </Stack>
  );
}
type StateProps =
  | { state: "loading"; title: string; lines?: number }
  | { state: "empty"; title: string; description: string; action?: ReactNode }
  | { state: "error"; title: string; description: string; onRetry: () => void };
export function ContentState(props: StateProps) {
  const c = useColors();
  return (
    <Stack accessibilityLiveRegion="polite">
      <Text
        accessibilityRole={props.state === "error" ? "alert" : "header"}
        kind={props.state === "loading" ? "body-sm" : "heading-lg"}
      >
        {props.title}
      </Text>
      {props.state === "loading" ? (
        <>
          <LoadingIndicator />
          <Skeleton lines={props.lines} />
        </>
      ) : (
        <>
          <Text style={{ color: c.mute }}>{props.description}</Text>
          {props.state === "error" ? (
            <Button variant="secondary" onPress={props.onRetry}>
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
