export const themes = {
  "Sage Light": {
    dark: false,
    paper: "#faf6ef",
    desk: "#f1ebe2",
    ink: "#212d25",
    mute: "#635e54",
    soft: "#efeae1",
    line: "#817d72",
    edge: "#dfd9cd",
    grey: "#817d72",
    on: "#ffffff",
    accent: "#6b7f6e",
    brand: "#496451",
  },
  "Rose Light": {
    dark: false,
    paper: "#ffffff",
    desk: "#f2f2f3",
    ink: "#222222",
    mute: "#676767",
    soft: "#f6f6f6",
    line: "#919191",
    edge: "#ebebeb",
    grey: "",
    on: "#ffffff",
    accent: "#ff385c",
    brand: "#d50c45",
  },
  "Rose Dark": {
    dark: true,
    paper: "#212123",
    desk: "#131315",
    ink: "#f8f8f8",
    mute: "#b6b6b6",
    soft: "#303032",
    line: "#828285",
    edge: "#3c3c3e",
    grey: "",
    on: "#171719",
    accent: "#ff385c",
    brand: "#ff879f",
  },
  "Pine Light": {
    dark: false,
    paper: "#f9faf6",
    desk: "#e6ece6",
    ink: "#132e26",
    mute: "#53665d",
    soft: "#eaf1eb",
    line: "#71857d",
    edge: "#d7e2da",
    grey: "#71857d",
    on: "#ffffff",
    accent: "#357361",
    brand: "#195440",
  },
  "Graphite Light": {
    dark: false,
    paper: "#ffffff",
    desk: "#f2f2f3",
    ink: "#222222",
    mute: "#676767",
    soft: "#f6f6f6",
    line: "#919191",
    edge: "#ebebeb",
    grey: "",
    on: "#ffffff",
    accent: "#444444",
    brand: "#222222",
  },
  "Graphite Dark": {
    dark: true,
    paper: "#212123",
    desk: "#131315",
    ink: "#f8f8f8",
    mute: "#b6b6b6",
    soft: "#303032",
    line: "#828285",
    edge: "#3c3c3e",
    grey: "",
    on: "#171719",
    accent: "#444444",
    brand: "#f0f0f0",
  },
  "Clay Dark": {
    dark: true,
    paper: "#212123",
    desk: "#131315",
    ink: "#f8f8f8",
    mute: "#b6b6b6",
    soft: "#303032",
    line: "#828285",
    edge: "#3c3c3e",
    grey: "",
    on: "#171719",
    accent: "#ad8255",
    brand: "#e2c197",
  },
  "Catppuccin Mocha": {
    dark: true,
    paper: "#1e1e2e",
    desk: "#11111b",
    ink: "#cdd6f4",
    mute: "#a6adc8",
    soft: "#313244",
    line: "#9399b2",
    edge: "#45475a",
    grey: "#9399b2",
    on: "#171719",
    accent: "#cba6f7",
    brand: "#cba6f7",
  },
};
export const roles = {
  display: [36, 44, 34, 40, 700],
  "heading-xl": [32, 40, 28, 34, 700],
  "heading-lg": [24, 30, 22, 28, 600],
  "heading-md": [20, 26, 20, 26, 600],
  "heading-sm": [16, 22, 16, 22, 600],
  "body-lg": [18, 28, 18, 28, 400],
  "body-md": [16, 24, 16, 24, 400],
  "body-sm": [14, 20, 14, 20, 400],
  "label-lg": [16, 22, 16, 22, 600],
  "label-md": [14, 20, 14, 20, 600],
  "label-sm": [12, 16, 12, 16, 600],
  caption: [13, 18, 13, 18, 400],
  "metric-lg": [40, 48, 36, 44, 700],
  "metric-md": [32, 40, 28, 34, 600],
  "metric-sm": [24, 30, 22, 28, 600],
  "code-md": [14, 22, 14, 22, 400],
  "code-sm": [12, 18, 12, 18, 400],
} as const;
export type Theme = keyof typeof themes;
export type Role = keyof typeof roles;
export const themeNames = Object.keys(themes) as Theme[];
export const roleNames = Object.keys(roles) as Role[];
export const spacing = [2, 4, 8, 12, 16, 24, 32, 48, 64];
export const radii = [12, 14, 17, 20, 24, 28, 32];
export function typography(role: Role, mobile = false) {
  const t = roles[role],
    fontSize = t[mobile ? 2 : 0];
  return {
    fontSize,
    lineHeight: t[mobile ? 3 : 1],
    fontWeight: t[4],
    letterSpacing: /^(heading|metric|display)/.test(role)
      ? fontSize * (fontSize > 24 ? -0.035 : fontSize > 17 ? -0.02 : 0)
      : 0,
  };
}
export type Variant = "primary" | "secondary" | "quiet" | "destructive";
export interface ActionProps {
  variant?: Variant;
  disabled?: boolean;
  loading?: boolean;
  onPress?: () => void;
}
export interface ChoiceProps<T extends string = string> {
  options: readonly T[];
  value: T;
  onChange: (value: T) => void;
}
export interface ValueProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
}
export type Tone = "success" | "warning" | "error" | "info";
export function palette(name: Theme) {
  const t = themes[name];
  return {
    ...t,
    ...(t.dark
      ? {
          success: "#8bd6a4",
          warning: "#ffcb72",
          error: "#ff9999",
          info: "#96caff",
        }
      : {
          success: "#256438",
          warning: "#865300",
          error: "#b42635",
          info: "#235ca4",
        }),
  };
}
export const currency = (amount: number, code = "USD", locale = "en-US") =>
  new Intl.NumberFormat(locale, { style: "currency", currency: code }).format(
    amount,
  );
export const formatDate = (date: Date, locale = "en-US") =>
  new Intl.DateTimeFormat(locale, { dateStyle: "medium" }).format(date);
export const cleanAmount = (v: string) =>
  v.replace(/[^\d.]/g, "").match(/^\d*(?:\.\d{0,2})?/)![0];
export const otp = (v: string, length = 6) =>
  v.replace(/\D/g, "").slice(0, length);
export type Point = { label: string; value: number | null };
export function series(data: Point[], width: number, height: number) {
  const values = data.map((p) => p.value ?? 0),
    min = Math.min(0, ...values),
    max = Math.max(0, ...values);
  let path = "";
  const points = data.map(({ value, label }, i) => {
    const x = (width * i) / Math.max(1, data.length - 1),
      y = (height * (max - (value ?? 0))) / (max - min || 1);
    if (value !== null) {
      const prev = data[i - 1]?.value;
      if (prev == null) path += "M" + x + " " + y;
      else {
        const mid = x - width / (data.length - 1) / 2;
        path +=
          "C" +
          [mid, (height * (max - prev)) / (max - min || 1), mid, y, x, y].join(
            " ",
          );
      }
    }
    return { x, y, value, label };
  });
  return { points, path };
}
