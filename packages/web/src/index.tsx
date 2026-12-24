import { installSprings } from "./motion.js";
import {
  createContext,
  useContext,
  useEffect,
  useLayoutEffect,
  useState,
  useRef,
  type CSSProperties,
  type ReactNode,
  type HTMLAttributes,
  type ButtonHTMLAttributes,
  type InputHTMLAttributes,
} from "react";
import {
  CheckCircle,
  AlertCircle,
  TriangleAlert,
  Info,
  X,
  LoaderCircle,
} from "lucide-react";
import {
  palette,
  roleNames,
  typography,
  cleanAmount,
  otp,
  series,
  type Theme,
  type Role,
  type Tone,
  type ActionProps,
  type ValueProps,
  type ChoiceProps,
  type Point,
} from "@luma/core";
const context = createContext<Theme>("Sage Light");
export const useTheme = () => useContext(context);
type Content = { children: ReactNode };
function typeVars(mobile: boolean) {
  return Object.fromEntries(
    roleNames.flatMap((r) => {
      const t = typography(r, mobile);
      return [
        [
          "--" + r,
          t.fontWeight +
            " " +
            t.fontSize +
            "px/" +
            t.lineHeight +
            'px "Figtree Variable",sans-serif',
        ],
        ["--track-" + r, t.letterSpacing + "px"],
      ];
    }),
  );
}
export function LumaProvider({
  theme = "Sage Light",
  children,
  mobile,
}: { theme?: Theme; mobile?: boolean } & Content) {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => installSprings(host.current!), []);
  const previousTheme = useRef(theme);
  useLayoutEffect(() => {
    if (previousTheme.current === theme) return;
    previousTheme.current = theme;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const el = host.current!;
    el.setAttribute("data-theme-transition", "");
    const finish = () => el.removeAttribute("data-theme-transition");
    const timer = window.setTimeout(finish, 200);
    return () => {
      window.clearTimeout(timer);
      finish();
    };
  }, [theme]);
  const colors = palette(theme);
  const vars = Object.fromEntries(
    Object.entries(colors).map(([k, v]) => ["--" + k, v]),
  );
  return (
    <context.Provider value={theme}>
      <div
        ref={host}
        className="luma"
        data-dark={colors.dark}
        style={
          {
            ...vars,
            colorScheme: colors.dark ? "dark" : "light",
            ...(mobile ? typeVars(true) : {}),
          } as CSSProperties
        }
      >
        <style>{".luma{" + cssVars(false) + "}"}</style>
        {children}
      </div>
    </context.Provider>
  );
}
const cssVars = (m: boolean) =>
  Object.entries(typeVars(m))
    .map(([k, v]) => k + ":" + v)
    .join(";");
