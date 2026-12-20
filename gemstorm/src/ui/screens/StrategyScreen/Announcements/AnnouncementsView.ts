import { html, nothing, render, type TemplateResult } from 'lit-html';

import allyIconUrl from '@/assets/icons/ally.webp';
import diplomacyIconUrl from '@/assets/icons/diplomacy.webp';
import domesticIconUrl from '@/assets/icons/domestic.webp';
import foodIconUrl from '@/assets/icons/food.webp';
import goldIconUrl from '@/assets/icons/gold.webp';
import militaryIconUrl from '@/assets/icons/military.webp';
import negotiateIconUrl from '@/assets/icons/negotiate.webp';
import plunderIconUrl from '@/assets/icons/plunder.webp';
import sabotageIconUrl from '@/assets/icons/sabotage.webp';
import type { CharacteristicsKey } from '@/core/domain/Characteristics';
import { Coronation } from '@/core/domain/Coronation';
import type { Disbanding } from '@/core/domain/Disbanding';
import type { Family } from '@/core/domain/Family';
import type { General } from '@/core/domain/General';
import type { Province } from '@/core/domain/Province';
import type { Incident } from '@/core/domain/province-events/Incident';
import type { World } from '@/core/domain/World';
import type { AllianceOfferedEvent } from '@/core/events/AllianceOfferedEvent';
import type { ArtifactFoundEvent } from '@/core/events/ArtifactFoundEvent';
import type { CaptiveJudgedEvent } from '@/core/events/CaptiveJudgedEvent';
import type { GeneralDiedEvent } from '@/core/events/GeneralDiedEvent';
import type {
  MissionOutcome,
  MissionReportedEvent,
} from '@/core/events/MissionReportedEvent';
import type {
  SuccessionCause,
  SuccessionReportedEvent,
} from '@/core/events/SuccessionReportedEvent';
import type { UnitDesertedEvent } from '@/core/events/UnitDesertedEvent';
import type { VassalOfferedEvent } from '@/core/events/VassalOfferedEvent';
import type { ChildrenViews } from '@/lib/Control';
import type { EventBus } from '@/lib/EventBus';
import { View } from '@/lib/View';
import { getFamilyCrestUrl } from '@/ui/common/art/getFamilyCrestUrl';
import { getFifthUnitPortraitUrl } from '@/ui/common/art/getFifthUnitPortraitUrl';
import { getGeneralPortraitUrl } from '@/ui/common/art/getGeneralPortraitUrl';
import { getPublicAssetUrl } from '@/ui/common/art/getPublicAssetUrl';
import type { GeneralPickerControl } from '@/ui/common/GeneralPicker/GeneralPickerControl';
import { localization } from '@/ui/common/i18n/i18n';

import { AnnouncementDismissedEvent } from './AnnouncementDismissedEvent';
import { ChoiceConfirmedEvent } from './ChoiceConfirmedEvent';
import { ChoiceDeclinedEvent } from './ChoiceDeclinedEvent';
import { IncidentClosedEvent } from './IncidentClosedEvent';
import { IncidentShownEvent } from './IncidentShownEvent';

import styles from './Announcements.module.scss';

interface Choice {
  readonly action: string;
  readonly decline?: string | undefined;
}

type EmblemKind = 'portrait' | 'crest' | 'icon';

type MissionName = 'alliance' | 'negotiation' | 'sabotage' | 'plunder';

type Header = Pick<Announcement, 'eyebrow' | 'emblem'>;

const MISSION_ICONS: Record<MissionName, string> = {
  alliance: allyIconUrl,
  negotiation: negotiateIconUrl,
  sabotage: sabotageIconUrl,
  plunder: plunderIconUrl,
};

const CHARACTERISTIC_ICONS: Record<CharacteristicsKey, string> = {
  war: militaryIconUrl,
  intelligence: domesticIconUrl,
  charisma: diplomacyIconUrl,
};

interface Emblem {
  readonly url: string;
  readonly kind: EmblemKind;
}

interface Change {
  readonly gold: number;
  readonly food: number;
}

interface Announcement {
  readonly kicker?: string;
  readonly title?: string;
  readonly isFramed?: boolean;
  readonly location?: string;
  readonly isIllustrated?: boolean;
  readonly eyebrow?: string | undefined;
  readonly text: string | TemplateResult;
  readonly emblem?: Emblem | undefined;
  readonly change?: Change | undefined;
  readonly detail?: string | undefined;
  readonly prompt?: string | undefined;
}

