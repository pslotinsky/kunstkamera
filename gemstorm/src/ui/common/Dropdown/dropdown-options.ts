import type { FifthUnit } from '@/core/domain/FifthUnit';
import type { Province } from '@/core/domain/Province';
import { getFifthUnitPortraitUrl } from '@/ui/common/art/getFifthUnitPortraitUrl';
import { localization } from '@/ui/common/i18n/i18n';

import type { DropdownOption } from './DropdownView';

export function toUnitOptions(units: readonly FifthUnit[]): DropdownOption[] {
  const { common } = localization.text;

  return [
    { value: '', label: common.none },
    ...units.map((unit) => ({
      value: unit.name,
      label: localization.name(unit.name),
      icon: getFifthUnitPortraitUrl(unit),
      note: unit.isSpentAfterBattle
        ? common.oneBattle(unit.strength)
        : String(unit.strength),
    })),
  ];
}

export function findOptionProvince(
  provinces: readonly Province[],
  value: string,
): Province | undefined {
  return provinces.find((province) => province.isEqual(Number(value)));
}

export function toProvinceOptions(
  provinces: readonly Province[],
): DropdownOption[] {
  return provinces.map((province) => ({
    value: String(province.number),
    label: localization.province(province),
    note: localization.text.common.troops(province.resources.troops),
  }));
}
