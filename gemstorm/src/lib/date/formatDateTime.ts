const STYLE: Intl.DateTimeFormatOptions = {
  dateStyle: 'medium',
  timeStyle: 'short',
};

export function formatDateTime(date: Date | number, locale?: string): string {
  return new Intl.DateTimeFormat(locale, STYLE).format(date);
}
