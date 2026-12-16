import type { CalendarDate } from '@/core/domain/CalendarDate';
import type { Province } from '@/core/domain/Province';
import { typesetCatalog } from '@/lib/string/typesetCatalog';
import { typesetRussian } from '@/lib/string/typesetRussian';

import { type Catalog, en } from './catalogs/en';
import type { LanguageSetting } from './LanguageSetting';
import {
  fillNames,
  markName,
  markNames,
  nameTable,
  type Prose,
  type ProseName,
} from './prose';
import type { Language } from './types';

export type CatalogLoaders = Readonly<
  Record<Exclude<Language, 'en'>, () => Promise<Catalog>>
>;

type LanguageListener = (language: Language) => void;
type Game = Catalog['game'];
type Lookup<Entry> = Readonly<Record<string | number, Entry | undefined>>;

export type AdvisorText = Game['advisors'][keyof Game['advisors']];
export type EventText = Game['events'][keyof Game['events']];
export type ScenarioText = Game['scenarios'][keyof Game['scenarios']];

const TYPESETTING: Readonly<
  Partial<Record<Language, (text: string) => string>>
> = {
  ru: typesetRussian,
};

const LOADERS: CatalogLoaders = {
  ru: () => import('./catalogs/ru').then((module) => module.ru),
};

export class Localization {
  private language: Language = 'en';
  private requested: Language = 'en';
  private readonly catalogs = new Map<Language, Catalog>([['en', en]]);
  private readonly listeners = new Set<LanguageListener>();
  private readonly nameTables = new WeakMap<Catalog, Map<string, ProseName>>();

  public constructor(
    private readonly setting: LanguageSetting,
    private readonly loaders: CatalogLoaders = LOADERS,
  ) {
    this.markDocument();
  }

  public get current(): Language {
    return this.language;
  }

  public get text(): Catalog {
    return this.catalogs.get(this.language) ?? en;
  }

  public async restore(): Promise<void> {
    const language = this.setting.chosen;

    this.requested = language;
    await this.load(language);

    if (this.requested === language) {
      this.language = language;
      this.markDocument();
    }
  }

  public async setLanguage(language: Language): Promise<void> {
    if (await this.useLanguage(language)) {
      this.setting.store(language);
    }
  }

  public async useLanguage(language: Language): Promise<boolean> {
    this.requested = language;
    await this.load(language);

    const isSwitched =
      this.requested === language && language !== this.language;

    if (isSwitched) {
      this.language = language;
      this.markDocument();
      this.listeners.forEach((listener) => {
        listener(language);
      });
    }

    return isSwitched;
  }

  public onChange(listener: LanguageListener, signal?: AbortSignal): void {
    this.listeners.add(listener);
    signal?.addEventListener('abort', () => this.listeners.delete(listener));
  }

  public name(id: string): string {
    return this.names.get(id)?.text ?? id;
  }

  public markedName(id: string): string {
    const name = this.names.get(id);

    return name ? markName(name.text, name.kind) : id;
  }

  public description(unit: string): string {
    return (this.text.game.descriptions as Lookup<string>)[unit] ?? '';
  }

  public advisor(name: string): AdvisorText | undefined {
    return (this.text.game.advisors as Lookup<AdvisorText>)[name];
  }

  public event(id: string): EventText | undefined {
    const event = (this.text.game.events as Lookup<EventText>)[id];

    return (
      event && {
        name: this.prose(event.name),
        description: this.prose(event.description),
      }
    );
  }

  public scenario(number: number): ScenarioText | undefined {
    const scenario = (this.text.game.scenarios as Lookup<ScenarioText>)[number];

    return (
      scenario && {
        name: this.prose(scenario.name),
        description: this.prose(scenario.description),
      }
    );
  }

  public prose(text: string): string {
    return fillNames(text, this.names, this.language);
  }

  public story(text: string): Prose {
    return markNames(text, this.names, this.language);
  }

  public scenarioDescription(number: number): Prose {
    const scenario = (this.text.game.scenarios as Lookup<ScenarioText>)[number];

    return this.story(scenario?.description ?? '');
  }

  public province(province: Province): string {
    return this.text.common.province(province.number, this.name(province.name));
  }

  public date(date: CalendarDate): string {
    return this.text.common.date(date.month, date.year);
  }

  private get names(): Map<string, ProseName> {
    const catalog = this.text;
    const table = this.nameTables.get(catalog) ?? nameTable(catalog);

    this.nameTables.set(catalog, table);

    return table;
  }

  private async load(language: Language): Promise<void> {
    if (language !== 'en' && !this.catalogs.has(language)) {
      const catalog = await this.loaders[language]();
      const typeset = TYPESETTING[language];

      this.catalogs.set(
        language,
        typeset ? typesetCatalog(catalog, typeset) : catalog,
      );
    }
  }

  private markDocument(): void {
    globalThis.document?.documentElement.setAttribute('lang', this.language);
  }
}