const MINUS = '\u2212';

const SENTENCE_BREAK = '. ';

export interface AnnouncementsContext {
  readonly world: World;
  readonly events: EventBus;
}

export type AnnouncementsControls = {
  readonly recipient: GeneralPickerControl;
};

export type AnnouncementsViews = ChildrenViews<AnnouncementsControls>;

export class AnnouncementsView extends View<
  AnnouncementsContext,
  AnnouncementsViews
> {
  protected readonly rootClass = styles.root!;

  public get template(): TemplateResult {
    return html`
      <div class="${styles.root} ${styles.hidden}" data-overlay
        role="dialog" aria-modal="true" aria-labelledby="announcement-text">
        <p class=${styles.kicker} data-kicker hidden></p>
        <h2 class=${styles.title} data-title hidden></h2>
        <p class=${styles.location} data-location hidden></p>
        <figure class=${styles.scroll}>
          <img class=${styles.icon} data-icon alt="" />
          <div>
            <p class=${styles.eyebrow} data-eyebrow hidden></p>
            <figcaption id="announcement-text" class=${styles.text} data-text></figcaption>
            <p class=${styles.change} data-change hidden></p>
            <p class=${styles.detail} data-detail></p>
          </div>
        </figure>
        <div class="${styles.recipient} ${styles.hidden}" data-picker>
          <p class=${styles.prompt} data-prompt></p>
          ${this.views.recipient.template}
          <p class=${styles.outcome} data-outcome hidden></p>
        </div>
        <div class="${styles.ask} ${styles.hidden}" data-ask>
          <button
            class=${styles.action}
            type="button"
            data-decline
            @click=${() => this.publish(new ChoiceDeclinedEvent())}
          ></button>
          <button
            class=${styles.action}
            type="button"
            data-choose
            @click=${() => this.publish(new ChoiceConfirmedEvent())}
          ></button>
        </div>
        <footer class=${styles.footer} data-footer>
          <span class=${styles.pending} data-pending></span>
          <button
            class=${styles.action}
            type="button"
            data-continue
            @click=${() => this.publish(new AnnouncementDismissedEvent())}
          >
            ${localization.text.common.continue}
          </button>
        </footer>
      </div>
    `;
  }

  public showIncident(incident: Incident, pending: number): void {
    this.tell(this.describeIncident(incident), pending);
    this.publish(new IncidentShownEvent(incident.province));
  }
  public showDesertion(event: UnitDesertedEvent, pending: number): void {
    const { unit, province, reason } = event;
    const describe = localization.text.reports.announcements.desertion[reason];

    this.tell(
      {
        text: describe(
          localization.name(unit.name),
          localization.name(province.name),
        ),
        emblem: this.portrait(getFifthUnitPortraitUrl(unit)),
      },
      pending,
    );
  }

  public showFind(event: ArtifactFoundEvent, pending: number): void {
    const { foundIn, artifact } = event;
    const { reports } = localization.text;
    const messages = reports.announcements.artifact;

    this.ask(
      {
        kicker: messages.kicker,
        title: localization.name(artifact.name),
        isFramed: true,
        emblem: {
          url: CHARACTERISTIC_ICONS[artifact.characteristic],
          kind: 'icon',
        },
        text: html`${reports.characteristics[artifact.characteristic]}
          <b class=${styles.bonus}>+${artifact.bonus}</b> ${messages.forCarrier}`,
        detail: messages.from(localization.province(foundIn)),
        prompt: messages.carry,
      },
      { action: messages.give },
      pending,
    );
  }

  public showMission(event: MissionReportedEvent, pending: number): void {
    const actor = event.province.family;
    const name = actor ? localization.name(actor.name) : '';

    this.tell(
      actor?.isEqual(this.context.world.player)
        ? this.describeMission(event.outcome, name)
        : this.describeRivalMission(event.outcome, name, actor),
      pending,
    );
  }

  public showVerdict(event: CaptiveJudgedEvent, pending: number): void {
    const { captive, outcome } = event;
    const describe = localization.text.reports.announcements.verdict[outcome];

    this.tell(
      {
        text: describe(
          localization.name(captive.captor.name),
          localization.name(captive.general.name),
        ),
        emblem: this.portrait(getGeneralPortraitUrl(captive.general)),
      },
      pending,
    );
  }

  public askForAlliance(event: AllianceOfferedEvent, pending: number): void {
    const { proposer } = event;
    const messages = localization.text.reports.announcements;

    this.ask(
      {
        eyebrow: this.missionEyebrow(
          'alliance',
          localization.name(proposer.name),
        ),
        text: messages.proposesAlliance(localization.name(proposer.ruler.name)),
        emblem: this.crest(proposer),
      },
      { action: messages.accept, decline: messages.decline },
      pending,
    );
  }

  public showDeath(event: GeneralDiedEvent, pending: number): void {
    const { general, family } = event;

    this.tell(
      {
        eyebrow: family ? localization.name(family.name) : undefined,
        text: localization.text.reports.announcements.diedOfOldAge(
          localization.name(general.name),
        ),
        emblem: this.portrait(getGeneralPortraitUrl(general)),
      },
      pending,
    );
  }

  public askForVassal(event: VassalOfferedEvent, pending: number): void {
    const { general } = event.offer;
    const messages = localization.text.reports.announcements;

    this.ask(
      {
        text: messages.offersToJoin(localization.name(general.name)),
        detail: messages.vassalRequests[general.defectionClass],
        emblem: this.portrait(getGeneralPortraitUrl(general)),
      },
      { action: messages.accept, decline: messages.reject },
      pending,
    );
  }

  public showSuccession(event: SuccessionReportedEvent, pending: number): void {
    const { outcome, cause } = event;
    const sentences = [
      this.describeDeparture(outcome, cause),
      ...this.describeAftermath(outcome),
    ];

    this.tell(
      {
        text: sentences.join(SENTENCE_BREAK),
        emblem: this.crest(outcome.family),
      },
      pending,
    );
  }

  public askForHeir(event: SuccessionReportedEvent, pending: number): void {
    const { outcome, cause } = event;
    const { reports } = localization.text;
    const messages = reports.announcements.succession;
    const ruler = localization.name(outcome.deposed.name);

    this.ask(
      {
        kicker: messages.kicker(localization.name(outcome.family.name)),
        title: messages.title,
        location:
          cause === 'death' ? messages.died(ruler) : messages.banished(ruler),
        isFramed: true,
        text:
          outcome instanceof Coronation
            ? messages.rule(
                reports.family.charisma,
                outcome.requiredCharisma,
                outcome.deposedFame,
              )
            : '',
      },
      { action: reports.announcements.crown },
      pending,
    );
  }

  public showHeirOutcome(coronation: Coronation, heir: General): void {
    const messages = localization.text.reports.announcements.succession;
    const home = coronation.getHome(heir);
    const name = localization.name(heir.name);
    const capital = home ? localization.province(home) : '';
    const fame = coronation.getInheritedFame(heir);
    const keepsFame = coronation.keepsFame(heir);

    this.outcome.textContent = keepsFame
      ? messages.keeps(name, fame, capital)
      : messages.halves(name, fame, capital);
    this.outcome.classList.toggle(styles.costly!, !keepsFame);
    this.outcome.hidden = false;
  }

  public hide(): void {
    this.element.classList.add(styles.hidden!);
    this.closeIncident();
  }

  private closeIncident(): void {
    if (this.element.classList.contains(styles.illustrated!)) {
      this.element.classList.remove(styles.illustrated!);
      this.publish(new IncidentClosedEvent());
    }
  }

  private describeIncident(incident: Incident): Announcement {
    const { definition } = incident;
    const messages = localization.text.reports.announcements;
    const recruitsNerith =
      definition.kind === 'good' && definition.effect.kind === 'nerith';
    const detail = recruitsNerith ? messages.nerithDetail : '';
    const lord = incident.recipient
      ? localization.name(incident.recipient)
      : messages.theLord;
    const event = localization.event(definition.id);
    const text = incident.monster
      ? messages.rampage(localization.name(incident.monster))
      : (event?.description ?? '').replace('{lord}', lord);
    const house = incident.family
      ? localization.name(incident.family.name)
      : localization.text.common.neutral;

    return {
      title: messages.incidentTitle(
        localization.name(incident.province.name),
        event?.name ?? '',
      ),
      location: messages.incidentLocation(
        house,
        localization.date(incident.date),
      ),
      text,
      detail,
      emblem: this.portrait(
        getPublicAssetUrl(`events/${definition.image}.webp`),
      ),
      isIllustrated: true,
    };
  }

  private portrait(url: string): Emblem {
    return { url, kind: 'portrait' };
  }

  private crest(family: Family): Emblem {
    return { url: getFamilyCrestUrl(family), kind: 'crest' };
  }

  private describeDeparture(
    outcome: Coronation | Disbanding,
    cause: SuccessionCause,
  ): string {
    const { deposed, family } = outcome;
    const messages = localization.text.reports.announcements;
    const ruler = localization.name(deposed.name);
    const house = localization.name(family.name);

    return cause === 'death'
      ? messages.rulerDied(ruler, house)
      : messages.rulerBanished(ruler, house);
  }

  private describeAftermath(outcome: Coronation | Disbanding): string[] {
    return outcome instanceof Coronation
      ? [this.describeAccession(outcome)]
      : this.describeDisbanding(outcome);
  }

  private describeAccession(coronation: Coronation): string {
    return localization.text.reports.announcements.takesThrone(
      localization.name(coronation.heir?.name ?? ''),
    );
  }

  private describeDisbanding(disbanding: Disbanding): string[] {
    const messages = localization.text.reports.announcements;

    return disbanding.family.isEqual(this.context.world.player)
      ? [messages.yourHouseIsNoMore]
      : this.describeLegacy(disbanding);
  }

  private describeLegacy(disbanding: Disbanding): string[] {
    const { family, breakaways, inheritances } = disbanding;
    const messages = localization.text.reports.announcements;
    const rulers = breakaways.map((breakaway) =>
      messages.breakawayRules(
        localization.name(breakaway.ruler.name),
        localization.name(breakaway.homeProvince.name),
        localization.name(breakaway.name),
      ),
    );
    const passing = inheritances.map(({ family: recipient, gem }) =>
      messages.gemPasses(
        localization.name(gem.name),
        localization.name(recipient.name),
      ),
    );

    return [
      messages.noHeir(localization.name(family.name)),
      ...rulers,
      ...passing,
    ];
  }

  private describeMission(outcome: MissionOutcome, you: string): Announcement {
    const messages = localization.text.reports.announcements;

    switch (outcome.kind) {
      case 'alliance': {
        const house = localization.name(outcome.family.name);

        return {
          ...this.aboutHouse('alliance', outcome.family),
          text: outcome.accepted
            ? messages.allianceAccepted(house, you)
            : messages.allianceRefused(house),
        };
      }
      case 'break':
        return {
          ...this.aboutHouse('alliance', outcome.family),
          text: messages.allianceBroken(localization.name(outcome.family.name)),
        };
      case 'defection':
        return {
          eyebrow: this.missionEyebrow(
            'negotiation',
            localization.name(outcome.family.name),
          ),
          text: this.describeDefection(outcome, you),
          emblem: this.portrait(getGeneralPortraitUrl(outcome.general)),
        };
      case 'surrender':
        return {
          ...this.aboutHouse('negotiation', outcome.family),
          text: this.describeSurrender(outcome, you),
        };
      case 'sabotage':
        return {
          ...this.aboutProvince('sabotage', outcome.target),
          text: outcome.damage
            ? messages.sabotage[outcome.damage]
            : messages.sabotageFailed,
        };
      case 'plunder': {
        const { loot } = outcome;

        return {
          ...this.aboutProvince('plunder', outcome.target),
          text: loot ? messages.plundered : messages.plunderFailed,
          change: loot ? { gold: loot.gold, food: loot.food } : undefined,
        };
      }
    }
  }

  private describeRivalMission(
    outcome: MissionOutcome,
    rival: string,
    house: Family | undefined,
  ): Announcement {
    const messages = localization.text.reports.announcements;

    switch (outcome.kind) {
      case 'surrender':
        return {
          ...this.aboutRival('negotiation', rival, house),
          text: this.describeSurrender(outcome, rival),
        };
      case 'break':
        return {
          ...this.aboutRival('alliance', rival, house),
          text: messages.rivalBrokeAlliance(rival),
        };
      case 'defection':
        return {
          eyebrow: this.missionEyebrow('negotiation', rival),
          text: this.describeLoss(outcome, rival),
          emblem: this.portrait(getGeneralPortraitUrl(outcome.general)),
        };
      case 'sabotage':
        return {
          ...this.aboutRival(
            'sabotage',
            localization.province(outcome.target),
            house,
          ),
          text: outcome.damage
            ? messages.rivalSabotage[outcome.damage](rival)
            : messages.rivalAgentsCaught(rival),
        };
      case 'plunder': {
        const { loot } = outcome;

        return {
          ...this.aboutRival(
            'plunder',
            localization.province(outcome.target),
            house,
          ),
          text: loot
            ? messages.rivalPlundered(rival)
            : messages.rivalAgentsCaught(rival),
          change: loot ? { gold: -loot.gold, food: -loot.food } : undefined,
        };
      }
      default:
        return { text: '' };
    }
  }

  private aboutHouse(mission: MissionName, family: Family): Header {
    return {
      eyebrow: this.missionEyebrow(mission, localization.name(family.name)),
      emblem: this.crest(family),
    };
  }

  private aboutProvince(mission: MissionName, province: Province): Header {
    const { family } = province;

    return {
      eyebrow: this.missionEyebrow(mission, localization.province(province)),
      emblem: family
        ? this.crest(family)
        : { url: MISSION_ICONS[mission], kind: 'icon' },
    };
  }

  private aboutRival(
    mission: MissionName,
    subject: string,
    house: Family | undefined,
  ): Header {
    return {
      eyebrow: this.missionEyebrow(mission, subject),
      emblem: house ? this.crest(house) : undefined,
    };
  }

  private missionEyebrow(mission: MissionName, subject: string): string {
    const { missions } = localization.text.reports.announcements;

    return missions.eyebrow(missions[mission], subject);
  }

  private describeLoss(
    outcome: Extract<MissionOutcome, { kind: 'defection' }>,
    rival: string,
  ): string {
    const { general, province, persuaded } = outcome;
    const messages = localization.text.reports.announcements;
    const name = localization.name(general.name);
    const defection = province
      ? messages.defectedToRivalWithProvince(
          name,
          rival,
          localization.name(province.name),
        )
      : messages.defectedToRival(name, rival);

    return persuaded ? defection : messages.turnedAwayEnvoys(name, rival);
  }

  private describeDefection(
    outcome: Extract<MissionOutcome, { kind: 'defection' }>,
    you: string,
  ): string {
    const { general, family, province, persuaded } = outcome;
    const messages = localization.text.reports.announcements;
    const name = localization.name(general.name);
    const house = localization.name(family.name);
    const defection = province
      ? messages.defectedWithProvince(
          name,
          house,
          you,
          localization.name(province.name),
        )
      : messages.defected(name, house, you);

    return persuaded ? defection : messages.staysLoyal(name, house);
  }

  private describeSurrender(
    outcome: Extract<MissionOutcome, { kind: 'surrender' }>,
    you: string,
  ): string {
    const { family, gems, yielded } = outcome;
    const messages = localization.text.reports.announcements;
    const house = localization.name(family.name);
    const surrender = gems.length
      ? messages.yieldsGems(
          house,
          gems.map((gem) => localization.name(gem.name)),
          you,
        )
      : messages.yields(house, you);

    return yielded ? surrender : messages.refusesSurrender(house);
  }

  private showAnnouncement(announcement: Announcement, pending: number): void {
    const isIllustrated = announcement.isIllustrated ?? false;

    if (!isIllustrated) {
      this.closeIncident();
    }

    this.element.classList.toggle(styles.illustrated!, isIllustrated);
    this.scroll.classList.toggle(
      styles.framed!,
      announcement.isFramed ?? false,
    );
    this.showLine(this.kicker, announcement.kicker);
    this.showLine(this.title, announcement.title);
    this.showLine(this.location, announcement.location);
    this.showLine(this.eyebrow, announcement.eyebrow);
    render(announcement.text, this.text);
    this.showChange(announcement.change);
    this.showLine(this.detail, announcement.detail);
    this.showLine(this.prompt, announcement.prompt);
    this.outcome.hidden = true;
    this.showEmblem(announcement.emblem);
    this.pending.textContent =
      !isIllustrated && pending > 0
        ? localization.text.reports.announcements.pending(pending)
        : '';
    this.element.classList.remove(styles.hidden!);
  }

  private showLine(line: HTMLElement, text: string | undefined): void {
    line.textContent = text ?? '';
    line.hidden = !text;
  }

  private showEmblem(emblem: Emblem | undefined): void {
    this.icon.classList.toggle(styles.hidden!, emblem === undefined);
    this.icon.classList.toggle(
      styles.crest!,
      emblem !== undefined && emblem.kind !== 'portrait',
    );

    if (emblem !== undefined) {
      this.icon.src = emblem.url;
    }
  }

  private showChange(change: Change | undefined): void {
    this.change.hidden = change === undefined;
    render(change ? this.renderChange(change) : nothing, this.change);
  }

  private renderChange(change: Change): TemplateResult {
    const { stats } = localization.text.commands;

    return html`
      ${this.renderAmount(goldIconUrl, stats.gold, change.gold)}
      ${this.renderAmount(foodIconUrl, stats.food, change.food)}
    `;
  }

  private renderAmount(
    icon: string,
    label: string,
    amount: number,
  ): TemplateResult | typeof nothing {
    const sign = amount > 0 ? '+' : MINUS;

    return amount === 0
      ? nothing
      : html`
          <span
            class="${styles.amount} ${amount > 0 ? styles.gain : styles.loss}"
          >
            <img class=${styles.amountIcon} src=${icon} alt=${label} />
            ${sign}${Math.abs(amount)}
          </span>
        `;
  }

  private tell(announcement: Announcement, pending: number): void {
    this.showAnnouncement(announcement, pending);
    this.showChoice(undefined);
    this.continueButton.focus();
  }

  private ask(
    announcement: Announcement,
    choice: Choice,
    pending: number,
  ): void {
    this.showAnnouncement(announcement, pending);
    this.showChoice(choice);
    this.chooseButton.focus();
  }

  private showChoice(choice: Choice | undefined): void {
    const decline = choice?.decline;

    const isPicking = choice !== undefined && decline === undefined;

    this.choice.classList.toggle(styles.hidden!, !choice);
    this.continueButton.classList.toggle(styles.hidden!, !!choice);
    this.footer.classList.toggle(
      styles.hidden!,
      !!choice && !this.pending.textContent,
    );
    this.picker.classList.toggle(styles.hidden!, !isPicking);
    this.declineButton.classList.toggle(styles.hidden!, decline === undefined);
    this.chooseButton.textContent = choice?.action ?? '';
    this.declineButton.textContent = decline ?? '';
  }

  private get icon(): HTMLImageElement {
    return this.element.querySelector<HTMLImageElement>('[data-icon]')!;
  }

  private get title(): HTMLElement {
    return this.element.querySelector<HTMLElement>('[data-title]')!;
  }

  private get location(): HTMLElement {
    return this.element.querySelector<HTMLElement>('[data-location]')!;
  }

  private get eyebrow(): HTMLElement {
    return this.element.querySelector<HTMLElement>('[data-eyebrow]')!;
  }

  private get change(): HTMLElement {
    return this.element.querySelector<HTMLElement>('[data-change]')!;
  }

  private get text(): HTMLElement {
    return this.element.querySelector<HTMLElement>('[data-text]')!;
  }

  private get detail(): HTMLElement {
    return this.element.querySelector<HTMLElement>('[data-detail]')!;
  }

  private get kicker(): HTMLElement {
    return this.element.querySelector<HTMLElement>('[data-kicker]')!;
  }

  private get scroll(): HTMLElement {
    return this.element.querySelector<HTMLElement>('figure')!;
  }

  private get outcome(): HTMLElement {
    return this.element.querySelector<HTMLElement>('[data-outcome]')!;
  }

  private get prompt(): HTMLElement {
    return this.element.querySelector<HTMLElement>('[data-prompt]')!;
  }

  private get footer(): HTMLElement {
    return this.element.querySelector<HTMLElement>('[data-footer]')!;
  }

  private get pending(): HTMLElement {
    return this.element.querySelector<HTMLElement>('[data-pending]')!;
  }

  private get choice(): HTMLElement {
    return this.element.querySelector<HTMLElement>('[data-ask]')!;
  }

  private get picker(): HTMLElement {
    return this.element.querySelector<HTMLElement>('[data-picker]')!;
  }

  private get declineButton(): HTMLButtonElement {
    return this.element.querySelector<HTMLButtonElement>('[data-decline]')!;
  }

  private get chooseButton(): HTMLButtonElement {
    return this.element.querySelector<HTMLButtonElement>('[data-choose]')!;
  }

  private get continueButton(): HTMLButtonElement {
    return this.element.querySelector<HTMLButtonElement>('[data-continue]')!;
  }
}
