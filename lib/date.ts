/**
 * Event dates: "YYYY", "YYYY-MM", "YYYY-MM-DD", or "now" for the present
 * (sorts after every real date).
 */
const DATE_RE = /^(\d{4})(?:-(0[1-9]|1[0-2])(?:-(0[1-9]|[12]\d|3[01]))?)?$/;

export const NOW = "now";

export type ParsedDate =
  | { now: true }
  | {
      now: false;
      year: number;
      /** 1–12, if given. */
      month?: number;
      /** 1–31, if given. */
      day?: number;
    };

export function parseDate(value: string): ParsedDate | undefined {
  if (value === NOW) return { now: true };
  const match = DATE_RE.exec(value);
  if (!match) return undefined;
  return {
    now: false,
    year: Number(match[1]),
    month: match[2] ? Number(match[2]) : undefined,
    day: match[3] ? Number(match[3]) : undefined,
  };
}

/** Sort key: a less precise date sorts before the more precise ones it contains. */
export function dateKey(date: ParsedDate): number {
  if (date.now) return Number.MAX_SAFE_INTEGER;
  return date.year * 10_000 + (date.month ?? 0) * 100 + (date.day ?? 0);
}

const monthFormat = new Intl.DateTimeFormat("en", { month: "short", year: "numeric", timeZone: "UTC" });

/** "2021-10-05" and "2021-10" → "Oct 2021", "2019" → "2019", "now" → "Now". */
export function formatDate(value: string): string {
  const date = parseDate(value);
  if (!date) return value;
  if (date.now) return "Now";
  if (date.month === undefined) return String(date.year);
  return monthFormat.format(new Date(Date.UTC(date.year, date.month - 1, 1)));
}
