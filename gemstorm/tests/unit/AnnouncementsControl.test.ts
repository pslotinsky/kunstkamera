// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';

import { BAD_EVENTS, GOOD_EVENTS, RAMPAGE } from '@/config/province-events';
import { Artifact } from '@/core/domain/Artifact';
import { HiredUnit } from '@/core/domain/HiredUnit';
import type { Province } from '@/core/domain/Province';
import { Incident } from '@/core/domain/province-events/Incident';
import { Resources } from '@/core/domain/Resources';
import { Succession } from '@/core/domain/Succession';
import { AllianceOfferedEvent } from '@/core/events/AllianceOfferedEvent';
import { ArtifactFoundEvent } from '@/core/events/ArtifactFoundEvent';
import { IncidentReportedEvent } from '@/core/events/IncidentReportedEvent';
import { MissionReportedEvent } from '@/core/events/MissionReportedEvent';
import { SuccessionReportedEvent } from '@/core/events/SuccessionReportedEvent';
import { TurnEndedEvent } from '@/core/events/TurnEndedEvent';
import { UnitDesertedEvent } from '@/core/events/UnitDesertedEvent';
import { VassalOfferedEvent } from '@/core/events/VassalOfferedEvent';
import { localization } from '@/ui/common/i18n/i18n';
import styles from '@/ui/screens/StrategyScreen/Announcements/Announcements.module.scss';
import { AnnouncementsControl } from '@/ui/screens/StrategyScreen/Announcements/AnnouncementsControl';
import { CaptiveDialogToggledEvent } from '@/ui/screens/StrategyScreen/CaptiveDialog/CaptiveDialogToggledEvent';

import { makeFamily, makeGeneral, makeProvince, makeWorld } from './factories';

const SWORD_OF_FIRE = new Artifact({
  name: 'Cinderbrand',
  characteristic: 'war',
  bonus: 30,
});

function setup() {
  const ruler = makeGeneral({ name: 'Avar', war: 50 });
  const vassal = makeGeneral({ name: 'Rhovan', war: 50 });
  const mine = makeFamily({
    name: 'Alderwyn',
    ruler,
    members: [ruler, vassal],
  });
  const theirs = makeFamily({ name: 'Fitzroy' });
  const myProvince = makeProvince({
    number: 1,
    name: 'Lorraine',
    family: mine,
    governor: ruler,
  });
  const theirProvince = makeProvince({
    number: 2,
    name: 'Anjou',
    family: theirs,
  });
  const { world, events } = makeWorld([myProvince, theirProvince], mine);
  mine.moveHome(myProvince);
  const container = document.createElement('div');

  document.body.append(container);
  new AnnouncementsControl({ world, events }).mount(container);

  const root = container.querySelector<HTMLElement>(`.${styles.root}`)!;

  const click = (selector: string) =>
    root.querySelector<HTMLElement>(selector)!.click();

  return {
    events,
    theirs,
    world,
    mine,
    myProvince,
    theirProvince,
    ruler,
    vassal,
    mourn: () => {
      world.bury(ruler);

      const outcome = new Succession(world).replace(mine);

      events.publish(new SuccessionReportedEvent(outcome, 'death'));
    },
    offers: (name: string) => !!root.querySelector(`[data-general="${name}"]`),
    desert: (province: Province, name: string) =>
      events.publish(
        new UnitDesertedEvent(province, HiredUnit.ofName(name)!, 'faithless'),
      ),
    find: (province: Province) =>
      events.publish(
        new ArtifactFoundEvent(province, theirProvince, SWORD_OF_FIRE),
      ),
    continue: () => click('[data-continue]'),
    confirm: () => click('[data-choose]'),
    reject: () => click('[data-decline]'),
    choose: (name: string) => click(`[data-general="${name}"]`),
    asks: () =>
      !root.querySelector('[data-ask]')!.classList.contains(styles.hidden!),
    offersContinue: () =>
      !root
        .querySelector('[data-continue]')!
        .classList.contains(styles.hidden!),
    shown: () => !root.classList.contains(styles.hidden!),
    eyebrow: () => root.querySelector('[data-eyebrow]')!.textContent,
    text: () => root.querySelector('[data-text]')!.textContent,
    change: () =>
      root.querySelector('[data-change]')!.textContent!.replace(/\s+/g, ''),
    detail: () => root.querySelector('[data-detail]')!.textContent,
    outcome: () =>
      root.querySelector('[data-outcome]')!.textContent!.replace(/\s+/g, ' '),
    pending: () => root.querySelector('[data-pending]')!.textContent,
  };
}

