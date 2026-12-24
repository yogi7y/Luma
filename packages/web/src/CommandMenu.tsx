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
};

// Keep pins across menu openings without writing potentially private labels to storage.
const sessionPins = new Set<string>();

function score(label: string, query: string) {
  const text = label.toLowerCase();
  if (!query) return 0;
  if (text === query) return 10000;
  const start = text.indexOf(query);
  if (start >= 0) return (start === 0 ? 5000 : 3000) - start;
  let cursor = 0,
    points = 0;
  for (const letter of query) {
    const at = text.indexOf(letter, cursor);
    if (at === -1) return -Infinity;
    if (at === 0 || /\s/.test(text[at - 1])) points += 12;
    if (at === cursor) points += 6;
    points -= at - cursor;
    cursor = at + 1;
  }
  return points;
}
function rank(items: Item[], value: string) {
  const query = value.trim().toLowerCase();
  return items
    .map((item) => ({ item, score: score(item.label, query) }))
    .filter((entry) => Number.isFinite(entry.score))
    .sort((a, b) => b.score - a.score)
    .map((entry) => entry.item);
}

export function CommandMenu({ commands, icons, onClose }: Props) {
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
  const [pins, setPins] = useState(() => new Set(sessionPins));
  const copying = useRef<symbol | null>(null);
  const names = Object.keys(commands);
  const results = rank(
    names.map((label) => {
      const pinned = pins.has(label);
      return {
        label,
        icon:
          (icons && Object.hasOwn(icons, label) && icons[label]) ||
          (pinned ? Pin : Command),
        group: query.trim() ? "Results" : pinned ? "Pinned" : "Commands",
        meta: pinned ? "Pinned command" : "Command",
      };
    }),
    query,
  );
  if (!query.trim())
    results.sort(
      (a, b) => Number(pins.has(b.label)) - Number(pins.has(a.label)),
    );
  const current = results[Math.min(index, results.length - 1)];
  const pinned = current && pins.has(current.label);
  const options = actions
    ? rank(
        [
          { label: "Run command", icon: Play, group: "Actions" },
          { label: "Copy command", icon: Copy, group: "Actions" },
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
    el.showModal();
    input.current?.focus();
    return () => {
      el.close();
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
      onClose();
      commands[actions ? current.label : item.label]();
    } else if (item.label === "Copy command") {
      if (copying.current) return;
      const request = Symbol();
      copying.current = request;
      try {
        await navigator.clipboard.writeText(current.label);
        if (copying.current !== request) return;
        panel(false);
        notify("Copied command");
      } catch {
        if (copying.current !== request) return;
        setFailed(true);
        notify("Couldn’t copy. Check clipboard access and try again.");
      } finally {
        if (copying.current === request) copying.current = null;
      }
    } else {
      if (pinned) sessionPins.delete(current.label);
      else sessionPins.add(current.label);
      setPins(new Set(sessionPins));
      if (!query.trim()) {
        const sorted = names.sort(
          (a, b) => Number(sessionPins.has(b)) - Number(sessionPins.has(a)),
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
      className="lu-dialog lu-command"
      aria-label="Jump to"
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
