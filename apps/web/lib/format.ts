/** Numbers for readouts: short, no "-0.00", tiny values in scientific notation. */
export function fmt(n: number): string {
  if (!Number.isFinite(n)) return "∞";
  if (n === 0) return "0";
  const a = Math.abs(n);
  if (a >= 1000 || a < 0.001) return n.toExponential(1);
  return n.toFixed(a < 0.1 ? 4 : 2);
}

export const fmtVec = (v: readonly [number, number]) => `(${fmt(v[0])}, ${fmt(v[1])})`;
