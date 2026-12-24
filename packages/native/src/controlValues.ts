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

export type DatePickerRange = [] | [Date] | [Date, Date];

export function calendarDay(value: Date) {
  const date = new Date(value);
  date.setHours(0, 0, 0, 0);
  return date;
}
export function orderedDays(values: readonly Date[]) {
  return values.map(calendarDay).sort((a, b) => a.getTime() - b.getTime());
}
export function toggleDay(values: readonly Date[], date: Date) {
  const days = orderedDays(values);
  const day = calendarDay(date);
  return days.some((d) => +d === +day)
    ? days.filter((d) => +d !== +day)
    : orderedDays([...days, day]);
}
export function selectRange(
  values: Readonly<DatePickerRange>,
  date: Date,
): DatePickerRange {
  const day = calendarDay(date);
  if (values.length !== 1) return [day];
  const start = calendarDay(values[0]);
  return start > day ? [day, start] : [start, day];
}
export function rangeSummary(start?: Date, end?: Date) {
  if (!start) return "Choose a start date";
  if (!end) return "Choose an end date";
  // Count local calendar dates across daylight saving boundaries.
  const utc = (d: Date) => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
  const count = 1 + Math.abs(utc(end) - utc(start)) / 86400000;
  return count === 1 ? "1 day selected" : count + " days selected";
}
