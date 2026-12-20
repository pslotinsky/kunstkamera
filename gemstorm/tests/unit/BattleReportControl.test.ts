// @vitest-environment jsdom
import { describe, expect, it, vi } from 'vitest';

import type { BattleOutcome } from '@/core/domain/BattleOutcome';
import { BattleSide } from '@/core/domain/BattleSide';
import type { Captive } from '@/core/domain/Captive';
import type { DefenderAnswer } from '@/core/domain/DefensePolicy';
import type { Province } from '@/core/domain/Province';
import { BattleReportedEvent } from '@/core/events/BattleReportedEvent';
import { TurnEndedEvent } from '@/core/events/TurnEndedEvent';
import { SoundBoard } from '@/ui/common/sound/SoundBoard';
import { BattleReportControl } from '@/ui/screens/StrategyScreen/BattleReport/BattleReportControl';

import {
  makeArmy,
  makeCaptive,
  makeFamily,
  makeGeneral,
  makeInvasionReport,
  makeOutcome,
  makeProvince,
  makeWorld,
} from './factories';

function setup() {
  const avar = makeGeneral({ name: 'Avar' });
  const mine = makeFamily({ name: 'Alderwyn', ruler: avar });
  const marven = makeGeneral({ name: 'Marven' });
  const rival = makeFamily({ name: 'Stormmere', ruler: marven });
  const home = makeProvince({ number: 1, family: mine, governor: avar });
  const target = makeProvince({
    number: 22,
    name: 'Eastmere',
    family: rival,
    governor: marven,
  });
  const { world, events } = makeWorld([home, target], mine);
  const sounds = new SoundBoard();

  function show(
    captive?: Captive,
    outcome: BattleOutcome | null = makeOutcome(),
    refuge?: Province,
    remotelyCommanded = false,
    answer: DefenderAnswer = 'fight',
  ): HTMLElement {
    const container = document.createElement('div');
    const control = new BattleReportControl({ world, events, sounds });
    const report = makeInvasionReport({
      source: home,
      target,
      defending: rival,
      attacker: makeArmy({ commander: avar }),
      defender: makeArmy({ commander: marven, remotelyCommanded }),
      answer,
      outcome: outcome ?? undefined,
      refuge,
    });

    report.captive = captive;
    control.mount(container);
    events.publish(new BattleReportedEvent(report));

    return container;
  }

  function showWar(): { root: HTMLElement; ended: TurnEndedEvent[] } {
    const container = document.createElement('div');
    const control = new BattleReportControl({ world, events, sounds });
    const ended: TurnEndedEvent[] = [];
    const camp = makeProvince({ number: 7, family: rival, governor: marven });
    const emberholt = makeFamily({ name: 'Emberholt' });
    const taken = makeProvince({ number: 8, name: 'Pineward', family: rival });

    events.subscribe(TurnEndedEvent, (event) => ended.push(event));
    control.mount(container);
    control.showWar(
      makeInvasionReport({
        source: camp,
        target: taken,
        defending: emberholt,
        attacker: makeArmy({ commander: marven }),
      }),
    );

    return { root: container, ended };
  }

  return { show, showWar, sounds, mine, rival, avar, marven };
}

function readable(node: Element): string {
  return (node.textContent ?? '').replace(/\s+/g, ' ').trim();
}

function getTitle(root: HTMLElement): string {
  return readable(root.querySelector('h2')!);
}

function getSides(root: HTMLElement): string[] {
  return [...root.querySelectorAll('[data-sides] > div')].map(readable);
}

function getFood(root: HTMLElement): string[] {
  return [...root.querySelectorAll('[data-tally="food"]')].map(readable);
}

function getTroops(root: HTMLElement): string[] {
  return [...root.querySelectorAll('[data-tally="troops"]')].map(readable);
}

