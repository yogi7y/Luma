export function commandScore(label: string, query: string) {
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
