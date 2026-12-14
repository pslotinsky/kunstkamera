import { html, type TemplateResult } from 'lit-html';

import { Coronation } from '@/core/domain/Coronation';
import type { Disbanding } from '@/core/domain/Disbanding';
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
import type { DropdownControl } from '@/ui/common/Dropdown/DropdownControl';
import { localization } from '@/ui/common/i18n/i18n';

import { AnnouncementDismissedEvent } from './AnnouncementDismissedEvent';
import { ChoiceConfirmedEvent } from './ChoiceConfirmedEvent';
import { ChoiceDeclinedEvent } from './ChoiceDeclinedEvent';
import { IncidentClosedEvent } from './IncidentClosedEvent';
import { IncidentShownEvent } from './IncidentShownEvent';

import styles from './Announcements.module.scss';

interface Choice {
  readonly label: string;
  readonly action: string;
  readonly decline?: string | undefined;
}

interface Announcement {
  readonly title?: string;
  readonly location?: string;
  readonly illustrated?: boolean;
  readonly text: string;
  readonly icon?: string | undefined;
  readonly detail?: string | undefined;
}

export interface AnnouncementsContext {
  readonly world: World;
  readonly events: EventBus;
}

export type AnnouncementsControls = {
  readonly recipient: DropdownControl;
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
        <h2 class=${styles.title} data-title hidden></h2>
        <p class=${styles.location} data-location hidden></p>
        <figure class=${styles.scroll}>
          <img class=${styles.icon} data-icon alt="" />
          <div>
            <figcaption id="announcement-text" class=${styles.text} data-text></figcaption>
            <p class=${styles.detail} data-detail></p>
          </div>
        </figure>
        <div class="${styles.ask} ${styles.hidden}" data-ask>
          <span class=${styles.askLabel} data-ask-label></span>
          <div class=${styles.recipient} data-picker>
            ${this.views.recipient.template}
          </div>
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
        <footer class=${styles.footer}>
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

    this.tell(
      {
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
        icon: getPublicAssetUrl(`events/${definition.image}.webp`),
        illustrated: true,
      },
      pending,
    );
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
        icon: getFifthUnitPortraitUrl(unit),
      },
      pending,
    );
  }

  public showFind(event: ArtifactFoundEvent, pending: number): void {
    const { foundIn, artifact } = event;
    const { reports } = localization.text;
    const messages = reports.announcements;

    this.ask(
      {
        text: messages.found(
          localization.name(foundIn.name),
          localization.name(artifact.name),
        ),
        detail: reports.artifactEffect(
          reports.characteristics[artifact.characteristic],
          artifact.bonus,
        ),
      },
      { label: messages.itGoesTo, action: messages.take },
      pending,
    );
  }

  public showMission(event: MissionReportedEvent, pending: number): void {
    const actor = event.province.family;
    const name = actor ? localization.name(actor.name) : '';

    this.tell(
      actor?.isEqual(this.context.world.player)
        ? this.describeMission(event.outcome, name)
        : this.describeRivalMission(event.outcome, name),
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
        icon: getGeneralPortraitUrl(captive.general),
      },
      pending,
    );
  }

  public askForAlliance(event: AllianceOfferedEvent, pending: number): void {
    const { proposer } = event;
    const messages = localization.text.reports.announcements;

    this.ask(
      {
        text: messages.proposesAlliance(
          localization.name(proposer.ruler.name),
          localization.name(proposer.name),
        ),
        icon: getFamilyCrestUrl(proposer),
      },
      { label: '', action: messages.accept, decline: messages.decline },
      pending,
    );
  }

  public showDeath(event: GeneralDiedEvent, pending: number): void {
    const { general } = event;

    this.tell(
      {
        text: localization.text.reports.announcements.diedOfOldAge(
          localization.name(general.name),
        ),
        icon: getGeneralPortraitUrl(general),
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
        icon: getGeneralPortraitUrl(general),
      },
      { label: '', action: messages.accept, decline: messages.reject },
      pending,
    );
  }

  public showSuccession(event: SuccessionReportedEvent, pending: number): void {
    const { outcome, cause } = event;
    const departure = this.describeDeparture(outcome, cause);
    const consequences =
      outcome instanceof Coronation
        ? [
            localization.text.reports.announcements.takesThrone(
              localization.name(outcome.heir?.name ?? ''),
            ),
          ]
        : this.describeDisbanding(outcome);

    this.tell(
      {
        text: [departure, ...consequences].join(' '),
        icon: getFamilyCrestUrl(outcome.family),
      },
      pending,
    );
  }

  public askForHeir(event: SuccessionReportedEvent, pending: number): void {
    const { outcome, cause } = event;
    const messages = localization.text.reports.announcements;

    this.ask(
      {
        text: this.describeDeparture(outcome, cause),
        detail: messages.whoTakesThrone(localization.name(outcome.family.name)),
        icon: getFamilyCrestUrl(outcome.family),
      },
      { label: messages.theHeir, action: messages.crown },
      pending,
    );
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

  private describeDisbanding(disbanding: Disbanding): string[] {
    const { family, breakaways, inheritances } = disbanding;
    const messages = localization.text.reports.announcements;

    if (family.isEqual(this.context.world.player)) {
      return [messages.yourHouseIsNoMore];
    }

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
          text: outcome.accepted
            ? messages.allianceAccepted(house, you)
            : messages.allianceRefused(house),
          icon: getFamilyCrestUrl(outcome.family),
        };
      }
      case 'break':
        return {
          text: messages.allianceBroken(localization.name(outcome.family.name)),
          icon: getFamilyCrestUrl(outcome.family),
        };
      case 'defection':
        return {
          text: this.describeDefection(outcome, you),
          icon: getGeneralPortraitUrl(outcome.general),
        };
      case 'surrender':
        return {
          text: this.describeSurrender(outcome, you),
          icon: getFamilyCrestUrl(outcome.family),
        };
      case 'sabotage': {
        const target = localization.name(outcome.target.name);

        return {
          text: outcome.damage
            ? messages.sabotage[outcome.damage](target)
            : messages.sabotageFailed(target),
        };
      }
      case 'plunder': {
        const target = localization.name(outcome.target.name);

        return {
          text: outcome.loot
            ? messages.plundered(target, outcome.loot.gold, outcome.loot.food)
            : messages.plunderFailed(target),
        };
      }
    }
  }

  private describeRivalMission(
    outcome: MissionOutcome,
    rival: string,
  ): Announcement {
    const messages = localization.text.reports.announcements;

    switch (outcome.kind) {
      case 'surrender':
        return {
          text: this.describeSurrender(outcome, rival),
          icon: getFamilyCrestUrl(outcome.family),
        };
      case 'break':
        return { text: messages.rivalBrokeAlliance(rival) };
      case 'defection':
        return {
          text: this.describeLoss(outcome, rival),
          icon: getGeneralPortraitUrl(outcome.general),
        };
      case 'sabotage': {
        const target = localization.name(outcome.target.name);

        return {
          text: outcome.damage
            ? messages.rivalSabotage[outcome.damage](rival, target)
            : messages.rivalAgentsCaught(rival, target),
        };
      }
      case 'plunder': {
        const target = localization.name(outcome.target.name);

        return {
          text: outcome.loot
            ? messages.rivalPlundered(
                rival,
                target,
                outcome.loot.gold,
                outcome.loot.food,
              )
            : messages.rivalAgentsCaught(rival, target),
        };
      }
      default:
        return { text: '' };
    }
  }

  private describeLoss(
    outcome: Extract<MissionOutcome, { kind: 'defection' }>,
    rival: string,
  ): string {
    const { general, province, persuaded } = outcome;
    const messages = localization.text.reports.announcements;
    const name = localization.name(general.name);

    if (!persuaded) {
      return messages.turnedAwayEnvoys(name, rival);
    }

    return province
      ? messages.defectedToRivalWithProvince(
          name,
          rival,
          localization.name(province.name),
        )
      : messages.defectedToRival(name, rival);
  }

  private describeDefection(
    outcome: Extract<MissionOutcome, { kind: 'defection' }>,
    you: string,
  ): string {
    const { general, family, province, persuaded } = outcome;
    const messages = localization.text.reports.announcements;
    const name = localization.name(general.name);
    const house = localization.name(family.name);

    if (!persuaded) {
      return messages.staysLoyal(name, house);
    }

    return province
      ? messages.defectedWithProvince(
          name,
          house,
          you,
          localization.name(province.name),
        )
      : messages.defected(name, house, you);
  }

  private describeSurrender(
    outcome: Extract<MissionOutcome, { kind: 'surrender' }>,
    you: string,
  ): string {
    const { family, gems, yielded } = outcome;
    const messages = localization.text.reports.announcements;
    const house = localization.name(family.name);

    if (!yielded) {
      return messages.refusesSurrender(house);
    }

    return gems.length
      ? messages.yieldsGems(
          house,
          gems.map((gem) => localization.name(gem.name)),
          you,
        )
      : messages.yields(house, you);
  }

  private showAnnouncement(announcement: Announcement, pending: number): void {
    if (!announcement.illustrated) {
      this.closeIncident();
    }
    this.element.classList.toggle(
      styles.illustrated!,
      announcement.illustrated ?? false,
    );
    const title = this.element.querySelector<HTMLElement>('[data-title]')!;
    const location =
      this.element.querySelector<HTMLElement>('[data-location]')!;

    title.textContent = announcement.title ?? '';
    location.textContent = announcement.location ?? '';
    title.hidden = !announcement.title;
    location.hidden = !announcement.location;
    this.text.textContent = announcement.text;
    this.detail.textContent = announcement.detail ?? '';
    this.detail.hidden = !announcement.detail;
    this.showIcon(announcement.icon);
    this.pending.textContent =
      !announcement.illustrated && pending > 0
        ? localization.text.reports.announcements.pending(pending)
        : '';
    this.element.classList.remove(styles.hidden!);
  }

  private showIcon(icon: string | undefined): void {
    this.icon.classList.toggle(styles.hidden!, icon === undefined);

    if (icon !== undefined) {
      this.icon.src = icon;
    }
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

    this.choice.classList.toggle(styles.hidden!, !choice);
    this.continueButton.classList.toggle(styles.hidden!, !!choice);
    this.picker.classList.toggle(styles.hidden!, decline !== undefined);
    this.declineButton.classList.toggle(styles.hidden!, decline === undefined);
    this.askLabel.textContent = choice?.label ?? '';
    this.chooseButton.textContent = choice?.action ?? '';
    this.declineButton.textContent = decline ?? '';
  }

  private get icon(): HTMLImageElement {
    return this.element.querySelector<HTMLImageElement>('[data-icon]')!;
  }

  private get text(): HTMLElement {
    return this.element.querySelector<HTMLElement>('[data-text]')!;
  }

  private get detail(): HTMLElement {
    return this.element.querySelector<HTMLElement>('[data-detail]')!;
  }

  private get pending(): HTMLElement {
    return this.element.querySelector<HTMLElement>('[data-pending]')!;
  }

  private get choice(): HTMLElement {
    return this.element.querySelector<HTMLElement>('[data-ask]')!;
  }

  private get askLabel(): HTMLElement {
    return this.element.querySelector<HTMLElement>('[data-ask-label]')!;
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
