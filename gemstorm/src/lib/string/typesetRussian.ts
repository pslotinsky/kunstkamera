const NO_BREAK_SPACE = ' ';
const SHORT_WORD_BEFORE_WORD =
  /(?<!\p{L})(\p{L}{1,2}) (?=[\p{L}\d{\uE000-\uE003])/gu;
const DASH = / (—|–)/g;

export function typesetRussian(text: string): string {
  return text
    .replace(SHORT_WORD_BEFORE_WORD, `$1${NO_BREAK_SPACE}`)
    .replace(DASH, `${NO_BREAK_SPACE}$1`);
}
