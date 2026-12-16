import type { Language } from '@/ui/common/i18n/types';

export class LanguageChosenEvent {
  public constructor(public readonly language: Language) {}
}