export function Text({
  kind = "body-md",
  style,
  ...p
}: HTMLAttributes<HTMLSpanElement> & { kind?: Role }) {
  return (
    <span
      {...p}
      style={{
        font: "var(--" + kind + ")",
        letterSpacing: "var(--track-" + kind + ")",
        fontVariantNumeric: /metric|code/.test(kind)
          ? "tabular-nums"
          : undefined,
        ...style,
      }}
    />
  );
}
type Box = HTMLAttributes<HTMLDivElement> & { gap?: number };
export const Stack = ({ gap = 16, style, ...p }: Box) => (
  <div
    {...p}
    style={{ display: "flex", flexDirection: "column", gap, ...style }}
  />
);
export const Row = ({ gap = 12, style, ...p }: Box) => (
  <div
    {...p}
    style={{
      display: "flex",
      alignItems: "center",
      flexWrap: "wrap",
      gap,
      ...style,
    }}
  />
);
export const Card = (p: Box) => (
  <Stack {...p} className={"lu-card " + (p.className || "")} />
);
export function Button({
  size = "medium",
  variant = "primary",
  loading,
  onPress,
  children,
  disabled,
  className,
  ...p
}: ActionProps & {
  size?: "small" | "medium" | "large";
} & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      onClick={onPress}
      {...p}
      disabled={disabled || loading}
      data-size={size}
      aria-busy={loading ?? p["aria-busy"]}
      className={"lu-btn " + variant + " " + (className || "")}
    >
      {loading && <LoaderCircle aria-label="Loading" className="lu-spin" />}
      {children}
    </button>
  );
}
export { Tabs, type TabsProps, type TabsVariant } from "./Tabs.js";
export function Select<T extends string>({
  label,
  options,
  value,
  onChange,
}: ChoiceProps<T> & { label: string }) {
  return (
    <select
      className="lu-field"
      aria-label={label}
      value={value}
      onChange={(e) => onChange(e.target.value as T)}
    >
      {options.map((o) => (
        <option key={o}>{o}</option>
      ))}
    </select>
  );
}
export function Field({
  label,
  error,
  ...p
}: InputHTMLAttributes<HTMLInputElement> & { label: string; error?: string }) {
  return (
    <label className="lu-label">
      {label}
      <input className="lu-field" aria-invalid={!!error} {...p} />
      {error && <Status tone="error">{error}</Status>}
    </label>
  );
}
export const CurrencyField = ({ onChange, ...p }: ValueProps) => (
  <Field
    {...p}
    inputMode="decimal"
    onChange={(e) => onChange(cleanAmount(e.target.value))}
  />
);
export const OTPField = ({ onChange, ...p }: ValueProps) => (
  <Field
    {...p}
    autoComplete="one-time-code"
    inputMode="numeric"
    pattern="[0-9]{6}"
    style={{ letterSpacing: 8 }}
    onChange={(e) => onChange(otp(e.target.value))}
  />
);
export function DateRange({
  value: [start, end],
  onChange,
}: {
  value: [string, string];
  onChange: (range: [string, string]) => void;
}) {
  return (
    <Row>
      <Field
        type="date"
        label="Start date"
        value={start}
        max={end}
        onChange={(e) => onChange([e.target.value, end])}
      />
      <Field
        type="date"
        label="End date"
        min={start}
        value={end}
        onChange={(e) => onChange([start, e.target.value])}
      />
    </Row>
  );
}
export const Switch = ({
  label,
  checked,
  disabled,
  onChange,
}: {
  label: string;
  checked: boolean;
  disabled?: boolean;
  onChange: (v: boolean) => void;
}) => (
  <label className="lu-switch">
    <input
      type="checkbox"
      role="switch"
      disabled={disabled}
      checked={checked}
      onChange={(e) => onChange(e.target.checked)}
    />
    {label}
  </label>
);
export function Status({ tone, children }: Content & { tone: Tone }) {
  const Icon = {
    success: CheckCircle,
    error: AlertCircle,
    warning: TriangleAlert,
    info: Info,
  }[tone];
  return (
    <span
      className="lu-status"
      role={tone === "error" ? "alert" : "status"}
      style={{
        color: "var(--" + tone + ")",
        background: "var(--feedback-" + tone + "-tint)",
      }}
    >
      <Icon size={16} />
      {children}
    </span>
  );
}
type Overlay = Content & { title: string; onClose: () => void };
export function Dialog({
  title,
  onClose,
  children,
  className = "",
  style,
}: Overlay & { className?: string; style?: CSSProperties }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = ref.current!;
    const origin = document.activeElement as HTMLElement | null;
    el.showModal();
    el.querySelector<HTMLInputElement>("input")?.focus();
    return () => {
      el.close();
      origin?.focus({ preventScroll: true });
    };
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label={title}
      className={"lu-dialog " + className}
      style={style}
      onCancel={onClose}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
    >
      <Stack style={{ padding: 24 }}>
        <Row style={{ justifyContent: "space-between" }}>
          <Text kind="heading-lg">{title}</Text>
          <Button aria-label="Close" variant="quiet" onPress={onClose}>
            <X size={18} />
          </Button>
        </Row>
        {children}
      </Stack>
    </dialog>
  );
}
export { Canvas, dismissCanvasGroup, type CanvasProps } from "./Canvas.js";
export { CommandMenu } from "./CommandMenu.js";
type ChartProps = { data: Point[]; unit: string };
export function Chart({ data, unit }: ChartProps) {
  if (!data.length) return <Text kind="label-md">No data</Text>;
  return (
    <ChartPlot
      key={JSON.stringify([unit, ...data.map((p) => p.label)])}
      data={data}
      unit={unit}
    />
  );
}
function ChartPlot({ data, unit }: ChartProps) {
  const { path, points } = series(data, 480, 125);
  const [pinned, pin] = useState(() =>
    Math.max(
      0,
      data.findIndex((p) => p.value !== null),
    ),
  );
  const [hover, preview] = useState<number | null>(null);
  const active = hover ?? pinned;
  const { label, value } = data[active];
  function select(i: number) {
    preview(null);
    pin(i);
  }
  function nearest(plot: SVGSVGElement, clientX: number) {
    const { left, width } = plot.getBoundingClientRect();
    if (!width || data.length === 1) return 0;
    const x = ((clientX - left) / width) * 500 - 10;
    return Math.max(
      0,
      Math.min(data.length - 1, Math.round((x / 480) * (data.length - 1))),
    );
  }
  return (
    <Stack>
      <Text kind="label-md" aria-live="polite">
        {label} · {value === null ? "No data" : value + " " + unit}
      </Text>
      <svg
        viewBox="-10 -10 500 145"
        preserveAspectRatio="none"
        style={{
          color: "var(--chart-primary)",
          width: "100%",
          aspectRatio: "500/145",
          cursor: "crosshair",
          touchAction: "pan-y",
        }}
        aria-hidden="true"
        onPointerMove={(e) => preview(nearest(e.currentTarget, e.clientX))}
        onPointerLeave={() => preview(null)}
        onPointerCancel={() => preview(null)}
        onClick={(e) => select(nearest(e.currentTarget, e.clientX))}
      >
        <path
          d={path}
          strokeLinecap="round"
          strokeLinejoin="round"
          stroke="currentColor"
          fill="none"
          strokeWidth={3}
        />
        {points.map(
          ({ x, y, value }, i) =>
            value !== null && (
              <circle
                key={i}
                cx={data.length === 1 ? 240 : x}
                cy={y}
                r={active === i ? 7 : 4}
                fill="currentColor"
              />
            ),
        )}
      </svg>
      <Row gap={2} style={{ justifyContent: "space-between" }}>
        {points.map(({ label, value }, i) => (
          <Button
            key={i}
            style={{ padding: 6 }}
            aria-label={
              label + " " + (value === null ? "No data" : value + " " + unit)
            }
            aria-pressed={pinned === i}
            variant={active === i ? "secondary" : "quiet"}
            onFocus={() => select(i)}
            onPress={() => select(i)}
            onKeyDown={(e) => {
              const next = (
                {
                  ArrowRight: (i + 1) % points.length,
                  ArrowLeft: (i + points.length - 1) % points.length,
                  Home: 0,
                  End: points.length - 1,
                } as Record<string, number>
              )[e.key];
              if (next !== undefined) {
                e.preventDefault();
                (
                  e.currentTarget.parentElement!.children[
                    next
                  ] as HTMLButtonElement
                ).focus();
              }
            }}
          >
            {label}
          </Button>
        ))}
      </Row>
    </Stack>
  );
}
export * from "./Controls.js";
export * from "./Feedback.js";
export * from "./Collections.js";
export * from "./Charts.js";
