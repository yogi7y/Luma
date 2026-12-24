import {
  Fragment,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type TextareaHTMLAttributes,
  type InputHTMLAttributes,
} from "react";
import {
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Ellipsis,
  Minus,
  Search,
  X,
} from "lucide-react";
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
        className="lu-checkbox"
        ref={input}
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={(e) => {
          onChange(e.currentTarget.checked);
          e.currentTarget.indeterminate = indeterminate;
        }}
      />
      <span className="lu-mark" aria-hidden>
        {indeterminate ? (
          <Minus size={14} strokeWidth={3} />
        ) : (
          <Check size={14} strokeWidth={3} />
        )}
      </span>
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
export function SegmentedControl<T extends string>(props: Group<T>) {
  return <Tabs {...props} variant="segmented" />;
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
  onNavigate,
}: {
  items: readonly { label: string; href: string }[];
  current: string;
  label?: string;
  onNavigate?: (href: string) => void;
}) {
  return (
    <nav className="lu-crumbs" aria-label={label}>
      {items.map((item) => (
        <span key={item.href}>
          <a
            href={item.href}
            onClick={(event) => {
              if (
                !onNavigate ||
                event.defaultPrevented ||
                event.button !== 0 ||
                event.metaKey ||
                event.ctrlKey ||
                event.shiftKey ||
                event.altKey
              )
                return;
              event.preventDefault();
              onNavigate(item.href);
            }}
          >
            {item.label}
          </a>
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
  const [draft, setDraft] = useState<string | null>(null);
  const total = Number.isFinite(pages) ? Math.max(0, Math.floor(pages)) : 0;
  if (!total) return null;
  const current = Number.isFinite(page)
    ? Math.min(total, Math.max(1, Math.floor(page)))
    : 1;
  const start = Math.max(2, Math.min(current - 1, total - 3));
  const visible =
    total <= 7
      ? Array.from({ length: total }, (_, i) => i + 1)
      : [1, start, start + 1, start + 2, total];
  return (
    <nav aria-label={label} className="lu-pagination">
      <div className="lu-page-row">
        {total > 7 ? (
          <label className="lu-page-jump">
            Page
            <input
              required
              className="lu-field"
              type="number"
              inputMode="numeric"
              aria-label="Go to page"
              min={1}
              max={total}
              value={draft ?? current}
              onChange={(event) => setDraft(event.target.value)}
              onFocus={(event) => event.currentTarget.select()}
              onBlur={() => setDraft(null)}
              onKeyDown={(event) => {
                if (event.key === "Escape" && draft !== null) {
                  event.preventDefault();
                  setDraft(null);
                }
                if (event.key !== "Enter") return;
                event.preventDefault();
                const next = event.currentTarget.valueAsNumber;
                if (!Number.isInteger(next) || next < 1 || next > total) {
                  event.currentTarget.reportValidity();
                  return;
                }
                setDraft(null);
                if (next !== current) onChange(next);
              }}
            />
            of {total}
          </label>
        ) : (
          <small aria-live="polite" aria-atomic="true">
            Page {current} of {total}
          </small>
        )}
        <div className="lu-page-actions">
          <Button
            variant="secondary"
            size="small"
            aria-label="Previous"
            disabled={current === 1}
            onPress={() => onChange(current - 1)}
          >
            <ChevronLeft size={16} aria-hidden />
            <span>Previous</span>
          </Button>
          <div className="lu-page-numbers" data-compact={total <= 3}>
            {visible.map((n, i) => (
              <Fragment key={n}>
                {n - visible[i - 1] > 1 && <Ellipsis size={16} aria-hidden />}
                <Button
                  variant="quiet"
                  size="small"
                  aria-label={"Page " + n}
                  aria-current={n === current ? "page" : undefined}
                  onPress={() => {
                    if (n !== current) onChange(n);
                  }}
                >
                  {n}
                </Button>
              </Fragment>
            ))}
          </div>
          <Button
            variant="secondary"
            size="small"
            aria-label="Next"
            disabled={current === total}
            onPress={() => onChange(current + 1)}
          >
            <span>Next</span>
            <ChevronRight size={16} aria-hidden />
          </Button>
        </div>
      </div>
    </nav>
  );
}
export type DatePickerRange = [] | [Date] | [Date, Date];
export type DatePickerProps = { label?: string } & (
  | {
      mode?: "single";
      value: Date | null;
      onChange: (date: Date) => void;
      onClear?: () => void;
    }
  | {
      mode: "multiple";
      value: readonly Date[];
      onChange: (dates: Date[]) => void;
    }
  | {
      mode: "range";
      value: Readonly<DatePickerRange>;
      onChange: (range: DatePickerRange) => void;
    }
);

function localDay(date: Date) {
  const day = new Date(date);
  day.setHours(0, 0, 0, 0);
  return day;
}
const fullDate = new Intl.DateTimeFormat("en-US", { dateStyle: "full" });
const formatDay = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
});
function RangeSummary({
  start,
  end,
  preview,
}: {
  start?: Date;
  end?: Date;
  preview?: Date;
}) {
  function endpoint(label: string, day?: Date) {
    const tentative = day === preview && !!day;
    return (
      <div className="lu-range-endpoint" data-tentative={tentative}>
        <dt>{label}</dt>
        <dd>{day ? formatDay.format(day) : "Choose date"}</dd>
      </div>
    );
  }
  return (
    <dl className="lu-range-summary" role="group" aria-label="Date range">
      {endpoint("Start date", start)}
      {endpoint("End date", end)}
    </dl>
  );
}
function rangeStatus(start?: Date, end?: Date, preview?: Date) {
  if (!start) return "Choose a start date";
  if (!end) return "Choose an end date";
  // Calendar days stay consecutive across daylight saving changes.
  const utc = (date: Date) =>
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
  const count = 1 + (utc(end) - utc(start)) / 86400000;
  const span = count === 1 ? "1 day" : count + " days";
  return preview ? "Preview · " + span : span + " selected";
}
function selectionSummary(mode: DatePickerProps["mode"], dates: Date[]) {
  if (!dates.length) return "No dates selected";
  if (mode === "multiple")
    return (
      dates.length +
      " selected · " +
      dates.map((date) => formatDay.format(date)).join(", ")
    );
  return dates[0].toDateString();
}
function rangePosition(day: Date, start?: Date, end?: Date) {
  if (!start) return;
  if (day.getTime() === start.getTime()) return "start";
  if (!end) return;
  if (day.getTime() === end.getTime()) return "end";
  if (day > start && day < end) return "inside";
}
function shiftMonth(date: Date, delta: number) {
  const next = new Date(date);
  next.setMonth(date.getMonth() + delta, 1);
  const last = new Date(next);
  last.setMonth(next.getMonth() + 1, 0);
  next.setDate(Math.min(date.getDate(), last.getDate()));
  return next;
}
export function DatePicker(props: DatePickerProps) {
  const { label = "Choose date", mode } = props;
  const dates = (
    props.mode === "multiple" || props.mode === "range"
      ? props.value
      : props.value
        ? [props.value]
        : []
  )
    .map(localDay)
    .sort((a, b) => a.getTime() - b.getTime());
  const selected = new Set(dates.map((date) => date.getTime()));
  const [start, end] = dates;
  const pending = mode === "range" && !!start && !end;
  const [hovered, setHovered] = useState<Date>();
  const [focused, setFocused] = useState<Date>();
  const candidate = hovered ?? focused;
  function resetPreview() {
    setHovered(undefined);
    setFocused(undefined);
  }
  const preview =
    pending && candidate?.getTime() !== start.getTime() ? candidate : undefined;
  const [from, to] =
    preview && preview < start ? [preview, start] : [start, preview ?? end];

  const [cursor, move] = useState(() => start ?? localDay(new Date()));
  const single =
    mode !== "multiple" && mode !== "range" ? start?.getTime() : undefined;
  const [previous, remember] = useState({ mode, single });
  if (previous.mode !== mode || previous.single !== single) {
    remember({ mode, single });
    resetPreview();
    if (start) move(start);
  }
  const clear =
    props.mode === "multiple" || props.mode === "range"
      ? () => props.onChange([])
      : props.onClear;
  const active = useRef<HTMLDivElement>(null),
    focusDay = useRef(false);
  function focusCursor() {
    active.current
      ?.querySelector<HTMLButtonElement>('button[tabindex="0"]')
      ?.focus();
  }
  useLayoutEffect(() => {
    if (focusDay.current) {
      focusCursor();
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
    const next = direction
      ? shiftMonth(cursor, direction * (e.shiftKey ? 12 : 1))
      : dateAt(day + offsets[e.key]);
    if (pending) {
      setHovered(undefined);
      setFocused(next);
    }
    move(next);
  }
  function choose(date: Date) {
    resetPreview();
    move(date);
    if (props.mode === "multiple") {
      const next = selected.has(date.getTime())
        ? dates.filter((item) => item.getTime() !== date.getTime())
        : [...dates, date].sort((a, b) => a.getTime() - b.getTime());
      props.onChange(next);
    } else if (props.mode === "range") {
      if (!start || end) props.onChange([date]);
      else props.onChange(date < start ? [date, start] : [start, date]);
    } else props.onChange(date);
  }
  const today = new Date();
  return (
    <Stack role="group" aria-label={label} className="lu-calendar">
      {mode === "range" && (
        <RangeSummary start={from} end={to} preview={preview} />
      )}
      <Row style={{ justifyContent: "space-between" }}>
        <Button
          variant="quiet"
          size="small"
          aria-label="Previous month"
          onPress={() => {
            resetPreview();
            move(shiftMonth(cursor, -1));
          }}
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
          onPress={() => {
            resetPreview();
            move(shiftMonth(cursor, 1));
          }}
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
          const range =
            mode === "range" ? rangePosition(d, start, end) : undefined;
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
              aria-label={fullDate.format(d)}
              aria-current={
                d.toDateString() === today.toDateString() ? "date" : undefined
              }
              aria-pressed={range !== undefined || selected.has(d.getTime())}
              aria-description={
                range === "start"
                  ? "Range start"
                  : range === "end"
                    ? "Range end"
                    : range === "inside"
                      ? "Within range"
                      : undefined
              }
              data-range={range}
              data-preview={
                preview && !range ? rangePosition(d, from, to) : undefined
              }
              onMouseEnter={pending ? () => setHovered(d) : undefined}
              onMouseLeave={pending ? () => setHovered(undefined) : undefined}
              onFocus={
                pending
                  ? () => {
                      setHovered(undefined);
                      setFocused(d);
                    }
                  : undefined
              }
              onBlur={pending ? () => setFocused(undefined) : undefined}
              onKeyDown={navigate}
              onPress={() => choose(d)}
            >
              {i + 1}
            </Button>
          );
        })}
      </div>
      <Row style={{ justifyContent: "space-between" }}>
        <small role="status" aria-atomic="true" className="lu-date-summary">
          {mode === "range"
            ? rangeStatus(from, to, preview)
            : selectionSummary(mode, dates)}
        </small>
        <Row gap={4}>
          {clear && (
            <Button
              variant="quiet"
              size="small"
              disabled={!dates.length}
              onPress={() => {
                focusCursor();
                resetPreview();
                clear();
              }}
            >
              {mode === "range" ? "Clear range" : "Clear"}
            </Button>
          )}
          <Button
            size="small"
            variant="secondary"
            onPress={() => choose(localDay(new Date()))}
          >
            Today
          </Button>
        </Row>
      </Row>
    </Stack>
  );
}

