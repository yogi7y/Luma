export function sheetHeight(
  height: number,
  inset: number,
  chrome: number,
  content: number,
  expanded: boolean,
) {
  const maximum = Math.max(
    0,
    height - Math.max(inset + 12, expanded ? 12 : height * 0.1),
  );
  return expanded || !chrome || !content
    ? maximum
    : Math.min(maximum, chrome + content);
}
