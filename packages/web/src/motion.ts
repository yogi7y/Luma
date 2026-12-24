type Spring = {
  x: number;
  v: number;
  goal: number;
  omega: number;
  damping: number;
  time: number;
  restore: string;
};
export function advance(s: Spring, time: number) {
  const t = Math.max(0, time - s.time) / 1000;
  const a = s.omega * s.damping,
    b = Math.sqrt(s.omega * s.omega - a * a);
  const k = Math.exp(-a * t),
    cos = Math.cos(b * t),
    sin = Math.sin(b * t) / b,
    x = s.x - s.goal;
  s.x = s.goal + k * (x * cos + (s.v + a * x) * sin);
  s.v = k * (s.v * cos - (a * s.v + s.omega * s.omega * x) * sin);
  s.time = time;
}
export function installSprings(root: HTMLElement) {
  if (!window.matchMedia) return;
  const media = matchMedia("(prefers-reduced-motion: reduce)");
  const ctrl = new AbortController(),
    opts = { signal: ctrl.signal, capture: true };
  const states = new Map<HTMLElement, Spring>();
  let frame = 0,
    hover: HTMLElement | null = null,
    down: HTMLElement | null = null,
    x = 0,
    y = 0;
  function clear(el: HTMLElement) {
    el.style.scale = states.get(el)?.restore ?? "";
    states.delete(el);
  }
  function draw(now: number) {
    frame = 0;
    for (const [el, s] of states) {
      advance(s, now);
      if (!el.isConnected || media.matches) {
        clear(el);
        continue;
      }
      if (Math.abs(s.goal - s.x) < 0.00012 && Math.abs(s.v) < 0.005) {
        if (!s.goal) {
          clear(el);
          continue;
        }
        s.x = s.goal;
        s.v = 0;
      } else if (!frame) frame = requestAnimationFrame(draw);
      el.style.scale = String(+(1 + s.x).toFixed(5));
    }
  }
  function aim(
    el: HTMLElement | null,
    goal: number,
    omega: number,
    damping: number,
    kick = 0,
  ) {
    if (!el || media.matches) return;
    const time = performance.now();
    const s = states.get(el) ?? {
      x: 0,
      v: 0,
      goal: 0,
      omega,
      damping,
      time,
      restore: el.style.scale,
    };
    advance(s, time);
    Object.assign(s, { goal, omega, damping, v: s.v + kick });
    states.set(el, s);
    if (!frame) frame = requestAnimationFrame(draw);
  }
  function control(e: Event) {
    const el = (e.target as Element)?.closest<HTMLElement>(
      "button,a[href],input[type=checkbox],input[type=radio],[role=tab]",
    );
    return el &&
      root.contains(el) &&
      !el.matches(":disabled") &&
      !el.closest(".lu-tabs,[inert]")
      ? el
      : null;
  }
  function release() {
    if (down) {
      down.classList.remove("lu-row-pressed");
      aim(down, down === hover ? 0.018 : 0, 34, 0.69);
      down = null;
    }
  }
  function press(e: Event) {
    release();
    const el = control(e);
    if (!el || media.matches) return;
    down = el;
    if (el.offsetWidth > 440 || el.offsetHeight > 68) {
      el.classList.add("lu-row-pressed");
      return;
    }
    const depth = Math.min(0.058, 3.2 / Math.max(30, el.offsetWidth));
    aim(el, -depth, 52, 0.88, states.has(el) ? 0 : -19 * depth);
  }
  root.addEventListener(
    "pointerover",
    (e) => {
      const el = control(e);
      if (
        e.pointerType === "mouse" &&
        !e.buttons &&
        el &&
        el.offsetWidth <= 80
      ) {
        hover = el;
        aim(el, 0.018, 34, 0.86);
      }
    },
    opts,
  );
  root.addEventListener(
    "pointerout",
    (e) => {
      if (hover && !hover.contains(e.relatedTarget as Node | null)) {
        if (hover !== down) aim(hover, 0, 34, 0.69);
        hover = null;
      }
      if (down && !down.contains(e.relatedTarget as Node | null)) release();
    },
    opts,
  );
  root.addEventListener(
    "pointerdown",
    (e) => {
      if (e.button === 0) {
        x = e.clientX;
        y = e.clientY;
        press(e);
      }
    },
    opts,
  );
  window.addEventListener(
    "pointermove",
    (e) => {
      if (down && Math.hypot(e.clientX - x, e.clientY - y) > 10) release();
    },
    opts,
  );
  for (const event of [
    "pointerup",
    "pointercancel",
    "dragstart",
    "keyup",
    "focusout",
  ])
    window.addEventListener(event, release, opts);
  root.addEventListener(
    "keydown",
    (e) => {
      if (
        !e.repeat &&
        !e.metaKey &&
        !e.ctrlKey &&
        !e.altKey &&
        ["Enter", " "].includes(e.key)
      )
        press(e);
    },
    opts,
  );
  root.addEventListener(
    "change",
    (e) => {
      const el = control(e);
      if (el && !el.matches("[role=switch]")) aim(el, 0, 35, 0.7, 4);
    },
    opts,
  );
  function stop() {
    hover = null;
    release();
    cancelAnimationFrame(frame);
    frame = 0;
    states.forEach((_, el) => clear(el));
  }
  window.addEventListener("blur", stop, opts);
  media.addEventListener("change", stop, opts);
  return () => {
    ctrl.abort();
    stop();
  };
}
