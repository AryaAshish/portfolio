import type { Edition } from './editions';
export type View = 'day' | 'week' | 'month';
const iso = (date: Date) => date.toISOString().slice(0,10);
export function periodFor(date: string, view: View) {
  const anchor = new Date(date + 'T00:00:00Z');
  const start = new Date(anchor), end = new Date(anchor);
  if (view === 'week') {
    start.setUTCDate(start.getUTCDate() - (start.getUTCDay() + 6) % 7);
    end.setTime(start.getTime()); end.setUTCDate(end.getUTCDate() + 6);
  } else if (view === 'month') {
    start.setUTCDate(1);
    end.setUTCMonth(end.getUTCMonth() + 1, 0);
  }
  return { start: iso(start), end: iso(end) };
}
export function editionsForPeriod(archive: Edition[], date: string, view: View) {
  const { start, end } = periodFor(date, view);
  return archive.filter(edition => edition.date >= start && edition.date <= end).sort((a,b)=>a.date.localeCompare(b.date));
}

export const dailyEditionPath = (date: string) => '/ai-radar?date=' + date;
export function publicRadarPath(date: string, latestDate: string) {
  return date === latestDate ? '/ai-radar' : dailyEditionPath(date);
}
