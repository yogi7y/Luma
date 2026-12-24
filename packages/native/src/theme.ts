import { palette, type Theme } from "@luma/core";

function mix(from: string, to: string, amount: number) {
  if (from === to || from.length !== 7 || to.length !== 7) return to;
  const channel = (offset: number) => {
    const a = parseInt(from.slice(offset, offset + 2), 16);
    const b = parseInt(to.slice(offset, offset + 2), 16);
    return Math.round(a + (b - a) * amount)
      .toString(16)
      .padStart(2, "0");
  };
  return "#" + channel(1) + channel(3) + channel(5);
}

export function nativePalette(theme: Theme) {
  const c = palette(theme);
  return {
    ...c,
    shadow: "#000000",
    raised: c.dark ? mix(c.paper, c.soft, 1 / 3) : c.paper,
    floating: c.dark ? mix(c.paper, c.soft, 2 / 3) : c.paper,
    overlay: c.dark ? c.soft : c.paper,
  };
}

type Colors = ReturnType<typeof nativePalette>;
export function transitionFrame(
  from: Colors,
  to: Colors,
  elapsed: number,
  reduced: boolean,
): Colors {
  if (reduced || elapsed >= 160) return to;
  const t = Math.max(0, elapsed) / 160;
  const amount = t * t * (3 - 2 * t);
  const frame = { ...to };
  for (const key of Object.keys(to) as (keyof Colors)[]) {
    if (key !== "dark") frame[key] = mix(from[key], to[key], amount);
  }
  return frame;
}
