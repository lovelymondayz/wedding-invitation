const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/;

/** Date-only values are calendar dates, so they must not shift with the visitor's timezone. */
export function formatDate(value: string, options: Intl.DateTimeFormatOptions): string {
  return new Date(value).toLocaleDateString('en-US', DATE_ONLY.test(value) ? { ...options, timeZone: 'UTC' } : options);
}

export const LONG_DATE: Intl.DateTimeFormatOptions = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };

/** Today in the visitor's timezone as YYYY-MM-DD. */
export function today(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