describe('AnnouncementsControl', () => {
  it('names the blessed lord without showing numerical changes', () => {
    const screen = setup();
    const definition = GOOD_EVENTS.find((event) => event.image === 'unicorn')!;
    const incident = new Incident({
      definition,
      province: screen.myProvince,
      date: screen.world.date,
      recipient: screen.ruler.name,
      changes: [{ stat: 'war', before: 50, after: 52 }],
    });
    screen.events.publish(new IncidentReportedEvent(incident));

    expect(screen.text()).toBe('A unicorn empowered Avar');
    expect(document.querySelector('[data-detail]')?.textContent).toBe('');
  });

  it.each([GOOD_EVENTS[0]!, BAD_EVENTS[0]!, RAMPAGE])(
    'keeps enemy $kind incidents silent while announcing the same incident at home',
    (definition) => {
      const screen = setup();
      const announce = (province: Province) => {
        const incident = new Incident({
          definition,
          province,
          date: screen.world.date,
          changes: [],
        });
        screen.events.publish(new IncidentReportedEvent(incident));
      };
      announce(screen.theirProvince);
      expect(screen.shown()).toBe(false);
      announce(screen.myProvince);
      expect(screen.shown()).toBe(true);
      expect(screen.text()).toContain(
        localization.event(definition.id)?.description,
      );
    },
  );

  afterEach(() => document.body.replaceChildren());

  it('announces only what happens in your own provinces', () => {
    const screen = setup();

    screen.desert(screen.theirProvince, 'Warriors');

    expect(screen.shown()).toBe(false);

    screen.desert(screen.myProvince, 'Spearmen');

    expect(screen.shown()).toBe(true);
    expect(screen.text()).toContain('Spearmen');
    expect(screen.text()).toContain('Lorraine');
  });

  it('holds announcements in a queue until each is dismissed', () => {
    const screen = setup();

    screen.desert(screen.myProvince, 'Spearmen');
    screen.desert(screen.myProvince, 'Pikemen');

    expect(screen.text()).toContain('Spearmen');
    expect(screen.pending()).toBe('1 more to come');

    screen.continue();

    expect(screen.text()).toContain('Pikemen');
    expect(screen.pending()).toBe('');

    screen.continue();

    expect(screen.shown()).toBe(false);
  });

  it('withholds a found artifact until a family member is named', () => {
    const screen = setup();

    screen.find(screen.myProvince);

    expect(document.querySelector('[data-title]')?.textContent).toBe(
      'Cinderbrand',
    );
    expect(screen.text()?.replace(/\s+/g, ' ').trim()).toBe(
      'War +30 for whoever carries it',
    );
    expect(
      document
        .querySelector('[data-general="Rhovan"]')
        ?.textContent?.replace(/\s+/g, ' '),
    ).toContain('At court');
    expect(screen.asks()).toBe(true);
    expect(screen.offersContinue()).toBe(false);

    screen.choose('Rhovan');
    screen.confirm();

    expect(screen.vassal.stats.war).toBe(80);
    expect(screen.ruler.stats.war).toBe(50);
    expect(screen.shown()).toBe(false);
  });

  it('lets you choose your own heir among your kin, the strongest preselected', () => {
    const screen = setup();
    const beran = makeGeneral({ name: 'Beran', lineage: 'Alderwyn', war: 60 });
    const nemer = makeGeneral({ name: 'Nemer', lineage: 'Alderwyn' });

    screen.mine.enlist(beran);
    screen.mine.enlist(nemer);
    screen.mourn();

    expect(screen.asks()).toBe(true);
    expect(screen.offers('Rhovan')).toBe(false);
    expect(screen.mine.ruler).toBe(screen.ruler);

    screen.choose('Nemer');
    screen.confirm();

    expect(screen.mine.ruler).toBe(nemer);
    expect(screen.myProvince.governor).toBe(nemer);
  });

  it('tells what crowning the selected heir costs the house', () => {
    const screen = setup();
    const beran = makeGeneral({
      name: 'Beran',
      lineage: 'Alderwyn',
      war: 60,
      charisma: 50,
    });
    const nemer = makeGeneral({
      name: 'Nemer',
      lineage: 'Alderwyn',
      charisma: 49,
    });

    screen.mine.enlist(beran);
    screen.mine.enlist(nemer);
    screen.mourn();

    expect(screen.outcome()).toBe(
      'With Beran on the throne, the house keeps Fame 100 and rules from 1: Lorraine',
    );

    screen.choose('Nemer');

    expect(screen.outcome()).toBe(
      "With Nemer on the throne, the house's Fame falls to 50, and it rules from 1: Lorraine",
    );
  });

  it('queues a displaced general’s offer until the prisoner dialog closes', () => {
    const screen = setup();
    const first = makeGeneral({ name: 'Halric', defectionClass: 0 });
    const second = makeGeneral({ name: 'Marven', defectionClass: 3 });
    screen.theirs.enlist(makeGeneral());
    screen.theirs.enlist(makeGeneral());

    screen.world.wanderers.resettle([first, second]);
    screen.events.publish(new CaptiveDialogToggledEvent(true));
    screen.events.publish(
      new VassalOfferedEvent(screen.world.wanderers.offer!),
    );

    expect(screen.shown()).toBe(false);
    screen.events.publish(new CaptiveDialogToggledEvent(false));

    expect(screen.text()).toBe('Halric offers to join your court');
    const firstRequest = screen.detail();
    screen.reject();

    expect(screen.theirs.members).toContain(first);
    expect(screen.text()).toBe('Marven offers to join your court');
    expect(screen.detail()).not.toBe(firstRequest);
    screen.confirm();

    expect(screen.mine.members).toContain(second);
    expect(screen.world.campaign.canProgress).toBe(true);
    expect(screen.shown()).toBe(false);
  });

  it('tells you what a rival did to your land, in its words', () => {
    const screen = setup();

    screen.events.publish(
      new MissionReportedEvent(screen.theirProvince, {
        kind: 'plunder',
        target: screen.myProvince,
        loot: Resources.from({ gold: 40, food: 0 }),
      }),
    );

    expect(screen.eyebrow()?.replace(/\s+/g, ' ')).toBe(
      'Plunder · 1: Lorraine',
    );
    expect(screen.text()).toBe('Agents from Fitzroy looted the stores');
    expect(screen.change()).toBe('\u221240');
  });

  it('names the house and its ruler when an alliance is offered', () => {
    const screen = setup();

    screen.events.publish(
      new AllianceOfferedEvent(screen.theirProvince, screen.theirs),
    );

    expect(screen.eyebrow()).toBe(`Alliance · ${screen.theirs.name}`);
    expect(screen.text()).toBe(
      `${screen.theirs.ruler.name} proposes an alliance`,
    );
  });

  it('keeps quiet about what rivals do to each other', () => {
    const screen = setup();
    const other = makeProvince({
      number: 3,
      family: makeFamily({ name: 'Stormmere' }),
    });

    screen.events.publish(
      new MissionReportedEvent(screen.theirProvince, {
        kind: 'plunder',
        target: other,
        loot: undefined,
      }),
    );

    expect(screen.shown()).toBe(false);
  });

  it('forms an alliance a rival offers once you accept, then lets the month go on', () => {
    const screen = setup();
    const ended: TurnEndedEvent[] = [];

    screen.events.subscribe(TurnEndedEvent, (event) => ended.push(event));
    screen.events.publish(
      new AllianceOfferedEvent(screen.theirProvince, screen.theirs),
    );
    screen.confirm();

    expect(screen.mine.ally).toBe(screen.theirs);
    expect(ended).toHaveLength(1);
  });
});
