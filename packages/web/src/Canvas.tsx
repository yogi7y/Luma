import {
  useLayoutEffect,
  useRef,
  useId,
  useState,
  type ReactNode,
} from "react";
const activePanels = new WeakMap<Element, () => void>();
export function dismissCanvasGroup(group: Element) {
  activePanels.get(group)?.();
}
type Mode = "normal" | "full" | "collapsed" | "closed";
export type CanvasProps = {
  title: string;
  open?: boolean;
  requestKey?: number;
  flush?: boolean;
  dismissOnOutsidePress?: boolean;
  startExpanded?: boolean;
  children?: ReactNode;
  onClose: () => void;
  onWidthChange?: (pixels: number) => void;
  onCollapsedChange?: (collapsed: boolean) => void;
};
export function Canvas({
  title,
  open = true,
  requestKey,
  flush = false,
  dismissOnOutsidePress = true,
  startExpanded = false,
  children,
  onClose,
  onWidthChange,
  onCollapsedChange,
}: CanvasProps) {
  const id = useId(),
    root = useRef<HTMLElement>(null),
    grip = useRef<HTMLDivElement>(null);
  const [mode, render] = useState<Mode>("closed");
  const actions = useRef<{
    show: (open: boolean, flush: boolean, full: boolean) => void;
  } | null>(null);
  const callbacks = useRef({
    onClose,
    onWidthChange,
    onCollapsedChange,
    dismissOnOutsidePress,
  });
  callbacks.current = {
    onClose,
    onWidthChange,
    onCollapsedChange,
    dismissOnOutsidePress,
  };
  useLayoutEffect(() => {
    const el = root.current!,
      handle = grip.current!,
      reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    const controller = new AbortController(),
      options = { signal: controller.signal };
    let state: Mode = "closed",
      inset = 10,
      ratio = 0.5,
      size = -62,
      speed = 0,
      frame = 0,
      origin: HTMLElement | null = null;
    let drag: { id: number; x: number; start: number; moved: boolean } | null =
      null;
    const viewport = () => document.documentElement.clientWidth || innerWidth;
    const max = () => Math.max(1, viewport() - 2 * inset);
    const min = () => Math.min(280, Math.round(max() * 0.9));
    const clamp = (n: number) => Math.max(min(), Math.min(max(), n));
    const peek = () => 20.5 - inset;
    const target = () =>
      state === "closed"
        ? -62
        : state === "full"
          ? max()
          : state === "collapsed"
            ? peek()
            : clamp(Math.round(viewport() * ratio));
    function paint(n: number) {
      size = n;
      const width = clamp(n);
      el.style.width = width + "px";
      el.style.translate = n < width ? width - n + "px 0" : "none";
      handle.style.setProperty(
        "--divider-x",
        viewport() - inset - Math.min(n, width) + 0.5 + "px",
      );
      const px = n <= peek() ? 0 : Math.min(max(), Math.round(n));
      handle.setAttribute("aria-valuenow", String(px));
      handle.setAttribute("aria-valuemax", String(max()));
      handle.setAttribute("aria-valuetext", px ? px + " pixels" : "Collapsed");
      el.toggleAttribute("data-small", n < min() / 2);
    }
    function finish() {
      cancelAnimationFrame(frame);
      speed = frame = 0;
      paint(target());
      el.hidden = state === "closed";
      el.toggleAttribute("data-peek", state === "collapsed");
    }
    function set(next: Mode, instant = false) {
      state = next;
      render(next);
      callbacks.current.onWidthChange?.(Math.max(0, target()));
      callbacks.current.onCollapsedChange?.(next === "collapsed");
      el.hidden = false;
      el.inert = next === "closed";
      el.removeAttribute("data-peek");
      cancelAnimationFrame(frame);
      if (
        instant ||
        !reduce ||
        reduce.matches ||
        Math.abs(size - target()) < 0.25
      ) {
        finish();
        return;
      }
      let last = performance.now();
      function step(now: number) {
        const dt = Math.max(0, now - last) / 1000;
        last = now;
        const end = target(),
          omega = 28,
          decay = Math.exp(-omega * dt),
          x = size - end,
          b = speed + omega * x;
        speed = (speed - omega * b * dt) * decay;
        paint(end + (x + b * dt) * decay);
        if (Math.abs(size - end) < 0.25 && Math.abs(speed) < 10) finish();
        else frame = requestAnimationFrame(step);
      }
      frame = requestAnimationFrame(step);
    }
    function detach() {
      if (!drag) return;
      const id = drag.id;
      drag = null;
      el.removeAttribute("data-sizing");
      if (handle.hasPointerCapture?.(id)) handle.releasePointerCapture(id);
    }
    const group = el.closest("[data-canvas-group]");
    function releaseGroup() {
      if (group && activePanels.get(group) === dismissForReplacement)
        activePanels.delete(group);
    }
    function dismissForReplacement() {
      releaseGroup();
      // The next panel owns focus. Returning to the previous trigger would steal it.
      origin = null;
      detach();
      const wasOpen = state !== "closed";
      set("closed", true);
      if (wasOpen) callbacks.current.onClose();
    }
    function show(active: boolean, flush: boolean, full: boolean) {
      detach();
      if (active) {
        if (group) {
          const previous = activePanels.get(group);
          if (previous !== dismissForReplacement) previous?.();
          activePanels.set(group, dismissForReplacement);
        }
        el.querySelector(".lu-content")?.scrollTo?.(0, 0);
        el.dataset.layout = flush ? "flush" : "floating";
        inset = flush ? 0 : 10;
        if (!el.contains(document.activeElement))
          origin = document.activeElement as HTMLElement;
        set(full ? "full" : "normal");
        handle.focus({ preventScroll: true });
      } else if (state !== "closed") {
        releaseGroup();
        set("closed");
        origin?.focus({ preventScroll: true });
        origin = null;
      } else finish();
    }
    actions.current = { show };
    handle.addEventListener(
      "pointerdown",
      (e) => {
        if (e.button !== 0 || drag || state === "closed") return;
        e.preventDefault();
        handle.focus({ preventScroll: true });
        cancelAnimationFrame(frame);
        speed = frame = 0;
        drag = { id: e.pointerId, x: e.clientX, start: size, moved: false };
        el.removeAttribute("data-peek");
        el.setAttribute("data-sizing", "");
        handle.setPointerCapture?.(e.pointerId);
      },
      options,
    );
    function resize(e: PointerEvent) {
      if (!drag || e.pointerId !== drag.id) return;
      const delta = drag.x - e.clientX;
      if (!drag.moved && Math.abs(delta) < 3) return;
      drag.moved = true;
      paint(Math.max(peek(), Math.min(max(), drag.start + delta)));
    }
    function cancel() {
      if (drag) {
        detach();
        set(state);
      }
    }
    window.addEventListener("pointermove", resize, options);
    window.addEventListener(
      "pointerup",
      (e) => {
        if (!drag || e.pointerId !== drag.id) return;
        resize(e);
        const moved = drag.moved;
        detach();
        if (!moved) set(state === "collapsed" ? "normal" : "collapsed");
        else if (size < min() / 2) set("collapsed");
        else if (size >= max() - 3) set("full");
        else {
          ratio = clamp(size) / viewport();
          set("normal");
        }
      },
      options,
    );
    handle.addEventListener("lostpointercapture", cancel, options);
    window.addEventListener("pointercancel", cancel, options);
    window.addEventListener("blur", cancel, options);
    handle.addEventListener(
      "keydown",
      (e) => {
        if (
          e.altKey ||
          e.ctrlKey ||
          e.metaKey ||
          e.isComposing ||
          !["Home", "End", "Enter", " ", "ArrowLeft", "ArrowRight"].includes(
            e.key,
          )
        )
          return;
        e.preventDefault();
        detach();
        if (e.key === "Home") set("collapsed");
        else if (e.key === "End") {
          if (!e.repeat) set(state === "full" ? "normal" : "full");
        } else if (e.key === "Enter" || e.key === " ") {
          if (!e.repeat) set(state === "collapsed" ? "normal" : "collapsed");
        } else {
          const n =
            target() +
            (e.key === "ArrowLeft" ? 1 : -1) * (e.shiftKey ? 80 : 24);
          if (n >= max()) set("full");
          else if (state === "collapsed" && e.key === "ArrowLeft")
            set("normal");
          else if (n < min() && target() <= min()) set("collapsed");
          else {
            ratio = clamp(n) / viewport();
            set("normal");
          }
        }
      },
      options,
    );
    document.addEventListener(
      "pointerdown",
      (event) => {
        if (
          state === "closed" ||
          drag ||
          !callbacks.current.dismissOnOutsidePress ||
          event.button !== 0 ||
          event.composedPath().includes(el) ||
          document.querySelector("dialog[open]:not([data-inline])")
        )
          return;
        origin = null;
        callbacks.current.onClose();
      },
      { ...options, capture: true },
    );
    document.addEventListener(
      "keydown",
      (e) => {
        if (
          state !== "closed" &&
          e.key === "Escape" &&
          !e.defaultPrevented &&
          !e.isComposing &&
          !document.querySelector("dialog[open]:not([data-inline])")
        ) {
          e.preventDefault();
          callbacks.current.onClose();
        }
      },
      options,
    );
    document.addEventListener(
      "focusin",
      (e) => {
        const item = e.target;
        if (
          state === "closed" ||
          state === "collapsed" ||
          !(item instanceof HTMLElement) ||
          el.contains(item) ||
          item.closest("dialog,[data-canvas-access]")
        )
          return;
        const box = item.getBoundingClientRect();
        if (box.width && box.x >= viewport() - inset - target())
          handle.focus({ preventScroll: true });
      },
      options,
    );
    window.addEventListener(
      "resize",
      () => {
        if (state !== "closed") {
          detach();
          set(state, true);
        }
      },
      options,
    );
    reduce?.addEventListener(
      "change",
      () => {
        if (reduce.matches) finish();
      },
      options,
    );
    return () => {
      releaseGroup();
      controller.abort();
      cancelAnimationFrame(frame);
      if (el.contains(document.activeElement))
        origin?.focus({ preventScroll: true });
    };
  }, []);
  useLayoutEffect(() => {
    actions.current!.show(open, flush, startExpanded);
  }, [open, flush, startExpanded, title, requestKey]);
  const collapsed = mode === "collapsed";
  return (
    <aside
      ref={root}
      id={id}
      role="region"
      aria-label={title}
      className="lu-canvas"
      data-state={mode}
    >
      <div
        ref={grip}
        tabIndex={0}
        className="lu-grip"
        role="separator"
        aria-label={collapsed ? "Reopen canvas" : "Resize canvas"}
        title={
          collapsed
            ? "Reopen canvas"
            : "Drag to resize · End to expand or restore · Esc to close"
        }
        aria-keyshortcuts="ArrowLeft ArrowRight Home End Enter Escape"
        aria-orientation="vertical"
        aria-controls={id}
        aria-valuemin={0}
      />
      <div className="lu-content" hidden={collapsed}>
        {children}
      </div>
    </aside>
  );
}
