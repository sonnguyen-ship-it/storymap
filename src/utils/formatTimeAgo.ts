import { copy } from "../constants/copy";

export function formatTimeAgo(iso: string): string {
  const ms = Date.now() - new Date(iso).getTime();
  const h = Math.floor(ms / 3600000);
  if (h < 1) return copy.time.justNow;
  if (h < 24) return copy.time.hours(h);
  const d = Math.floor(h / 24);
  if (d === 1) return copy.time.yesterday;
  return copy.time.days(d);
}
