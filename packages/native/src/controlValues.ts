export function sliderValue(n: number, min: number, max: number, step: number) {
  const stepped = min + Math.round((n - min) / step) * step;
  return Math.max(min, Math.min(max, Number(stepped.toPrecision(12))));
}
export function calendarWeeks(year: number, month: number) {
  const offset = new Date(year, month, 1).getDay(),
    days = new Date(year, month + 1, 0).getDate();
  return Array.from({ length: Math.ceil((offset + days) / 7) }, (_, week) =>
    Array.from({ length: 7 }, (_, day) => {
      const n = week * 7 + day - offset + 1;
      return n < 1 || n > days ? null : new Date(year, month, n);
    }),
  );
}
export function filterOptions<T extends string>(
  options: readonly T[],
  query: string,
) {
  const term = query.trim().toLocaleLowerCase();
  return options.filter((v) => v.toLocaleLowerCase().includes(term));
}
