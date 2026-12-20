import type { Province } from '@/core/domain/Province';
import { localization } from '@/ui/common/i18n/i18n';

import type { DropdownOption } from './DropdownView';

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