export type DropdownProps<T extends string> = {
  label: string;
  options: readonly T[];
  value: T | null;
  onChange: (value: T | null) => void;
  disabledOptions?: readonly T[];
  disabled?: boolean;
  searchable?: boolean;
  clearable?: boolean;
  placeholder?: string;
};

export function Dropdown<T extends string>({
  label,
  options,
  value,
  onChange,
  disabledOptions = [],
  disabled = false,
  searchable = true,
  clearable = true,
  placeholder = "Choose an option",
}: DropdownProps<T>) {
  const id = useId(),
    input = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState<string | null>(null);
  const [highlight, setHighlight] = useState<T | null>(null);
  const open = query !== null && !disabled;
  const term = query?.trim().toLowerCase() ?? "";
  const matches = term
    ? options.filter((option) => option.toLowerCase().includes(term))
    : options;
  const available = matches.filter(
    (option) => !disabledOptions.includes(option),
  );
  const active =
    highlight !== null && available.includes(highlight)
      ? highlight
      : available[0];
  const activeId =
    open && active !== undefined
      ? id + "-" + matches.indexOf(active)
      : undefined;
  useLayoutEffect(() => {
    if (activeId)
      document.getElementById(activeId)?.scrollIntoView?.({ block: "nearest" });
  }, [activeId, active]);
  function expand() {
    setQuery("");
    setHighlight(value);
    input.current?.focus();
  }
  function commit(option: T | null) {
    setQuery(null);
    input.current?.focus();
    onChange(option);
  }
  function keyboard(e: KeyboardEvent<HTMLInputElement>) {
    if (e.nativeEvent.isComposing) return;
    if (e.key === "Tab") {
      setQuery(null);
      return;
    }
    if (
      !open &&
      searchable &&
      e.key.length === 1 &&
      !e.ctrlKey &&
      !e.metaKey &&
      !e.altKey
    )
      e.currentTarget.select();
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const down = e.key === "ArrowDown";
      if (!open) {
        expand();
        if (value === null)
          setHighlight((down ? available[0] : available.at(-1)) ?? null);
      } else if (available.length) {
        const index = available.indexOf(active);
        setHighlight(
          available[
            (index + (down ? 1 : -1) + available.length) % available.length
          ],
        );
      }
    } else if (e.key === "Enter" || (!searchable && e.key === " ")) {
      e.preventDefault();
      if (!open) expand();
      else if (active !== undefined) commit(active);
    } else if (open && e.key === "Escape") {
      e.preventDefault();
      setQuery(null);
    } else if (open && (e.key === "Home" || e.key === "End") && !query) {
      e.preventDefault();
      setHighlight(
        (e.key === "Home" ? available[0] : available.at(-1)) ?? null,
      );
    }
  }
  return (
    <div
      className="lu-label lu-dropdown"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setQuery(null);
      }}
    >
      <label htmlFor={id}>{label}</label>
      <div className="lu-combo">
        <input
          id={id}
          ref={input}
          className="lu-field"
          role="combobox"
          autoComplete="off"
          readOnly={!searchable}
          disabled={disabled}
          aria-expanded={open}
          aria-controls={open ? id + "-list" : undefined}
          aria-autocomplete={searchable ? "list" : "none"}
          aria-activedescendant={activeId}
          value={open && searchable ? query : (value ?? "")}
          placeholder={open && searchable ? "Search…" : placeholder}
          onFocus={(e) => e.currentTarget.select()}
          onClick={() => {
            if (!open) expand();
            else if (!searchable) setQuery(null);
          }}
          onChange={(e) => {
            setQuery(e.target.value);
            setHighlight(null);
          }}
          onKeyDown={keyboard}
        />
        {clearable && value !== null && !disabled && (
          <button
            type="button"
            aria-label={"Clear " + label}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => commit(null)}
          >
            <X size={16} aria-hidden />
          </button>
        )}
        <ChevronDown size={18} aria-hidden />
      </div>
      {open && (
        <div className="lu-options" onMouseDown={(e) => e.preventDefault()}>
          <div role="listbox" aria-label={label} id={id + "-list"}>
            {matches.map((option, i) => {
              const blocked = disabledOptions.includes(option);
              return (
                <div
                  key={option}
                  id={id + "-" + i}
                  role="option"
                  aria-disabled={blocked}
                  aria-selected={option === value}
                  data-active={option === active}
                  onClick={() => {
                    if (!blocked) commit(option);
                  }}
                >
                  {option}
                  {option === value && <Check size={16} aria-hidden />}
                </div>
              );
            })}
          </div>
          {!matches.length && <div role="status">No matches</div>}
        </div>
      )}
    </div>
  );
}
