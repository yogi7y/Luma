import React, { createContext, useContext, PropsWithChildren } from "react";
import {
  StyleSheet,
  Text as RNText,
  TextProps,
  View,
  ViewProps,
  Pressable,
} from "react-native";
import { palette, Theme, Role, typography } from "@luma/core";
import {
  Figtree_400Regular,
  Figtree_600SemiBold,
  Figtree_700Bold,
  useFonts,
} from "@expo-google-fonts/figtree";
import { ChevronRight } from "lucide-react-native";
import {
  AccessibilityInfo,
  Animated,
  Switch as NativeSwitch,
  ActivityIndicator,
  TextInput,
  TextInputProps,
  Modal,
  ScrollView,
  PanResponder,
} from "react-native";
import {
  ActionProps,
  ValueProps,
  ChoiceProps,
  cleanAmount,
  otp,
  Tone,
} from "@luma/core";
import { corners } from "./corners";
import { useState, useRef, useEffect } from "react";
export { corners } from "./corners";
const ThemeContext = createContext<Theme>("Sage Light");
export const useTheme = () => useContext(ThemeContext);
export const useColors = () => palette(useTheme());
export function LumaProvider({
  theme,
  children,
}: PropsWithChildren<{ theme: Theme }>) {
  const [loaded, error] = useFonts({
    Figtree_400Regular,
    Figtree_600SemiBold,
    Figtree_700Bold,
  });
  if (error) throw error;
  return loaded ? (
    <ThemeContext.Provider value={theme}>{children}</ThemeContext.Provider>
  ) : null;
}
export function textStyle(role: Role) {
  const { fontWeight, ...metrics } = typography(role, true);
  return {
    ...metrics,
    fontFamily: {
      400: "Figtree_400Regular",
      600: "Figtree_600SemiBold",
      700: "Figtree_700Bold",
    }[fontWeight],
  };
}
export function Text({
  kind = "body-md",
  style,
  ...props
}: TextProps & { kind?: Role }) {
  return (
    <RNText
      {...props}
      style={[
        textStyle(kind),
        { color: useColors().ink },
        kind.startsWith("metric") && { fontVariant: ["tabular-nums"] },
        style,
      ]}
    />
  );
}
export function Stack({
  gap = 12,
  style,
  ...props
}: ViewProps & { gap?: number }) {
  return <View {...props} style={[{ gap }, style]} />;
}
export function List({
  children,
  style,
  separatorInset = 16,
  ...props
}: ViewProps & { separatorInset?: number }) {
  const c = useColors();
  return (
    <View
      {...props}
      style={[
        { ...corners(), overflow: "hidden", backgroundColor: c.paper },
        style,
      ]}
    >
      {React.Children.toArray(children).map((child, index) => (
        <React.Fragment
          key={React.isValidElement(child) ? (child.key ?? index) : index}
        >
          {index > 0 && (
            <View
              style={{
                height: StyleSheet.hairlineWidth,
                marginStart: separatorInset,
                marginEnd: 16,
                backgroundColor: c.edge,
              }}
            />
          )}
          {child}
        </React.Fragment>
      ))}
    </View>
  );
}
export function ListItem({
  title,
  onPress,
  children,
}: PropsWithChildren<{ title: string; onPress: () => void }>) {
  const c = useColors();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => ({
        minHeight: 54,
        paddingVertical: 10,
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        paddingHorizontal: 16,
        backgroundColor: pressed ? c.soft : c.paper,
      })}
    >
      {children}
      <Text kind="body-md" style={{ flex: 1 }}>
        {title}
      </Text>
      <ChevronRight size={18} color={c.mute} />
    </Pressable>
  );
}

