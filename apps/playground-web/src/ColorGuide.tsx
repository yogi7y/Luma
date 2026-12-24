import React, { useLayoutEffect, useRef, useState } from "react";
import { Maximize2, Minimize2 } from "lucide-react";
import { colorGuide, type Theme } from "@luma/core";
import "./ColorGuide.css";

const preview = [
  "paper",
  "ink",
  "mute",
  "line",
  "accent",
  "brand",
  "soft",
  "edge",
];

function Modal({
  children,
  onClose,
  label,
}: {
  children: React.ReactNode;
  onClose: () => void;
  label: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const dialog = ref.current!;
    const previous = document.activeElement;
    dialog.showModal?.();
    if (!dialog.open) dialog.open = true;
    const target = dialog.querySelector<HTMLElement>("[data-initial-focus]")!;
    target.focus({ preventScroll: true });
    if (target instanceof HTMLTextAreaElement) target.select();
    return () => {
      dialog.close?.();
      if (previous instanceof HTMLElement)
        previous.focus({ preventScroll: true });
    };
  }, []);
  useLayoutEffect(() => {
    const dialog = ref.current!;
    // The dock's React event ancestry still leads to the playground header.
    function escape(event: KeyboardEvent) {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      event.preventDefault();
      event.stopPropagation();
      onClose();
    }
    dialog.addEventListener("keydown", escape);
    return () => dialog.removeEventListener("keydown", escape);
  }, [onClose]);
  return (
    <dialog
      ref={ref}
      className="cg-dialog"
      aria-label={label}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
    >
      {children}
    </dialog>
  );
}

function ThemeDock() {
  const slot = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    // Modal dialogs make controls outside the top layer inert.
    const dock = document.querySelector<HTMLElement>(
      '#appearanceDock, [data-theme-switcher], select[aria-label="Theme"]',
    );
    if (!dock) return;
    const marker = document.createComment("theme");
    dock.before(marker);
    slot.current!.append(dock);
    return () => marker.replaceWith(dock);
  }, []);
  return <div ref={slot} className="cg-theme" />;
}

export function ColorGuide({ theme }: { theme: Theme }) {
  const { ramps, groups } = colorGuide(theme);
  const roles = groups.flatMap((group) => group.items);
  const [expanded, setExpanded] = useState(false);
  const [height, setHeight] = useState<number | null>(null);
  const full = height !== null;
  const [manual, setManual] = useState("");
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  const request = useRef(0);
  const section = useRef<HTMLElement>(null);
  const expand = useRef<HTMLButtonElement>(null);
  const restore = useRef(false);
  useLayoutEffect(() => {
    setCopied(false);
    if (!full && restore.current) {
      expand.current?.focus({ preventScroll: true });
      restore.current = false;
    }
    return () => {
      window.clearTimeout(timer.current);
      request.current++;
    };
  }, [full, theme]);
  async function copy(value: string) {
    const id = ++request.current;
    window.clearTimeout(timer.current);
    setCopied(false);
    try {
      await navigator.clipboard.writeText(value);
      if (id !== request.current) return;
      setCopied(true);
      timer.current = window.setTimeout(() => setCopied(false), 1800);
    } catch {
      if (id === request.current) setManual(value);
    }
  }
  function close() {
    restore.current = true;
    setCopied(false);
    setHeight(null);
  }
  const guide = (
    <section
      ref={section}
      id="color"
      className="cg"
      aria-labelledby="colorTitle"
    >
      <div className="cg-cap">
        <span className="cg-num">02</span>
        <h2 id="colorTitle">Colors</h2>
        <span className="cg-tail">Select any swatch to copy its value</span>
        {full ? (
          <>
            <button
              type="button"
              data-initial-focus
              className="cg-icon"
              aria-label="Collapse colors"
              title="Collapse colors (Esc)"
              onClick={close}
            >
              <Minimize2 />
            </button>
            <ThemeDock />
          </>
        ) : (
          <button
            type="button"
            className="cg-toggle"
            aria-expanded={expanded}
            onClick={() => setExpanded(!expanded)}
          >
            {expanded ? "Show fewer colors" : "Show all colors"}
          </button>
        )}
      </div>
      <div className="cg-frame">
        {!full && (
          <button
            type="button"
            ref={expand}
            className="cg-icon"
            aria-label="Expand colors"
            title="Expand colors"
            aria-haspopup="dialog"
            onClick={() => {
              setCopied(false);
              setHeight(section.current!.getBoundingClientRect().height);
            }}
          >
            <Maximize2 />
          </button>
        )}
        {!expanded && !full ? (
          <div className="cg-preview">
            {preview.map((key) => {
              const { color, label } = roles.find((role) => role.key === key)!;
              return (
                <button key={key} type="button" onClick={() => copy(color)}>
                  <i style={{ background: color }} />
                  {label} <small>{color.toUpperCase()}</small>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="cg-ramps">
            <h3>Color palette</h3>
            <dl className="palette">
              {ramps.map(({ name, swatches }, index) => {
                const feedback = name === "Feedback";
                const uses =
                  index === 1
                    ? groups.find((group) => group.name === "Brand & actions")!
                        .items
                    : roles;
                return (
                  <div key={name}>
                    <dt>{name === "Neutral" ? "Neutrals" : name}</dt>
                    <dd className={["neutrals", "accents", "feedback"][index]}>
                      {swatches.map(({ label, color, reference }) => {
                        const matches = uses
                          .filter((role) => role.color === color)
                          .map((role) => role.label)
                          .join(" and ");
                        const title =
                          "Copy " +
                          reference +
                          " (" +
                          color +
                          ")" +
                          (matches ? " — " + matches : "");
                        return (
                          <button
                            key={label}
                            type="button"
                            title={feedback ? matches : title}
                            aria-label={feedback ? label : title}
                            onClick={() => copy(color)}
                          >
                            <i style={{ background: color }} />
                            {feedback ? label.replace(" ", "\n") : label}
                          </button>
                        );
                      })}
                    </dd>
                  </div>
                );
              })}
            </dl>
            <h3>Semantic colors</h3>
            {groups.map(({ name, items }) => (
              <React.Fragment key={name}>
                <h4>{name}</h4>
                <dl className="roles">
                  {items.map(
                    ({ key, color, label, description, reference }) => (
                      <div key={key} data-token={key}>
                        <dt>
                          <button
                            type="button"
                            title={color}
                            onClick={() => copy(color)}
                          >
                            <i style={{ background: color }} />
                            {label}
                          </button>
                        </dt>
                        <dd>{description}</dd>
                        <dd className="reference">{reference}</dd>
                      </div>
                    ),
                  )}
                </dl>
              </React.Fragment>
            ))}
          </div>
        )}
      </div>
      {copied && <div role="status">Copied to clipboard</div>}
      {manual && (
        <Modal label="Copy selection" onClose={() => setManual("")}>
          <h3>Copy selection</h3>
          <textarea
            aria-label="Copy selection"
            data-initial-focus
            readOnly
            value={manual}
          />
          <button type="button" onClick={() => setManual("")}>
            Close
          </button>
        </Modal>
      )}
    </section>
  );
  return full ? (
    <>
      <div style={{ height }} />
      <Modal label="Colors" onClose={close}>
        {guide}
      </Modal>
    </>
  ) : (
    guide
  );
}
