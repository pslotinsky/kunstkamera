// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';

import { EntrustCommand } from '@/core/commands/province/EntrustCommand';
import { EntrustDialogControl } from '@/ui/screens/StrategyScreen/ProvinceCommands/CommandDialog/EntrustDialogControl';

import {
  advanceTo,
  makeFamily,
  makeGeneral,
  makeProvince,
  makeWorld,
} from './factories';

function setup() {
  const avar = makeGeneral({ name: 'Avar' });
  const rhovan = makeGeneral({ name: 'Rhovan' });
  const alderwyn = makeFamily({
    name: 'Alderwyn',
    ruler: avar,
    members: [avar, rhovan],
  });
  const home = makeProvince({ number: 1, family: alderwyn, governor: avar });
  const lorded = makeProvince({
    number: 2,
    name: 'Snowspire',
    family: alderwyn,
    governor: rhovan,
  });
  const empty = makeProvince({ number: 4, name: 'Eastmere', family: alderwyn });

  alderwyn.moveHome(home);

  const context = makeWorld([home, lorded, empty], alderwyn);
  const command = new EntrustCommand(context);
  const control = new EntrustDialogControl('entrust');
  const container = document.createElement('div');

  advanceTo(context.world, home);
  control.mount(container);
  control.onConfirm(() => command.execute());
  control.open(command);

  const read = (selector: string) =>
    container.querySelector(selector)?.textContent?.replace(/\s+/g, ' ').trim();
  const confirm = () =>
    container.querySelector<HTMLButtonElement>('[data-action="confirm"]')!;

  return { control, lorded, empty, read, confirm };
}

describe('Entrust dialog', () => {
  it('states the situation and offers the one change', () => {
    const { control, lorded, read, confirm } = setup();

    control.chooseTarget(lorded);

    expect(read('h2')).toBe('Entrust 2: Snowspire');
    expect(read('[data-situation]')).toBe(
      "Lord Rhovan will rule Snowspire on his own, and you won't give it orders each month",
    );
    expect(confirm().textContent?.trim()).toBe('Entrust');

    confirm().click();
    control.chooseTarget(lorded);

    expect(lorded.isEntrusted).toBe(true);
    expect(read('h2')).toBe('2: Snowspire');
    expect(confirm().textContent?.trim()).toBe('Take back');

    confirm().click();

    expect(lorded.isEntrusted).toBe(false);
    control.unmount();
  });

  it('speaks of a province without a lord as running itself', () => {
    const { control, empty, read } = setup();

    control.chooseTarget(empty);

    expect(read('[data-situation]')).toBe(
      "Eastmere will run itself, and you won't give it orders each month",
    );
    control.unmount();
  });
});
