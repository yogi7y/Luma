import { useState, useId, type ReactNode, type ComponentProps } from "react";
import { ArrowDown, ArrowUp, ArrowUpDown, ChevronDown } from "lucide-react";
import { Button, Row, Select, Stack, Text } from "./index.js";
import { Pagination, SearchField } from "./Controls.js";
import type { ChoiceProps } from "@luma/core";

export function Table({ className = "", ...props }: ComponentProps<"table">) {
  return (
    <div className="lu-table-scroll">
      <table className={"lu-table " + className} {...props} />
    </div>
  );
}
export function List({
  className = "",
  density = "regular",
  ...props
}: ComponentProps<"ul"> & { density?: "regular" | "compact" }) {
  return (
    <ul data-density={density} className={"lu-list " + className} {...props} />
  );
}
type ListAction =
  | { href?: string; selection?: never }
  | {
      href?: never;
      selection: {
        checked: boolean;
        onChange: (checked: boolean) => void;
        disabled?: boolean;
      };
    };
export function ListItem({
  leading,
  trailing,
  supporting,
  href,
  selection,
  children,
  ...props
}: ComponentProps<"li"> & {
  leading?: ReactNode;
  trailing?: ReactNode;
  supporting?: ReactNode;
} & ListAction) {
  const content = (
    <>
      {leading}
      <div className="lu-list-body">
        {children}
        {supporting != null && <small>{supporting}</small>}
      </div>
      {trailing}
    </>
  );
  return (
    <li {...props}>
      {selection ? (
        <label className="lu-list-action">
          <input
            type="checkbox"
            disabled={selection.disabled}
            checked={selection.checked}
            onChange={(e) => selection.onChange(e.currentTarget.checked)}
          />
          {content}
        </label>
      ) : href !== undefined ? (
        <a className="lu-list-action" href={href}>
          {content}
        </a>
      ) : (
        content
      )}
    </li>
  );
}
export function Divider({ vertical = false }: { vertical?: boolean }) {
  return (
    <div
      role="separator"
      aria-orientation={vertical ? "vertical" : "horizontal"}
      className="lu-divider"
    />
  );
}
export function Avatar({
  name,
  src,
  size = "medium",
}: {
  name: string;
  src?: string;
  size?: "small" | "medium" | "large";
}) {
  const [failed, setFailed] = useState<string>();
  return (
    <span role="img" aria-label={name} className="lu-avatar" data-size={size}>
      {src && failed !== src ? (
        <img src={src} alt="" onError={() => setFailed(src)} />
      ) : (
        name
          .trim()
          .split(/\s+/)
          .slice(0, 2)
          .map((word) => Array.from(word)[0])
          .join("")
          .toUpperCase() || "?"
      )}
    </span>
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
  const id = useId(),
    [open, setOpen] = useState(defaultOpen);
  return (
    <div className="lu-accordion">
      <Button
        variant="quiet"
        aria-expanded={open}
        aria-controls={id}
        onPress={() => setOpen(!open)}
      >
        {title}
        <ChevronDown size={16} />
      </Button>
      <div hidden={!open} id={id}>
        {children}
      </div>
    </div>
  );
}
export function Filter<T extends string>(
  props: ChoiceProps<T> & { label: string },
) {
  return <Select {...props} />;
}
export type Column<T> = {
  id: string;
  header: string;
  cell: (row: T) => ReactNode;
  compare?: (a: T, b: T) => number;
};
export type DataTableProps<T> = {
  label: string;
  rows: readonly T[];
  columns: readonly Column<T>[];
  rowKey: (row: T) => string;
  pageSize?: number;
  searchText?: (row: T) => string;
  searchLabel?: string;
  filters?: readonly {
    label: string;
    options: readonly string[];
    matches: (row: T, value: string) => boolean;
  }[];
  selection?: {
    keys: readonly string[];
    onChange: (keys: string[]) => void;
    label: (row: T) => string;
  };
  empty?: ReactNode;
};
export function DataTable<T>({
  label,
  rows,
  columns,
  rowKey,
  pageSize = 10,
  searchText,
  searchLabel = "Search",
  filters = [],
  selection,
  empty = "No results",
}: DataTableProps<T>) {
  const [query, setQuery] = useState(""),
    [values, setValues] = useState<Record<string, string>>({}),
    [sort, setSort] = useState({ id: "", desc: false }),
    [requested, setPage] = useState(1);
  const needle = query.trim().toLocaleLowerCase();
  const results = rows.filter(
    (row) =>
      (!searchText || searchText(row).toLocaleLowerCase().includes(needle)) &&
      filters.every((f) => f.matches(row, values[f.label] ?? f.options[0])),
  );
  const compare = columns.find((c) => c.id === sort.id)?.compare;
  if (compare) results.sort((a, b) => compare(a, b) * (sort.desc ? -1 : 1));
  const limit = Math.max(1, Math.floor(pageSize)),
    pages = Math.max(1, Math.ceil(results.length / limit)),
    page = Math.min(requested, pages);
  const visible = results.slice((page - 1) * limit, page * limit);
  const selected = new Set(selection?.keys);
  const count = visible.filter((row) => selected.has(rowKey(row))).length;
  function toggle(items: readonly T[], checked: boolean) {
    const next = new Set(selected);
    for (const item of items)
      if (checked) next.add(rowKey(item));
      else next.delete(rowKey(item));
    selection?.onChange([...next]);
  }
  return (
    <Stack className="lu-data">
      <Row>
        {searchText && (
          <SearchField
            label={searchLabel}
            value={query}
            onChange={(value) => {
              setQuery(value);
              setPage(1);
            }}
          />
        )}
        {filters.map((f) => (
          <Filter
            key={f.label}
            label={f.label}
            options={f.options}
            value={values[f.label] ?? f.options[0]}
            onChange={(v) => {
              setValues({ ...values, [f.label]: v });
              setPage(1);
            }}
          />
        ))}
        <Text kind="caption" role="status">
          {results.length} {results.length === 1 ? "result" : "results"}
          {selected.size ? " · " + selected.size + " selected" : ""}
        </Text>
        {(query ||
          filters.some(
            (f) =>
              values[f.label] !== undefined && values[f.label] !== f.options[0],
          )) && (
          <Button
            size="small"
            variant="quiet"
            onPress={() => {
              setQuery("");
              setValues({});
              setPage(1);
            }}
          >
            Clear filters
          </Button>
        )}
        {!!selected.size && (
          <Button
            size="small"
            variant="quiet"
            onPress={() => selection?.onChange([])}
          >
            Clear selection
          </Button>
        )}
      </Row>
      <Table aria-label={label}>
        <thead>
          <tr>
            {selection && (
              <th scope="col">
                <input
                  type="checkbox"
                  aria-label="Select page"
                  disabled={!visible.length}
                  checked={!!count && count === visible.length}
                  ref={(node) => {
                    if (node)
                      node.indeterminate = count > 0 && count < visible.length;
                  }}
                  onChange={(e) => toggle(visible, e.target.checked)}
                />
              </th>
            )}
            {columns.map((c) => {
              const active = c.id === sort.id,
                Icon = active ? (sort.desc ? ArrowDown : ArrowUp) : ArrowUpDown;
              return (
                <th
                  scope="col"
                  key={c.id}
                  aria-sort={
                    active
                      ? sort.desc
                        ? "descending"
                        : "ascending"
                      : undefined
                  }
                >
                  {c.compare ? (
                    <Button
                      size="small"
                      variant="quiet"
                      onPress={() => {
                        setSort({ id: c.id, desc: active && !sort.desc });
                        setPage(1);
                      }}
                    >
                      {c.header}
                      <Icon aria-hidden size={14} />
                    </Button>
                  ) : (
                    c.header
                  )}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {visible.map((row) => (
            <tr key={rowKey(row)} data-selected={selected.has(rowKey(row))}>
              {selection && (
                <td>
                  <input
                    type="checkbox"
                    aria-label={"Select " + selection.label(row)}
                    checked={selected.has(rowKey(row))}
                    onChange={(e) => toggle([row], e.target.checked)}
                  />
                </td>
              )}
              {columns.map((c) => (
                <td key={c.id}>{c.cell(row)}</td>
              ))}
            </tr>
          ))}
          {!visible.length && (
            <tr>
              <td colSpan={columns.length + Number(!!selection)}>{empty}</td>
            </tr>
          )}
        </tbody>
      </Table>
      {pages > 1 && (
        <Pagination
          page={page}
          pages={pages}
          onChange={setPage}
          label={label + " pages"}
        />
      )}
    </Stack>
  );
}
const clamp = (value: number) => Math.max(20, Math.min(80, value));
export function ResizablePanels({
  label,
  first,
  second,
  initialSize = 50,
}: {
  label: string;
  first: ReactNode;
  second: ReactNode;
  initialSize?: number;
}) {
  const [size, setSize] = useState(() => clamp(initialSize)),
    id = useId();
  return (
    <div
      className="lu-panels"
      style={{ gridTemplateColumns: size + "fr 20px " + (100 - size) + "fr" }}
    >
      <div id={id}>{first}</div>
      <div
        role="separator"
        tabIndex={0}
        aria-controls={id}
        aria-orientation="vertical"
        aria-label={label}
        aria-valuenow={size}
        aria-valuemin={20}
        aria-valuemax={80}
        onKeyDown={(e) => {
          const next = (
            {
              ArrowLeft: size - 5,
              ArrowRight: size + 5,
              Home: 20,
              End: 80,
              Enter: 50,
            } as Record<string, number>
          )[e.key];
          if (typeof next === "number") {
            e.preventDefault();
            setSize(clamp(next));
          }
        }}
        onPointerDown={(e) => {
          if (e.button === 0) e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          const el = e.currentTarget;
          if (!el.hasPointerCapture(e.pointerId)) return;
          const bounds = el.parentElement!.getBoundingClientRect();
          setSize(
            clamp(
              Math.round(
                (100 * (e.clientX - bounds.left - 10)) /
                  Math.max(1, bounds.width - 20),
              ),
            ),
          );
        }}
        onDoubleClick={() => setSize(50)}
      />
      <div>{second}</div>
    </div>
  );
}