describe('BattleReportControl', () => {
  it('titles the report with the province fought for', () => {
    const { show } = setup();

    expect(getTitle(show())).toBe('Battle for Eastmere');
  });

  it('names the attacker victor when the province falls', () => {
    const { show } = setup();

    expect(getSides(show())).toEqual(['Avar victor', 'Marven defeated']);
  });

  it('names the defender victor when the province holds', () => {
    const { show } = setup();
    const root = show(undefined, makeOutcome({ winner: BattleSide.defender }));

    expect(getSides(root)).toEqual(['Avar defeated', 'Marven victor']);
  });

  it('marks the commander who was taken prisoner', () => {
    const { show, mine, rival, avar, marven } = setup();
    const lost = makeOutcome({ winner: BattleSide.defender });

    expect(
      getSides(
        show(makeCaptive({ general: marven, house: rival, captor: mine })),
      ),
    ).toEqual(['Avar victor', 'captured Marven defeated']);
    expect(
      getSides(
        show(makeCaptive({ general: avar, house: mine, captor: rival }), lost),
      ),
    ).toEqual(['captured Avar defeated', 'Marven victor']);
  });

  it('shows the house of an army led from afar', () => {
    const { show } = setup();
    const held = makeOutcome({ winner: BattleSide.defender });
    const root = show(undefined, held, undefined, true);

    expect(getSides(root)).toEqual(['Avar defeated', 'Stormmere victor']);
  });

  it('never speaks to you, whoever won', () => {
    const { show } = setup();
    const lost = makeOutcome({ winner: BattleSide.defender });

    expect(show().textContent).not.toMatch(/\byour?\b/i);
    expect(show(undefined, lost).textContent).not.toMatch(/\byour?\b/i);
  });

  it('tells a rival war the same way as your own', () => {
    const { showWar } = setup();
    const { root } = showWar();

    expect(getTitle(root)).toBe('Battle for Pineward');
    expect(root.querySelector('[data-war]')!.textContent).toBe(
      'Stormmere attacks Pineward, held by Emberholt',
    );
    expect(getSides(root)[0]).toBe('Marven victor');
  });

  it('shows the troops each side brought and kept', () => {
    const { show } = setup();
    const outcome = makeOutcome({
      attackerSurvivors: 37,
      defenderSurvivors: 19,
    });

    expect(getTroops(show(undefined, outcome))).toEqual([
      '200 → 37',
      '200 → 19',
    ]);
  });

  it('says the defender surrendered, its troops untouched', () => {
    const { show } = setup();
    const root = show(undefined, null, undefined, false, 'surrender');

    expect(getSides(root)).toEqual(['Avar victor', 'Marven surrendered']);
    expect(getTroops(root)).toEqual(['200 → 200', '200 → 200']);
  });

  it('shows the food each side brought and kept after a fought battle', () => {
    const { show } = setup();

    expect(getFood(show())).toEqual(['400 → 400', '400 → 400']);
    expect(
      getFood(show(undefined, null, undefined, false, 'surrender')),
    ).toEqual([]);
  });

  it('plays the fanfare when your won war is reported', () => {
    const { show, sounds } = setup();
    const fanfare = vi.spyOn(sounds, 'playFanfare');

    show();

    expect(fanfare).toHaveBeenCalledOnce();
  });

  it('plays the dirge when your lost war is reported', () => {
    const { show, sounds } = setup();
    const dirge = vi.spyOn(sounds, 'playDirge');

    show(undefined, makeOutcome({ winner: BattleSide.defender }));

    expect(dirge).toHaveBeenCalledOnce();
  });

  it('keeps silent over a rival war report', () => {
    const { showWar, sounds } = setup();
    const fanfare = vi.spyOn(sounds, 'playFanfare');
    const dirge = vi.spyOn(sounds, 'playDirge');

    showWar();

    expect(fanfare).not.toHaveBeenCalled();
    expect(dirge).not.toHaveBeenCalled();
  });

  it('ends the rival turn when its war report is closed', () => {
    const { showWar } = setup();
    const { root, ended } = showWar();

    root.querySelector<HTMLButtonElement>('button')!.click();

    expect(ended).toHaveLength(1);
  });
});
