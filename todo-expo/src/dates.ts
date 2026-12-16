import type { Repeat } from './types';

const pad = (n: number) => String(n).padStart(2, '0');
export const toISO = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const todayISO = () => toISO(new Date());

export function addDays(iso: string, n: number): string {
  const [y, m, d] = iso.split('-').map(Number);
  return toISO(new Date(y, m - 1, d + n));
}

export function addMonths(iso: string, n: number): string {
  const [y, m, d] = iso.split('-').map(Number);
  const target = new Date(y, m - 1 + n, 1);
  const last = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate();
  target.setDate(Math.min(d, last)); // Jan 31 + 1 month -> Feb 28/29
  return toISO(target);
}

export function addYears(iso: string, n: number): string {
  return addMonths(iso, n * 12);
}

/** Next due date for a repeating task, never in the past. */
export function nextDue(due: string, repeat: Repeat): string {
  if (!repeat) return due;
  const base = due || todayISO();
  const step = (d: string) =>
    repeat === 'Daily'
      ? addDays(d, 1)
      : repeat === 'Weekly'
        ? addDays(d, 7)
        : repeat === 'Monthly'
          ? addMonths(d, 1)
          : addYears(d, 1);
  let next = step(base);
  while (next <= todayISO() && due) next = step(next);
  return next;
}

export function label(iso: string): string {
  if (!iso) return '';
  const t = todayISO();
  if (iso === t) return 'Today';
  if (iso === addDays(t, 1)) return 'Tomorrow';
  if (iso < t) return `Overdue · ${iso}`;
  return iso;
}
