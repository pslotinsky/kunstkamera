import { describe, expect, it } from 'vitest';

import { ADVISORS } from '@/config/advisors';
import { ARTIFACTS } from '@/config/artifacts';
import { BATTLEFIELDS } from '@/config/battlefields';
import { BREAKAWAY_NAMES } from '@/config/families';
import { HIRED_UNITS } from '@/config/fifth-units';
import { GEMS } from '@/config/gems';
import {
  BAD_EVENTS,
  DISASTERS,
  GOOD_EVENTS,
  RAMPAGE,
} from '@/config/province-events';
import { PROVINCES } from '@/config/provinces';
import { SCENARIOS } from '@/config/scenarios';
import { STANDARD_UNITS } from '@/config/standard-units';
import { createCommandGroups } from '@/core/commands/province/catalog';
import type { WorldCommandContext } from '@/core/commands/WorldCommand';
import { Nerith } from '@/core/domain/Nerith';
import { en } from '@/ui/common/i18n/catalogs/en';
import { ru } from '@/ui/common/i18n/catalogs/ru';
import { namesIn } from '@/ui/common/i18n/prose';

function namedIdentities(): readonly string[] {
  const groups = createCommandGroups({} as WorldCommandContext);

  return [
    ...PROVINCES.map((province) => province.name),
    ...BATTLEFIELDS.map((field) => field.name),
    ...BREAKAWAY_NAMES,
    ...SCENARIOS.flatMap((scenario) => [
      ...scenario.families.map((family) => family.name),
      ...scenario.generals.map((general) => general.name),
    ]),
    ...STANDARD_UNITS.map((unit) => unit.name),
    ...HIRED_UNITS.map((unit) => unit.name),
    ...GEMS.flatMap((gem) => [gem.gemstone, gem.guardian.name]),
    ...ARTIFACTS.map((artifact) => artifact.name),
    ...ADVISORS.map((advisor) => advisor.name),
    ...groups.flatMap((group) => [
      group.title,
      ...group.commands.map((command) => command.label),
    ]),
    new Nerith().name,
  ];
}

function strings(value: unknown, path = ''): [string, string][] {
  if (typeof value === 'string') {
    return [[path, value]];
  }

  return value && typeof value === 'object'
    ? Object.entries(value).flatMap(([key, child]) =>
        strings(child, path ? `${path}.${key}` : key),
      )
    : [];
}

function missing(ids: readonly (string | number)[], table: object): unknown[] {
  return [...new Set(ids)].filter((id) => !(String(id) in table));
}

describe('Game text', () => {
  it('names every identity the game data uses', () => {
    const names = Object.assign({}, ...Object.values(en.game.names));

    expect(missing(namedIdentities(), names)).toEqual([]);
  });

  it('describes every hired unit, guardian and Nerith', () => {
    const units = [
      ...HIRED_UNITS.map((unit) => unit.name),
      ...GEMS.map((gem) => gem.guardian.name),
      new Nerith().name,
    ];

    expect(missing(units, en.game.descriptions)).toEqual([]);
  });

  it('words every advisor, event and scenario', () => {
    const events = [...GOOD_EVENTS, ...BAD_EVENTS, ...DISASTERS, RAMPAGE];

    expect(
      missing(
        ADVISORS.map((advisor) => advisor.name),
        en.game.advisors,
      ),
    ).toEqual([]);
    expect(
      missing(
        events.map((event) => event.id),
        en.game.events,
      ),
    ).toEqual([]);
    expect(
      missing(
        SCENARIOS.map((scenario) => scenario.number),
        en.game.scenarios,
      ),
    ).toEqual([]);
  });

  it('keeps one display name per identity across kinds', () => {
    const seen = new Map<string, string>();
    const clashes = Object.values(en.game.names)
      .flatMap((kind) => Object.entries(kind))
      .filter(([id, name]) => {
        const previous = seen.get(id);

        seen.set(id, name);

        return previous !== undefined && previous !== name;
      });

    expect(clashes).toEqual([]);
  });

  it('names only real identities inside story texts', () => {
    const names = Object.assign({}, ...Object.values(en.game.names));
    const unknown = [...strings(en), ...strings(ru)].flatMap(([path, text]) =>
      namesIn(text)
        .filter((id) => !(id in names))
        .map((id) => `${path}: {${id}}`),
    );

    expect(unknown).toEqual([]);
  });

  it('lets the Russian name only whom the English names', () => {
    const english = new Map(strings(en));
    const extra = strings(ru).flatMap(([path, text]) => {
      const named = new Set(namesIn(english.get(path) ?? ''));

      return namesIn(text)
        .filter((id) => !named.has(id))
        .map((id) => `${path}: {${id}}`);
    });

    expect(extra).toEqual([]);
  });
});
