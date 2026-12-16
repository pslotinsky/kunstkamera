// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';

import { HireMonsterCommand } from '@/core/commands/province/HireMonsterCommand';
import { HiredUnit } from '@/core/domain/HiredUnit';
import { HireMonsterDialogControl } from '@/ui/screens/StrategyScreen/ProvinceCommands/CommandDialog/HireMonsterDialogControl';

import { advanceTo, makeFamily, makeProvince, makeWorld } from './factories';

function setup(gold: number) {
  const family = makeFamily({ name: 'Alderwyn' });
  const home = makeProvince({
    number: 1,
    family,
    gold,
    hirePool: ['Bugbear', 'Fachan'],
  });
  home.fifthUnits.hireUnit(HiredUnit.ofName('Grimhides')!);
  family.moveHome(home);

  const context = makeWorld([home], family);
  const command = new HireMonsterCommand(context);
  const control = new HireMonsterDialogControl('hire');
  const container = document.createElement('div');

  advanceTo(context.world, home);
  control.mount(container);
  control.onConfirm(() => command.execute());
  control.open(command);

  const names = (selector: string) =>
    [...container.querySelectorAll<HTMLElement>(`${selector} [data-unit]`)].map(
      (unit) => unit.dataset.unit,
    );
  const unit = (name: string) =>
    container.querySelector<HTMLButtonElement>(`[data-unit="${name}"]`)!;
  const action = () =>
    container.querySelector<HTMLButtonElement>('[data-act]')!;

  return { control, container, home, names, unit, action };
}

describe('Hire Monster dialog', () => {
  it('lists offers above stationed units and counts the garrison', () => {
    const { control, container, names, unit, action } = setup(35);

    expect(names('[data-offers]')).toEqual(['Bugbear', 'Fachan']);
    expect(names('[data-stationed]')).toEqual(['Grimhides']);
    expect(container.querySelector('[data-count]')?.textContent).toBe(
      '· 1 of 3 stationed',
    );
    expect(unit('Bugbear').getAttribute('aria-pressed')).toBe('true');
    expect(action().textContent?.trim()).toBe('Hire');
    expect(action().disabled).toBe(false);

    unit('Fachan').click();

    expect(action().disabled).toBe(true);
    control.unmount();
  });

  it('turns Hire into Dismiss for a stationed unit', () => {
    const { control, home, unit, action } = setup(35);

    unit('Grimhides').click();

    expect(action().textContent?.trim()).toBe('Dismiss');

    action().click();

    expect(home.fifthUnits.hiredUnits).toEqual([]);
    expect(home.resources.gold).toBe(35);
    control.unmount();
  });
});
