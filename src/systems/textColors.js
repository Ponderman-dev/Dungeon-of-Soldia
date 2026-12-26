// Coloured words in item tooltips (session 77; the colours and word rules: src/data/textColors.json). No Phaser.
// colorRuns(line, data) -> [{ text, kind }] in order, kind = a key of data.colors, or null for plain text. The rules are
// tried in order; each claims whole words that no earlier rule took. Used by the reward cards and the review page.
export function colorRuns(line, data) {
  const kinds = new Array(line.length).fill(null);
  for (const [src, kind] of data.rules) {
    const re = new RegExp(`(?<![A-Za-z0-9%+-])(?:${src})(?![A-Za-z])`, 'gi');
    for (const m of line.matchAll(re)) {
      if (!m[0]) continue;
      const a = m.index, b = a + m[0].length;
      if (kinds.slice(a, b).some((k) => k !== null)) continue; // an earlier rule has part of it
      for (let i = a; i < b; i++) kinds[i] = kind;
    }
  }
  const runs = [];
  for (let i = 0; i < line.length; i++) {
    const last = runs[runs.length - 1];
    if (last && last.kind === kinds[i]) last.text += line[i];
    else runs.push({ text: line[i], kind: kinds[i] });
  }
  return runs;
}
