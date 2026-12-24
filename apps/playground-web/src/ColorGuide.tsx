import { ViewCode } from "./ViewCode";
import { FoundationTitle } from "./FoundationGuide";
import React, { useLayoutEffect, useRef, useState } from "react";
import { colorGuide, type Theme } from "@luma/core";
import "./ColorGuide.css";

function CopySelection({
  value,
  onClose,
}: {
  value: string;
  onClose: () => void;
}) {
  const field = useRef<HTMLTextAreaElement>(null);
  const ref = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const dialog = ref.current!;
    const previous = document.activeElement;
    dialog.showModal?.();
    if (!dialog.open) dialog.open = true;
    field.current!.focus({ preventScroll: true });
    field.current!.select();
    return () => {
      dialog.close?.();
      if (previous instanceof HTMLElement)
        previous.focus({ preventScroll: true });
    };
  }, []);
  return (
    <dialog
      ref={ref}
      className="cg-dialog"
      aria-labelledby="copyTitle"
      onCancel={onClose}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          event.preventDefault();
          event.stopPropagation();
          onClose();
        }
      }}
    >
      <h3 id="copyTitle">Copy selection</h3>
      <textarea
        ref={field}
        aria-labelledby="copyTitle"
        readOnly
        value={value}
      />
      <button type="button" onClick={onClose}>
        Close
      </button>
    </dialog>
  );
}

export function ColorGuide({ theme }: { theme: Theme }) {
  const { ramps, groups } = colorGuide(theme);
  const roles = groups.flatMap((group) => group.items);
  const [manual, setManual] = useState("");
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  const request = useRef(0);
  useLayoutEffect(() => {
    setCopied(false);
    return () => {
      window.clearTimeout(timer.current);
      request.current++;
    };
  }, [theme]);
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
  return (
    <section id="color" className="cg" aria-labelledby="colorTitle">
      <ViewCode name={"Colors"} />
      <div className="cap">
        <FoundationTitle topic="Colors" id="colorTitle" />
        <span className="cg-tail">Select any swatch to copy its value</span>
      </div>
      <div className="frame cg-frame">
        <div className="cg-ramps">
          <FoundationTitle topic="Color palette" level="h3" />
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
          <FoundationTitle topic="Semantic colors" level="h3" />
          {groups.map(({ name, items }) => (
            <React.Fragment key={name}>
              <h4>{name}</h4>
              <dl className="roles">
                {items.map(({ key, color, label, description, reference }) => (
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
                ))}
              </dl>
            </React.Fragment>
          ))}
        </div>
      </div>
      {copied && <div role="status">Copied to clipboard</div>}
      {manual && <CopySelection value={manual} onClose={() => setManual("")} />}
    </section>
  );
}
