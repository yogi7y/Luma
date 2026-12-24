import { commandScore as score } from "@luma/core";
import {
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import {
  ArrowLeft,
  Command,
  Copy,
  CornerDownLeft,
  Ellipsis,
  Pin,
  PinOff,
  Play,
  Search,
  SearchX,
  X,
  type LucideIcon,
} from "lucide-react";

type Item = { label: string; icon: LucideIcon; group: string; meta?: string };
type Props = {
  commands: Record<string, () => void>;
  icons?: Partial<Record<string, LucideIcon>>;
  onClose: () => void;
  destinations?: Record<string, { link: string; meta: string }>;
  inline?: boolean;
};

// Keep pins across menu openings without writing potentially private labels to storage.
const sessionPins = new Set<string>();
const favorites = new Set<string>();
let recent: string[] = [];

function rank(items: Item[], value: string) {
  const query = value.trim().toLowerCase();
  return items
    .map((item) => ({ item, score: score(item.label, query) }))
    .filter((entry) => Number.isFinite(entry.score))
    .sort((a, b) => b.score - a.score)
    .map((entry) => entry.item);
}

export function CommandMenu({
  commands,
  icons,
  onClose,
  destinations,
  inline,
}: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const id = useId();
  const [query, search] = useState("");
  const [index, select] = useState(0);
  const [actions, setActions] = useState(false);
  const [filter, setFilter] = useState("");
  const [actionIndex, selectAction] = useState(0);
  const [message, notify] = useState("");
  const [failed, setFailed] = useState(false);
  const saved = destinations ? favorites : sessionPins;
  const [pins, setPins] = useState(() => new Set(saved));
  const copying = useRef<symbol | null>(null);
  const names = Object.keys(commands);
  const priority = (label: string) =>
    pins.has(label) ? 0 : destinations && recent.includes(label) ? 1 : 2;
  const results = rank(
    names.map((label) => {
      const pinned = pins.has(label);
      return {
        label,
        icon:
          (icons && Object.hasOwn(icons, label) && icons[label]) ||
          (pinned ? Pin : Command),
        group: query.trim()
          ? "Results"
          : destinations
            ? ["Favorites", "Recent", "Destinations"][priority(label)]
            : pinned
              ? "Pinned"
              : "Commands",
        meta:
          destinations?.[label]?.meta ??
          (pinned ? "Pinned command" : "Command"),
      };
    }),
    query,
  );
  if (!query.trim())
    results.sort((a, b) => priority(a.label) - priority(b.label));
  const current = results[Math.min(index, results.length - 1)];
  const pinned = current && pins.has(current.label);
  const options = actions
    ? rank(
        [
          { label: "Run command", icon: Play, group: "Actions" },
          {
            label: destinations ? "Copy link" : "Copy command",
            icon: Copy,
            group: "Actions",
          },
          {
            label: pinned ? "Unpin command" : "Pin command",
            icon: pinned ? PinOff : Pin,
            group: "Actions",
          },
        ],
        filter,
      )
    : results;
  const active = Math.min(actions ? actionIndex : index, options.length - 1);
  const choose = actions ? selectAction : select;
  const modifier = /Mac|iPhone|iPad/.test(globalThis.navigator?.platform ?? "")
    ? "⌘"
    : "Ctrl";

  useLayoutEffect(() => {
    const el = dialog.current!;
    const origin = document.activeElement;
    if (!inline) el.showModal();
    input.current?.focus();
    return () => {
      if (!inline) el.close();
      if (origin instanceof HTMLElement) origin.focus({ preventScroll: true });
    };
  }, []);
  useLayoutEffect(() => {
    input.current?.focus();
  }, [actions]);
  useLayoutEffect(() => {
    list.current
      ?.querySelector('[aria-selected="true"]')
      ?.scrollIntoView?.({ block: "nearest" });
  }, [active, actions, query, filter]);

  function panel(open: boolean) {
    copying.current = null;
    setActions(open);
    setFilter("");
    selectAction(0);
    notify("");
    setFailed(false);
  }
  function back() {
    if (actions) panel(false);
    else onClose();
  }
  async function activate(item: Item) {
    if (!current) return;
    if (!actions || item.label === "Run command") {
      const name = actions ? current.label : item.label;
      if (destinations)
        recent = [name, ...recent.filter((v) => v !== name)].slice(0, 4);
      if (!inline) onClose();
      commands[name]();
    } else if (item.label === "Copy command" || item.label === "Copy link") {
      if (copying.current) return;
      const request = Symbol();
      copying.current = request;
      try {
        await navigator.clipboard.writeText(
          destinations?.[current.label]?.link ?? current.label,
        );
        if (copying.current !== request) return;
        panel(false);
        notify(destinations ? "Copied link" : "Copied command");
      } catch {
        if (copying.current !== request) return;
        setFailed(true);
        notify("Couldn’t copy. Check clipboard access and try again.");
      } finally {
        if (copying.current === request) copying.current = null;
      }
    } else {
      if (pinned) saved.delete(current.label);
      else saved.add(current.label);
      setPins(new Set(saved));
      if (!query.trim()) {
        const sorted = names.sort(
          (a, b) =>
            (saved.has(a) ? 0 : destinations && recent.includes(a) ? 1 : 2) -
            (saved.has(b) ? 0 : destinations && recent.includes(b) ? 1 : 2),
        );
        select(sorted.indexOf(current.label));
      }
      panel(false);
    }
  }
  function keyDown(e: KeyboardEvent<HTMLDialogElement>) {
    e.stopPropagation();
    if (e.nativeEvent.isComposing) return;
    const key = e.key.toLowerCase();
    const down = key === "arrowdown" || (e.ctrlKey && key === "n");
    const up = key === "arrowup" || (e.ctrlKey && key === "p");
    if (key === "escape") {
      e.preventDefault();
      back();
    } else if ((e.metaKey || e.ctrlKey) && key === "k") {
      e.preventDefault();
      if (current || actions) panel(!actions);
    } else if (down || up) {
      e.preventDefault();
      if (options.length)
        choose((active + (down ? 1 : -1) + options.length) % options.length);
      input.current?.focus();
    } else if (key === "enter" && e.target === input.current) {
      e.preventDefault();
      if (options[active]) void activate(options[active]);
    }
  }
  const title = actions ? "Search actions" : "Search";
  return (
    <dialog
      ref={dialog}
      open={inline || undefined}
      data-inline={inline || undefined}
      className="lu-dialog lu-command"
      aria-label={inline ? "Command Palette" : "Jump to"}
      onKeyDown={keyDown}
      onCancel={(e) => {
        e.preventDefault();
        e.stopPropagation();
        back();
      }}
      onClick={(e) => {
        if (e.target === dialog.current) back();
      }}
    >
      <div className="lu-command-body">
        <div className="lu-command-search">
          {actions ? (
            <button type="button" aria-label="Back to commands" onClick={back}>
              <ArrowLeft />
            </button>
          ) : (
            <Search aria-hidden />
          )}
          <div
            role="combobox"
            aria-label={actions ? "Actions" : "Commands"}
            aria-expanded="true"
            aria-controls={id}
          >
            <input
              ref={input}
              aria-label={title}
              placeholder={actions ? "Search actions…" : "Search commands…"}
              autoComplete="off"
              spellCheck={false}
              aria-autocomplete="list"
              aria-controls={id}
              aria-activedescendant={active < 0 ? undefined : id + "-" + active}
              value={actions ? filter : query}
              onChange={(e) => {
                (actions ? setFilter : search)(e.target.value);
                choose(0);
                notify("");
                setFailed(false);
              }}
            />
          </div>
          <button type="button" aria-label="Close" onClick={onClose}>
            <X />
          </button>
        </div>
        {actions && <div className="lu-command-context">{current?.label}</div>}
        <div
          ref={list}
          id={id}
          role="listbox"
          aria-label={actions ? "Available actions" : "Available commands"}
        >
          {options.map(({ label, icon: Icon, meta, group }, i) => (
            <div key={label} role="presentation">
              {options[i - 1]?.group !== group && (
                <div className="lu-command-group">{group}</div>
              )}
              <div
                role="option"
                id={id + "-" + i}
                aria-label={label}
                aria-selected={active === i}
                onMouseMove={() => choose(i)}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => void activate(options[i])}
              >
                <Icon aria-hidden />
                <span>{label}</span>
                {meta && <small aria-hidden>{meta}</small>}
              </div>
            </div>
          ))}
          {!options.length && (
            <div className="lu-command-empty" role="status">
              <SearchX aria-hidden />
              No matches
              {inline && (
                <button
                  type="button"
                  onClick={() => {
                    (actions ? setFilter : search)("");
                    choose(0);
                    input.current?.focus();
                  }}
                >
                  Clear search
                </button>
              )}
            </div>
          )}
        </div>
        {message && (
          <div role={failed ? "alert" : "status"} className="lu-command-note">
            {message}
          </div>
        )}
        <div className="lu-command-footer">
          <button type="button" onClick={back}>
            {actions ? "Back" : "Close"}
            <kbd>Esc</kbd>
          </button>
          {options[active] && (
            <button
              type="button"
              className="lu-command-run"
              onClick={() => void activate(options[active])}
            >
              {actions ? options[active].label : "Run command"}
              <kbd>
                <CornerDownLeft aria-label="Enter" />
              </kbd>
            </button>
          )}
          {!actions && current && (
            <button
              type="button"
              aria-label="Actions"
              onClick={() => panel(true)}
            >
              <Ellipsis aria-hidden />
              Actions<kbd>{modifier} K</kbd>
            </button>
          )}
        </div>
      </div>
    </dialog>
  );
}
