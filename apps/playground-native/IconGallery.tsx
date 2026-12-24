import { iconSvg } from "./iconSvg";
import React, { useState } from "react";
import { Pressable, View, Clipboard } from "react-native";
import {
  House,
  Hotel,
  Globe,
  DoorOpen,
  Wifi,
  CookingPot,
  Car,
  CircleCheck,
  TriangleAlert,
  Info,
  CircleAlert,
  Bookmark,
  Star,
  Search,
  RefreshCw,
  Plus,
  Check,
  ChevronRight,
  X,
  Mail,
  Copy,
  SlidersHorizontal,
  Moon,
  Sun,
  Heart,
  MousePointerClick,
  ListChecks,
  TextCursorInput,
  MessageSquare,
  Users,
  Type,
  Palette,
  MoveHorizontal,
  Calendar,
  Shapes,
  Loader,
  ChartColumn,
  Columns3,
  Workflow,
  ChevronLeft,
  ChevronDown,
  CornerDownLeft,
  ArrowDown,
  ArrowUp,
  PanelRight,
} from "lucide-react-native";
import {
  Button,
  Stack,
  Text,
  SegmentedControl,
  corners,
  useColors,
} from "@luma/native";
const icons = {
  home: House,
  hotel: Hotel,
  globe: Globe,
  door: DoorOpen,
  wifi: Wifi,
  kitchen: CookingPot,
  car: Car,
  success: CircleCheck,
  warn: TriangleAlert,
  info: Info,
  error: CircleAlert,
  bookmark: Bookmark,
  star: Star,
  search: Search,
  refresh: RefreshCw,
  plus: Plus,
  check: Check,
  right: ChevronRight,
  close: X,
  mail: Mail,
  copy: Copy,
  tune: SlidersHorizontal,
  moon: Moon,
  sun: Sun,
  heart: Heart,
  buttons: MousePointerClick,
  selection: ListChecks,
  fields: TextCursorInput,
  feedback: MessageSquare,
  members: Users,
  type: Type,
  color: Palette,
  spacing: MoveHorizontal,
  calendar: Calendar,
  symbols: Shapes,
  states: Loader,
  metrics: ChartColumn,
  board: Columns3,
  flow: Workflow,
  left: ChevronLeft,
  down: ChevronDown,
  "corner-down-left": CornerDownLeft,
  "arrow-down": ArrowDown,
  "arrow-up": ArrowUp,
  "panel-right": PanelRight,
};

export function IconGallery() {
  const c = useColors();
  const [expanded, expand] = useState(false);
  const [size, resize] = useState("20");
  const [name, select] = useState<keyof typeof icons>("home");
  const Selected = icons[name];
  const [copied, notify] = useState("");
  React.useEffect(() => {
    notify("");
  }, [name, size]);
  return (
    <>
      <Stack
        gap={8}
        style={{
          ...corners(),
          backgroundColor: c.soft,
          padding: 20,
          alignItems: "center",
        }}
      >
        <Selected size={Number(size)} color={c.brand} />
        <Text kind="label-lg" accessibilityLiveRegion="polite">
          {name}
        </Text>
      </Stack>
      <Button
        variant="quiet"
        onPress={() => {
          try {
            Clipboard.setString(iconSvg(name, size));
            notify("Copied " + name + " SVG");
          } catch {
            notify("Couldn’t copy SVG. Check clipboard access.");
          }
        }}
      >
        Copy SVG
      </Button>
      {!!copied && <Text accessibilityLiveRegion="polite">{copied}</Text>}
      <SegmentedControl
        label="Icon size (pt)"
        options={["16", "20", "24", "32"]}
        value={size}
        onChange={resize}
      />
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
        {(Object.keys(icons) as (keyof typeof icons)[])
          .slice(0, expanded ? undefined : 12)
          .map((key) => {
            const Glyph = icons[key];
            return (
              <Pressable
                key={key}
                accessibilityRole="button"
                accessibilityState={{ selected: key === name }}
                accessibilityLabel={key}
                onPress={() => select(key)}
                style={({ pressed }) => ({
                  ...corners(14),
                  width: 48,
                  height: 48,
                  alignItems: "center",
                  justifyContent: "center",
                  backgroundColor:
                    pressed || key === name ? c["background-selected"] : c.soft,
                  borderWidth: 1,
                  borderColor: key === name ? c.brand : "transparent",
                })}
              >
                <Glyph size={20} color={key === name ? c.brand : c.ink} />
              </Pressable>
            );
          })}
      </View>
      <Button variant="secondary" onPress={() => expand(!expanded)}>
        {expanded ? "Show fewer icons" : "Show all icons"}
      </Button>
    </>
  );
}
