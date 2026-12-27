export const isoDay = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export const daysAgo = (n: number, from = new Date()) => { const d = new Date(from); d.setDate(d.getDate() - n); return d; };
/** Consecutive active days ending today (or yesterday, so a streak survives until midnight). */
export function streak(activity: Record<string, number>, now = new Date()): number {
  let i = activity[isoDay(now)] ? 0 : 1, count = 0;
  while (activity[isoDay(daysAgo(i, now))]) { count++; i++; }
  return count;
}