export function useReducedMotion() {
  const [reduce, set] = useState(true);
  useEffect(() => {
    let live = true;
    AccessibilityInfo.isReduceMotionEnabled().then((v) => {
      if (live) set(v);
    });
    const sub = AccessibilityInfo.addEventListener("reduceMotionChanged", set);
    return () => {
      live = false;
      sub.remove();
    };
  }, []);
  return reduce;
}
const springs = {
  smooth: { stiffness: 240, damping: 29 },
  snappy: { stiffness: 460, damping: 34 },
  playful: { stiffness: 360, damping: 21 },
  gentle: { stiffness: 150, damping: 24 },
};
export function useSpring(initial: number, preset: keyof typeof springs) {
  const value = useRef(new Animated.Value(initial)).current;
  const reduced = useReducedMotion();
  const move = (toValue: number, velocity = 0) => {
    if (reduced) value.setValue(toValue);
    else
      Animated.spring(value, {
        ...springs[preset],
        velocity,
        toValue,
        useNativeDriver: true,
      }).start();
  };
  return { value, move, reduced };
}
export function Button({
  children,
  variant = "primary",
  disabled,
  loading,
  onPress,
}: ActionProps & { children: string }) {
  const c = useColors(),
    { value, move } = useSpring(1, "snappy");
  const bg = {
    primary: c.brand,
    secondary: c.soft,
    quiet: "transparent",
    destructive: c.danger,
  }[variant];
  const color =
    variant === "quiet"
      ? c.brand
      : variant === "secondary"
        ? c.ink
        : variant === "destructive"
          ? c.paper
          : c.on;
  return (
    <Animated.View style={{ transform: [{ scale: value }] }}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={children}
        accessibilityState={{ disabled: disabled || loading, busy: loading }}
        disabled={disabled || loading}
        onPress={onPress}
        onPressIn={() => move(0.97)}
        onPressOut={() => move(1)}
        style={{
          ...corners(),
          minHeight: 48,
          paddingHorizontal: 16,
          paddingVertical: 12,
          alignItems: "center",
          justifyContent: "center",
          opacity: disabled ? 0.5 : 1,
          backgroundColor: bg,
        }}
      >
        <Text kind="label-lg" style={{ color, opacity: loading ? 0 : 1 }}>
          {children}
        </Text>
        {loading && (
          <ActivityIndicator style={{ position: "absolute" }} color={color} />
        )}
      </Pressable>
    </Animated.View>
  );
}
export function Switch({
  value,
  label,
  onChange,
  disabled,
}: {
  value: boolean;
  label: string;
  onChange: (v: boolean) => void;
  disabled?: boolean;
}) {
  const c = useColors();
  return (
    <Stack
      style={{ flexDirection: "row", alignItems: "center", minHeight: 48 }}
    >
      <Text style={{ flex: 1 }}>{label}</Text>
      <NativeSwitch
        accessibilityLabel={label}
        disabled={disabled}
        value={value}
        onValueChange={onChange}
        trackColor={{ true: c.brand, false: c.edge }}
      />
    </Stack>
  );
}
export function Field({
  label,
  value,
  error,
  onChange,
  ...props
}: ValueProps &
  Pick<
    TextInputProps,
    | "keyboardType"
    | "placeholder"
    | "maxLength"
    | "editable"
    | "textContentType"
  >) {
  const [focus, set] = useState(false),
    c = useColors();
  return (
    <Stack gap={6}>
      <Text kind="label-md">{label}</Text>
      <TextInput
        {...props}
        accessibilityLabel={label}
        value={value}
        onChangeText={onChange}
        onFocus={() => set(true)}
        onBlur={() => set(false)}
        placeholderTextColor={c.mute}
        selectionColor={c.brand}
        style={{
          ...textStyle("body-md"),
          ...corners(),
          padding: 14,
          minHeight: 50,
          color: c.ink,
          borderWidth: 1,
          borderColor: error ? c.danger : focus ? c.focus : c.edge,
        }}
      />
      {error && (
        <Text
          kind="caption"
          accessibilityRole="alert"
          style={{ color: c.danger }}
        >
          {error}
        </Text>
      )}
    </Stack>
  );
}
export const CurrencyField = (p: ValueProps) => (
  <Field
    {...p}
    keyboardType="decimal-pad"
    onChange={(v) => p.onChange(cleanAmount(v))}
  />
);
export const OTPField = (p: ValueProps) => (
  <Field
    {...p}
    keyboardType="number-pad"
    textContentType="oneTimeCode"
    onChange={(v) => p.onChange(otp(v))}
  />
);
export function Status({ tone, children }: PropsWithChildren<{ tone: Tone }>) {
  const c = useColors();
  return (
    <View
      style={{
        ...corners(),
        padding: 14,
        backgroundColor: c[`feedback-${tone}-tint`],
      }}
    >
      <Text style={{ color: c[tone] }}>{children}</Text>
    </View>
  );
}
export function Tabs<T extends string>({
  options,
  value,
  onChange,
}: ChoiceProps<T>) {
  const c = useColors();
  return (
    <Stack gap={4} style={{ flexDirection: "row", flexWrap: "wrap" }}>
      {options.map((v) => (
        <Pressable
          key={v}
          accessibilityRole="tab"
          accessibilityState={{ selected: v === value }}
          onPress={() => onChange(v)}
          style={{
            ...corners(),
            minHeight: 44,
            padding: 12,
            backgroundColor: v === value ? c["background-selected"] : c.paper,
          }}
        >
          <Text kind="label-md">{v}</Text>
        </Pressable>
      ))}
    </Stack>
  );
}
type Overlay = PropsWithChildren<{
  visible: boolean;
  title: string;
  onClose: () => void;
}>;
export function Dialog({ visible, title, onClose, children }: Overlay) {
  const c = useColors();
  return (
    <Modal transparent visible={visible} onRequestClose={onClose}>
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          padding: 24,
          backgroundColor: c["overlay-scrim"],
        }}
      >
        <Stack
          style={{
            ...corners(24),
            backgroundColor: c.paper,
            padding: 24,
            maxHeight: "85%",
          }}
        >
          <Text kind="heading-lg">{title}</Text>
          <ScrollView automaticallyAdjustKeyboardInsets>{children}</ScrollView>
          <Button onPress={onClose}>Close</Button>
        </Stack>
      </View>
    </Modal>
  );
}
export function Canvas({ visible, title, onClose, children }: Overlay) {
  const c = useColors(),
    { value, move, reduced } = useSpring(0, "smooth");
  const [expanded, set] = useState(false);
  const start = useRef(0);
  const [size, resize] = useState(0);
  const settle = (full: boolean, velocity = 0) => {
    set(full);
    move(full ? 0 : size * 0.38, velocity);
  };
  useEffect(() => {
    if (visible && size) value.setValue(expanded ? 0 : size * 0.38);
  }, [visible, size, reduced]);
  const pan = PanResponder.create({
    onMoveShouldSetPanResponder: (_, g) => !reduced && Math.abs(g.dy) > 4,
    onPanResponderGrant: () => value.stopAnimation((n) => (start.current = n)),
    onPanResponderMove: (_, g) =>
      value.setValue(Math.max(0, start.current + g.dy)),
    onPanResponderRelease: (_, g) => {
      if (!expanded && g.dy > size * 0.23) onClose();
      else
        settle(
          Math.abs(g.vy) > 0.4 ? g.vy < 0 : start.current + g.dy < size * 0.19,
          g.vy * 1000,
        );
    },
    onPanResponderTerminate: () => settle(expanded),
  });
  return (
    <Modal visible={visible} transparent onRequestClose={onClose}>
      <View
        onLayout={(e) => resize(e.nativeEvent.layout.height)}
        style={{ flex: 1, paddingTop: 80, backgroundColor: c["overlay-scrim"] }}
      >
        <Animated.View
          style={{
            flex: 1,
            ...corners(28),
            backgroundColor: c.paper,
            paddingHorizontal: 20,
            transform: [{ translateY: value }],
          }}
        >
          <View
            {...pan.panHandlers}
            style={{ alignItems: "center", paddingVertical: 16, gap: 10 }}
          >
            <View
              style={{
                width: 40,
                height: 4,
                borderRadius: 2,
                backgroundColor: c.edge,
              }}
            />
            <Text kind="heading-md">{title}</Text>
          </View>
          <Stack style={{ flexDirection: "row" }}>
            <Button variant="secondary" onPress={() => settle(!expanded)}>
              {expanded ? "Collapse" : "Expand"}
            </Button>
            <Button variant="quiet" onPress={onClose}>
              Close
            </Button>
          </Stack>
          <ScrollView
            automaticallyAdjustKeyboardInsets
            contentContainerStyle={{
              paddingTop: 20,
              paddingBottom: expanded ? 60 : size * 0.38 + 60,
            }}
          >
            {children}
          </ScrollView>
        </Animated.View>
      </View>
    </Modal>
  );
}
