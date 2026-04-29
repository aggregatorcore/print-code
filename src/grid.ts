/** Column×row layout for an A4 page given labels per page (common presets). */
export function gridForBoxesPerPage(boxesPerPage: number): {
  cols: number;
  rows: number;
} {
  const n = Math.max(1, Math.floor(boxesPerPage));
  const presets: Record<number, [number, number]> = {
    1: [1, 1],
    2: [1, 2],
    4: [2, 2],
    6: [3, 2],
    8: [2, 4],
    9: [3, 3],
    12: [3, 4],
    16: [4, 4],
  };
  const key = presets[n];
  if (key) {
    const [cols, rows] = key;
    return { cols, rows };
  }
  const cols = Math.ceil(Math.sqrt(n));
  const rows = Math.ceil(n / cols);
  return { cols, rows };
}

export function chunkArray<T>(arr: T[], size: number): T[][] {
  const s = Math.max(1, Math.floor(size));
  const out: T[][] = [];
  for (let i = 0; i < arr.length; i += s) out.push(arr.slice(i, i + s));
  return out;
}
