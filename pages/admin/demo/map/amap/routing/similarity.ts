// 按较长名称的长度归一化 Levenshtein 编辑距离，忽略大小写。
export default function similarity(left: string, right: string): number {
  const a = left || '';
  const b = right || '';
  if (a === b) return 1;
  if (!a || !b) return 0;

  const source = a.toLowerCase();
  const target = b.toLowerCase();
  const row = Array.from({ length: a.length + 1 }, (_, i) => i);
  for (let j = 1; j <= b.length; j++) {
    let diagonal = row[0];
    row[0] = j;
    for (let i = 1; i <= a.length; i++) {
      const above = row[i];
      const cost = source[i - 1] === target[j - 1] ? 0 : 1;
      row[i] = Math.min(above + 1, row[i - 1] + 1, diagonal + cost);
      diagonal = above;
    }
  }

  const longest = Math.max(a.length, b.length);
  return (longest - row[a.length]) / longest;
}
