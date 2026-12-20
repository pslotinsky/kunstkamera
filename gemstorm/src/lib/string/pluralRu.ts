export function pluralRu(
  count: number,
  one: string,
  few: string,
  many: string,
): string {
  const units = Math.abs(count) % 10;
  const tens = Math.abs(count) % 100;
  const isTeen = tens >= 11 && tens <= 14;

  if (!Number.isInteger(count)) {
    return few;
  }

  if (units === 1 && !isTeen) {
    return one;
  }

  if (units >= 2 && units <= 4 && !isTeen) {
    return few;
  }

  return many;
}
