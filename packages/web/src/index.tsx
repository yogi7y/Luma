import {
  createContext,
  useContext,
  useEffect,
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
  const colors = palette(theme);
  const vars = Object.fromEntries(
    Object.entries(colors).map(([k, v]) => ["--" + k, v]),
  );
  return (
    <context.Provider value={theme}>
      <div
        className="luma"
        style={
          {
            ...vars,
            colorScheme: colors.dark ? "dark" : "light",
            ...(mobile ? typeVars(true) : {}),
          } as CSSProperties
        }
      >
        <style>
          {".luma{" +
            cssVars(false) +
            "}@media(max-width:700px){.luma{" +
            cssVars(true) +
            "}}"}
        </style>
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
  variant = "primary",
  loading,
  onPress,
  children,
  disabled,
  className,
  ...p
}: ActionProps & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      onClick={onPress}
      {...p}
      disabled={disabled || loading}
      aria-busy={loading}
      className={"lu-btn " + variant + " " + (className || "")}
    >
      {loading && <LoaderCircle aria-label="Loading" className="lu-spin" />}
      {children}
    </button>
  );
}
export function Tabs<T extends string>({
  options,
  onChange,
  value,
}: ChoiceProps<T>) {
  return (
    <Row gap={4} className="lu-tabs">
      {options.map((o) => (
        <Button
          key={o}
          variant="quiet"
          aria-pressed={o === value}
          onKeyDown={(e) => {
            if (["ArrowRight", "ArrowLeft"].includes(e.key)) {
              const i =
                (options.indexOf(o) +
                  (e.key === "ArrowRight" ? 1 : -1) +
                  options.length) %
                options.length;
              onChange(options[i]);
              (
                e.currentTarget.parentElement!.children[i] as HTMLElement
              ).focus();
            }
          }}
          onPress={() => onChange(o)}
        >
          {o}
        </Button>
      ))}
    </Row>
  );
}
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
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) => (
  <label className="lu-switch">
    <input
      type="checkbox"
      role="switch"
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
    el.showModal();
    return () => el.close();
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
export function Canvas({ flush, ...props }: Overlay & { flush?: boolean }) {
  const [width, set] = useState(440);
  const resize = (w: number) =>
    set(Math.max(280, Math.min(innerWidth - (flush ? 0 : 32), w)));
  return (
    <Dialog
      {...props}
      className={"lu-canvas " + (flush ? "flush" : "")}
      style={{ width }}
    >
      {props.children}
      <div
        role="separator"
        aria-label="Panel width"
        aria-valuenow={width}
        aria-valuemin={280}
        aria-valuemax={innerWidth}
        aria-orientation="vertical"
        tabIndex={0}
        className="lu-grip"
        onPointerDown={(e) => e.currentTarget.setPointerCapture(e.pointerId)}
        onPointerMove={(e) => {
          if (e.currentTarget.hasPointerCapture(e.pointerId))
            resize(innerWidth - e.clientX - (flush ? 0 : 16));
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") resize(width + 24);
          if (e.key === "ArrowRight") resize(width - 24);
        }}
      />
    </Dialog>
  );
}
export function CommandMenu({
  commands,
  onClose,
}: {
  commands: Record<string, () => void>;
  onClose: () => void;
}) {
  const [q, search] = useState(""),
    [i, set] = useState(0);
  const results = Object.keys(commands).filter((k) =>
    k.toLowerCase().includes(q.toLowerCase()),
  );
  const run = (k: string) => {
    onClose();
    commands[k]();
  };
  return (
    <Dialog title="Jump to" onClose={onClose}>
      <Field
        autoFocus
        label="Search"
        value={q}
        onChange={(e) => {
          search(e.target.value);
          set(0);
        }}
        onKeyDown={(e) => {
          if (!results.length) return;
          if (e.key === "Enter") run(results[i]);
          if (["ArrowDown", "ArrowUp"].includes(e.key)) {
            e.preventDefault();
            set(
              (i + results.length + (e.key === "ArrowDown" ? 1 : -1)) %
                results.length,
            );
          }
        }}
      />
      {!results.length && "No matches"}
      {results.map((k, n) => (
        <Button
          key={k}
          variant={i === n ? "primary" : "quiet"}
          onPress={() => run(k)}
        >
          {k}
        </Button>
      ))}
    </Dialog>
  );
}
export function Chart({ data, unit }: { data: Point[]; unit: string }) {
  const { path, points } = series(data, 480, 125);
  const [active, set] = useState(0);
  return (
    <Stack>
      <Text kind="label-md">
        {data[active]?.label} · {data[active]?.value ?? "No data"} {unit}
      </Text>
      <svg viewBox="-10 -10 500 145" style={{ color: "var(--chart-primary)" }}>
        <path d={path} stroke="currentColor" fill="none" strokeWidth={3} />
        {points.map(
          ({ x, y, value }, i) =>
            value != null && (
              <circle
                key={i}
                cx={x}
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
            aria-label={label + " " + (value ?? "No data") + " " + unit}
            variant={active === i ? "secondary" : "quiet"}
            onFocus={() => set(i)}
            onPress={() => set(i)}
          >
            {label}
          </Button>
        ))}
      </Row>
    </Stack>
  );
}
