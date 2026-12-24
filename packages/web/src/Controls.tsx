import {
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type TextareaHTMLAttributes,
  type InputHTMLAttributes,
} from "react";
import { ChevronLeft, ChevronRight, Search } from "lucide-react";
import type { ChoiceProps, ValueProps } from "@luma/core";
import { Button, Row, Stack, Status, Tabs } from "./index.js";

type Toggle = {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
};
export function Checkbox({
  label,
  checked,
  onChange,
  disabled,
  indeterminate = false,
}: Toggle & { indeterminate?: boolean }) {
  const input = useRef<HTMLInputElement>(null);
  useLayoutEffect(() => {
    input.current!.indeterminate = indeterminate;
  }, [indeterminate]);
  return (
    <label className="lu-choice">
      <input
        ref={input}
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={(e) => {
          onChange(e.currentTarget.checked);
          e.currentTarget.indeterminate = indeterminate;
        }}
      />
      {label}
    </label>
  );
}
export function Chip({ label, checked, onChange, disabled }: Toggle) {
  return (
    <Button
      className="lu-chip"
      size="small"
      variant="secondary"
      disabled={disabled}
      aria-pressed={checked}
      onPress={() => onChange(!checked)}
    >
      {label}
    </Button>
  );
}
type Group<T extends string> = ChoiceProps<T> & { label: string };
export function RadioGroup<T extends string>({
  options,
  label,
  value,
  onChange,
  disabled,
}: Group<T> & { disabled?: boolean }) {
  const name = useId();
  return (
    <Row role="radiogroup" aria-label={label}>
      {options.map((option) => (
        <label key={option} className="lu-choice">
          <input
            type="radio"
            name={name}
            value={option}
            checked={value === option}
            disabled={disabled}
            onChange={() => onChange(option)}
          />
          {option}
        </label>
      ))}
    </Row>
  );
}
export function SegmentedControl<T extends string>({
  label,
  ...props
}: Group<T>) {
  return (
    <div role="group" aria-label={label} className="lu-segments">
      <Tabs {...props} />
    </div>
  );
}
export function Slider({
  label,
  value,
  onChange,
  min = 0,
  max = 100,
  step = 1,
  disabled,
  format = String,
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  disabled?: boolean;
  format?: (value: number) => string;
}) {
  const id = useId();
  return (
    <Stack gap={4}>
      <Row style={{ justifyContent: "space-between" }}>
        <label htmlFor={id}>{label}</label>
        <output htmlFor={id}>{format(value)}</output>
      </Row>
      <input
        id={id}
        className="lu-slider"
        type="range"
        aria-valuetext={format(value)}
        {...{ value, min, max, step, disabled }}
        onChange={(e) => onChange(e.currentTarget.valueAsNumber)}
      />
    </Stack>
  );
}
export function TextArea({
  label,
  value,
  error,
  onChange,
  rows = 3,
  ...props
}: ValueProps &
  Omit<
    TextareaHTMLAttributes<HTMLTextAreaElement>,
    "onChange" | "defaultValue"
  >) {
  const id = useId();
  return (
    <div className="lu-label">
      <label htmlFor={props.id ?? id}>{label}</label>
      <textarea
        {...props}
        id={props.id ?? id}
        rows={rows}
        className="lu-field"
        value={value}
        aria-invalid={!!error}
        aria-describedby={error ? id + "-error" : props["aria-describedby"]}
        onChange={(e) => onChange(e.target.value)}
      />
      {error && (
        <div id={id + "-error"}>
          <Status tone="error">{error}</Status>
        </div>
      )}
    </div>
  );
}
export function SearchField({
  label,
  value,
  onChange,
  placeholder = label,
  ...props
}: Omit<ValueProps, "error"> &
  Omit<
    InputHTMLAttributes<HTMLInputElement>,
    "onChange" | "defaultValue" | "type"
  >) {
  return (
    <label className="lu-search">
      <Search size={18} aria-hidden />
      <input
        {...props}
        type="search"
        className="lu-field"
        aria-label={label}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </label>
  );
}
export function Breadcrumbs({
  items,
  current,
  label = "Breadcrumb",
}: {
  items: readonly { label: string; href: string }[];
  current: string;
  label?: string;
}) {
  return (
    <nav className="lu-crumbs" aria-label={label}>
      {items.map((item) => (
        <span key={item.href}>
          <a href={item.href}>{item.label}</a>
          <ChevronRight size={16} aria-hidden />
        </span>
      ))}
      <span aria-current="page">{current}</span>
    </nav>
  );
}
export function Pagination({
  page,
  pages,
  onChange,
  label = "Pagination",
}: {
  page: number;
  pages: number;
  onChange: (page: number) => void;
  label?: string;
}) {
  return (
    <nav aria-label={label}>
      <Row style={{ justifyContent: "space-between" }}>
        <small aria-live="polite">
          Page {page} of {pages}
        </small>
        <Row gap={8}>
          <Button
            variant="secondary"
            size="small"
            disabled={page <= 1}
            onPress={() => onChange(page - 1)}
          >
            Previous
          </Button>
          <Button
            variant="secondary"
            size="small"
            disabled={page >= pages}
            onPress={() => onChange(page + 1)}
          >
            Next
          </Button>
        </Row>
      </Row>
    </nav>
  );
}
type DateProps = {
  value: Date;
  onChange: (value: Date) => void;
  label?: string;
};
function shiftMonth(date: Date, delta: number) {
  const next = new Date(date);
  next.setMonth(date.getMonth() + delta, 1);
  const last = new Date(next);
  last.setMonth(next.getMonth() + 1, 0);
  next.setDate(Math.min(date.getDate(), last.getDate()));
  return next;
}
export function DatePicker({
  value,
  onChange,
  label = "Choose date",
}: DateProps) {
  const selected = value.toDateString();
  const [cursor, move] = useState(value);
  const [previous, remember] = useState(selected);
  if (previous !== selected) {
    remember(selected);
    move(value);
  }
  const active = useRef<HTMLDivElement>(null),
    focusDay = useRef(false);
  useLayoutEffect(() => {
    if (focusDay.current) {
      active.current
        ?.querySelector<HTMLButtonElement>('button[tabindex="0"]')
        ?.focus();
      focusDay.current = false;
    }
  }, [cursor]);
  const day = cursor.getDate();
  const dateAt = (d: number) => {
    const result = new Date(cursor);
    result.setHours(0, 0, 0, 0);
    result.setDate(d);
    return result;
  };
  const weekday = (cursor.getDay() + 6) % 7;
  const lastDay = new Date(cursor);
  lastDay.setMonth(cursor.getMonth() + 1, 0);
  const count = lastDay.getDate();
  function navigate(e: KeyboardEvent<HTMLButtonElement>) {
    const offsets: Record<string, number> = {
      ArrowLeft: -1,
      ArrowRight: 1,
      ArrowUp: -7,
      ArrowDown: 7,
      Home: -weekday,
      End: 6 - weekday,
    };
    const direction = e.key === "PageUp" ? -1 : e.key === "PageDown" ? 1 : 0;
    if (!direction && !Object.hasOwn(offsets, e.key)) return;
    e.preventDefault();
    focusDay.current = true;
    move(
      direction
        ? shiftMonth(cursor, direction * (e.shiftKey ? 12 : 1))
        : dateAt(day + offsets[e.key]),
    );
  }
  function choose(date: Date) {
    move(date);
    onChange(date);
  }
  const today = new Date();
  return (
    <Stack role="group" aria-label={label} className="lu-calendar">
      <Row style={{ justifyContent: "space-between" }}>
        <Button
          variant="quiet"
          size="small"
          aria-label="Previous month"
          onPress={() => move(shiftMonth(cursor, -1))}
        >
          <ChevronLeft size={18} />
        </Button>
        <strong aria-live="polite">
          {cursor.toLocaleDateString("en-US", {
            month: "long",
            year: "numeric",
          })}
        </strong>
        <Button
          variant="quiet"
          size="small"
          aria-label="Next month"
          onPress={() => move(shiftMonth(cursor, 1))}
        >
          <ChevronRight size={18} />
        </Button>
      </Row>
      <div className="lu-days" ref={active}>
        {Array.from("MTWTFSS", (letter, i) => (
          <small key={i} aria-hidden>
            {letter}
          </small>
        ))}
        {Array.from({ length: count }, (_, i) => {
          const d = dateAt(i + 1),
            current = day === i + 1;
          return (
            <Button
              variant="quiet"
              size="small"
              key={i}
              style={
                i === 0
                  ? { gridColumnStart: 1 + ((d.getDay() + 6) % 7) }
                  : undefined
              }
              tabIndex={current ? 0 : -1}
              aria-label={d.toLocaleDateString("en-US", { dateStyle: "full" })}
              aria-current={
                d.toDateString() === today.toDateString() ? "date" : undefined
              }
              aria-pressed={d.toDateString() === selected}
              onKeyDown={navigate}
              onPress={() => choose(d)}
            >
              {i + 1}
            </Button>
          );
        })}
      </div>
      <Row style={{ justifyContent: "space-between" }}>
        <small aria-live="polite">{selected}</small>
        <Button
          size="small"
          variant="secondary"
          onPress={() => {
            const now = new Date();
            now.setHours(0, 0, 0, 0);
            choose(now);
          }}
        >
          Today
        </Button>
      </Row>
    </Stack>
  );
}
