import { useId, useLayoutEffect, useRef } from "react";
import type { ChoiceProps } from "@luma/core";
import { Button } from "./index.js";

export type TabsVariant = "segmented" | "underline" | "pill";
export type TabsProps<T extends string> = ChoiceProps<T> & {
  variant?: TabsVariant;
  label?: string;
  panelId?: string;
};

export function Tabs<T extends string>({
  options,
  value,
  onChange,
  variant = "segmented",
  label = "View",
  panelId,
}: TabsProps<T>) {
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const previous = useRef(value);
  useLayoutEffect(() => {
    const list = root.current!;
    const before = list.children[options.indexOf(previous.current)];
    previous.current = value;
    if (variant === "pill") return;
    const marker = list.querySelector<HTMLElement>(".lu-tab-indicator");
    if (
      !before ||
      !marker ||
      before === marker.parentElement ||
      !marker.animate ||
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const from = before.getBoundingClientRect(),
      to = marker.parentElement!.getBoundingClientRect();
    if (!to.width || from.top !== to.top) return;
    marker.animate(
      [
        {
          transform: "translateX(" + (from.left - to.left) + "px)",
          width: from.width + "px",
        },
        { transform: "translateX(0)", width: to.width + "px" },
      ],
      {
        duration: 270,
        easing:
          getComputedStyle(list).getPropertyValue("--spring-quick").trim() ||
          "ease-out",
      },
    );
  }, [value, options, variant]);
  return (
    <div
      className="lu-tabs"
      ref={root}
      data-variant={variant}
      role={panelId ? "tablist" : "group"}
      aria-label={label}
    >
      {options.map((option, index) => {
        const selected = option === value;
        return (
          <Button
            key={option}
            variant="quiet"
            id={panelId ? id + "-" + index : undefined}
            role={panelId ? "tab" : undefined}
            aria-controls={panelId}
            aria-selected={panelId ? selected : undefined}
            aria-pressed={panelId ? undefined : selected}
            tabIndex={
              selected || (!options.includes(value) && index === 0) ? 0 : -1
            }
            onClick={() => onChange(option)}
            onKeyDown={(event) => {
              const count = options.length;
              const rtl =
                getComputedStyle(event.currentTarget).direction === "rtl";
              let next: number;
              switch (event.key) {
                case "Home":
                  next = 0;
                  break;
                case "End":
                  next = count - 1;
                  break;
                case "ArrowRight":
                case "ArrowLeft":
                  next =
                    (index +
                      ((event.key === "ArrowRight") !== rtl ? 1 : -1) +
                      count) %
                    count;
                  break;
                default:
                  return;
              }
              event.preventDefault();
              (root.current!.children[next] as HTMLButtonElement).focus();
              onChange(options[next]);
            }}
          >
            {selected && variant !== "pill" && (
              <span className="lu-tab-indicator" aria-hidden />
            )}
            {option}
          </Button>
        );
      })}
    </div>
  );
}
