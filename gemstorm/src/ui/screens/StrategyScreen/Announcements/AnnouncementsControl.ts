import { CommandExecutor } from '@/core/CommandExecutor';
import { AllianceAnswerCommand } from '@/core/commands/AllianceAnswerCommand';
import { AnswerVassalOfferCommand } from '@/core/commands/AnswerVassalOfferCommand';
import { CrownCommand } from '@/core/commands/CrownCommand';
import { GrantArtifactCommand } from '@/core/commands/GrantArtifactCommand';
import { Coronation } from '@/core/domain/Coronation';
import type { General } from '@/core/domain/General';
import { AllianceOfferedEvent } from '@/core/events/AllianceOfferedEvent';
import { ArtifactFoundEvent } from '@/core/events/ArtifactFoundEvent';
import { BattleReportedEvent } from '@/core/events/BattleReportedEvent';
import { CaptiveJudgedEvent } from '@/core/events/CaptiveJudgedEvent';
import { GeneralDiedEvent } from '@/core/events/GeneralDiedEvent';
import { IncidentReportedEvent } from '@/core/events/IncidentReportedEvent';
import { MissionReportedEvent } from '@/core/events/MissionReportedEvent';
import { SearchReportedEvent } from '@/core/events/SearchReportedEvent';
import { SuccessionReportedEvent } from '@/core/events/SuccessionReportedEvent';
import { TurnEndedEvent } from '@/core/events/TurnEndedEvent';
import { UnitDesertedEvent } from '@/core/events/UnitDesertedEvent';
import { VassalOfferedEvent } from '@/core/events/VassalOfferedEvent';
import { TurnHold } from '@/core/TurnHold';
import { Control } from '@/lib/Control';
import type { EventClass } from '@/lib/EventBus';
import { GeneralPickerControl } from '@/ui/common/GeneralPicker/GeneralPickerControl';
import type { GeneralStat } from '@/ui/common/GeneralPicker/GeneralPickerView';
import { localization } from '@/ui/common/i18n/i18n';
import { BattleReportClosedEvent } from '@/ui/screens/StrategyScreen/BattleReport/BattleReportClosedEvent';
import { CaptiveDialogToggledEvent } from '@/ui/screens/StrategyScreen/CaptiveDialog/CaptiveDialogToggledEvent';
import { SearchReportClosedEvent } from '@/ui/screens/StrategyScreen/SearchReport/SearchReportClosedEvent';

import { AnnouncementDismissedEvent } from './AnnouncementDismissedEvent';
import {
  type AnnouncementsContext,
  type AnnouncementsControls,
  AnnouncementsView,
} from './AnnouncementsView';
import { ChoiceConfirmedEvent } from './ChoiceConfirmedEvent';
import { ChoiceDeclinedEvent } from './ChoiceDeclinedEvent';

type Announced =
  | IncidentReportedEvent
  | UnitDesertedEvent
  | ArtifactFoundEvent
  | MissionReportedEvent
  | GeneralDiedEvent
  | SuccessionReportedEvent
  | CaptiveJudgedEvent
  | VassalOfferedEvent
  | AllianceOfferedEvent;

export class AnnouncementsControl extends Control<
  AnnouncementsView,
  AnnouncementsControls
> {
  private readonly executor: CommandExecutor;
  private readonly grantArtifact: GrantArtifactCommand;
  private readonly crown: CrownCommand;
  private readonly answerAlliance: AllianceAnswerCommand;
  private readonly answerVassal: AnswerVassalOfferCommand;
  private readonly turnHold: TurnHold;
  private readonly queue: Announced[] = [];
  private reporting = false;
  private judgingCaptive = false;

  public constructor(context: AnnouncementsContext) {
    super(AnnouncementsView, context, {
      recipient: new GeneralPickerControl({ name: 'recipient' }),
    });
    this.executor = new CommandExecutor(context);
    this.grantArtifact = new GrantArtifactCommand(context);
    this.crown = new CrownCommand(context);
    this.answerAlliance = new AllianceAnswerCommand(context);
    this.answerVassal = new AnswerVassalOfferCommand(context);
    this.turnHold = new TurnHold(context.events);
  }

  protected override onMount(): void {
    this.onWorldEvent(IncidentReportedEvent, (event) => this.announce(event));
    this.onWorldEvent(UnitDesertedEvent, (event) => this.announce(event));
    this.onWorldEvent(ArtifactFoundEvent, (event) => this.announce(event));
    this.onWorldEvent(MissionReportedEvent, (event) => this.announce(event));
    this.onWorldEvent(GeneralDiedEvent, (event) => this.announce(event));
    this.onWorldEvent(SuccessionReportedEvent, (event) => this.announce(event));
    this.onWorldEvent(CaptiveJudgedEvent, (event) => this.announce(event));
    this.onWorldEvent(AllianceOfferedEvent, (event) => this.announce(event));
    this.onWorldEvent(VassalOfferedEvent, (event) => this.announce(event));
    this.controls.recipient.onChange(() => this.showHeirOutcome());
    this.onWorldEvent(SearchReportedEvent, () => this.holdForReport(true));
    this.onWorldEvent(SearchReportClosedEvent, () => this.holdForReport(false));
    this.onWorldEvent(BattleReportedEvent, () => this.holdForReport(true));
    this.onWorldEvent(BattleReportClosedEvent, () => this.holdForReport(false));
    this.onWorldEvent(CaptiveDialogToggledEvent, ({ isOpen }) => {
      this.judgingCaptive = isOpen;
      this.refresh();
    });
    this.subscribe(AnnouncementDismissedEvent, () => this.dismiss());
    this.subscribe(ChoiceConfirmedEvent, () => this.confirmChoice());
    this.subscribe(ChoiceDeclinedEvent, () => this.answerOffer(false));
  }

  private onWorldEvent<EventType extends object>(
    eventClass: EventClass<EventType>,
    handler: (event: EventType) => void,
  ): void {
    this.context.events.subscribe(eventClass, handler, this.signal);
  }

  private announce(event: Announced): void {
    if (this.isNews(event)) {
      this.queue.push(event);
      this.refresh();
    }
  }

  private isNews(event: Announced): boolean {
    return (
      this.isHouseAffair(event) ||
      this.isNotableIncident(event) ||
      this.isOwnDeath(event) ||
      this.isOwnLordJudged(event) ||
      this.isOnOwnLand(event)
    );
  }

  private isHouseAffair(event: Announced): boolean {
    return (
      event instanceof SuccessionReportedEvent ||
      event instanceof AllianceOfferedEvent ||
      event instanceof VassalOfferedEvent
    );
  }

  private isNotableIncident(event: Announced): boolean {
    const { player } = this.context.world;

    return (
      event instanceof IncidentReportedEvent &&
      ((event.incident.family?.isEqual(player) ?? false) ||
        event.incident.definition.kind === 'disaster')
    );
  }

  private isOwnDeath(event: Announced): boolean {
    const { player } = this.context.world;

    return (
      event instanceof GeneralDiedEvent &&
      (event.family?.isEqual(player) ?? false)
    );
  }

  private isOwnLordJudged(event: Announced): boolean {
    const { player } = this.context.world;

    return (
      event instanceof CaptiveJudgedEvent &&
      event.captive.belongsTo(player) &&
      !event.captive.isHeldBy(player)
    );
  }

  private isOnOwnLand(event: Announced): boolean {
    const { player } = this.context.world;
    const happensInProvince =
      event instanceof UnitDesertedEvent ||
      event instanceof ArtifactFoundEvent ||
      event instanceof MissionReportedEvent;

    return (
      happensInProvince &&
      (event.province.belongsTo(player) ||
        (event instanceof MissionReportedEvent && this.isAimedAtPlayer(event)))
    );
  }

  private isAimedAtPlayer(event: MissionReportedEvent): boolean {
    const { outcome } = event;
    const { player } = this.context.world;

    switch (outcome.kind) {
      case 'sabotage':
      case 'plunder':
        return outcome.target.belongsTo(player);
      case 'defection':
      case 'surrender':
      case 'break':
        return outcome.family.isEqual(player);
      default:
        return false;
    }
  }

  private confirmChoice(): void {
    const head = this.queue[0];

    if (head instanceof ArtifactFoundEvent) {
      this.takeArtifact(head);
    } else if (head instanceof SuccessionReportedEvent) {
      this.crownHeir(head);
    } else if (
      head instanceof AllianceOfferedEvent ||
      head instanceof VassalOfferedEvent
    ) {
      this.answerOffer(true);
    }
  }

  private answerOffer(accepted: boolean): void {
    const head = this.queue[0];
    const { world, events } = this.context;

    if (head instanceof AllianceOfferedEvent) {
      this.answerAlliance.answer(head.proposer, accepted);
      this.executor.execute(this.answerAlliance);
      this.dismiss();
      events.publish(new TurnEndedEvent(world.turnQueue.turnNumber));
    } else if (head instanceof VassalOfferedEvent) {
      this.answerVassal.answer(head.offer, accepted);
      this.executor.execute(this.answerVassal);
      this.dismiss();
    }
  }

  private holdForReport(reporting: boolean): void {
    this.reporting = reporting;
    this.refresh();
  }

  private takeArtifact(found: ArtifactFoundEvent): void {
    const recipient = this.findChosen(this.members);

    if (recipient) {
      this.grantArtifact.grant(found.artifact, recipient);
      this.executor.execute(this.grantArtifact);
      this.dismiss();
    }
  }

  private crownHeir(succession: SuccessionReportedEvent): void {
    const { outcome } = succession;

    if (outcome instanceof Coronation) {
      const heir = this.findChosen(outcome.heirs);

      if (heir) {
        this.crown.crown(outcome, heir);
        this.executor.execute(this.crown);
        this.dismiss();
      }
    }
  }

  private dismiss(): void {
    this.queue.shift();
    this.refresh();
  }

  private refresh(): void {
    const [head, ...waiting] = this.queue;

    if (head && !this.reporting && !this.judgingCaptive) {
      this.turnHold.hold();
      this.show(head, waiting.length);
    } else {
      this.view.hide();
      this.turnHold.release();
    }
  }

  private show(announced: Announced, pending: number): void {
    if (announced instanceof IncidentReportedEvent) {
      this.view.showIncident(announced.incident, pending);
    } else if (announced instanceof ArtifactFoundEvent) {
      this.offerRecipients(announced);
      this.view.showFind(announced, pending);
    } else if (announced instanceof MissionReportedEvent) {
      this.view.showMission(announced, pending);
    } else if (announced instanceof GeneralDiedEvent) {
      this.view.showDeath(announced, pending);
    } else if (announced instanceof SuccessionReportedEvent) {
      this.showSuccession(announced, pending);
    } else if (announced instanceof CaptiveJudgedEvent) {
      this.view.showVerdict(announced, pending);
    } else if (announced instanceof AllianceOfferedEvent) {
      this.view.askForAlliance(announced, pending);
    } else if (announced instanceof VassalOfferedEvent) {
      this.view.askForVassal(announced, pending);
    } else {
      this.view.showDesertion(announced, pending);
    }
  }

  private showSuccession(
    succession: SuccessionReportedEvent,
    pending: number,
  ): void {
    const { outcome } = succession;

    if (
      outcome instanceof Coronation &&
      outcome.isChoiceFor(this.context.world.player)
    ) {
      this.offerHeirs(outcome);
      this.view.askForHeir(succession, pending);
      this.showHeirOutcome();
    } else {
      this.view.showSuccession(succession, pending);
    }
  }

  private offerHeirs(coronation: Coronation): void {
    this.controls.recipient.setChoices(
      coronation.heirs.map((heir) => ({
        general: heir,
        caption: this.describeLord(heir),
        stats: this.describeStats(heir, coronation),
      })),
    );
    this.controls.recipient.select(coronation.heirs[0]);
  }

  private showHeirOutcome(): void {
    const head = this.queue[0];
    const heir = this.controls.recipient.value;

    if (
      head instanceof SuccessionReportedEvent &&
      head.outcome instanceof Coronation &&
      heir
    ) {
      this.view.showHeirOutcome(head.outcome, heir);
    }
  }

  private offerRecipients(found: ArtifactFoundEvent): void {
    const { artifact } = found;

    this.controls.recipient.setChoices(
      this.members.map((member) => ({
        general: member,
        caption: this.describeLord(member),
        change: {
          before: member.stats.get(artifact.characteristic),
          after: member.getStatWith(artifact),
        },
      })),
    );
    this.controls.recipient.select(this.defaultRecipient(found));
  }

  private describeLord(member: General): string {
    const { world } = this.context;
    const { announcements } = localization.text.reports;
    const age = announcements.heirAge(member.getAgeAt(world.date));

    return `${this.describeRole(member)} · ${age}`;
  }

  private describeRole(member: General): string {
    const { world } = this.context;
    const messages = localization.text.reports.announcements.role;
    const province = world.map.getGovernedProvince(member);
    const post = province
      ? messages.governs(localization.province(province))
      : messages.atCourt;

    return world.player.isRuler(member)
      ? messages.rules(localization.name(world.player.name))
      : post;
  }

  private describeStats(
    heir: General,
    coronation: Coronation,
  ): readonly GeneralStat[] {
    const labels = localization.text.reports.family;
    const { stats } = heir;

    return [
      { label: labels.intelligence, value: stats.intelligence },
      { label: labels.war, value: stats.war },
      {
        label: labels.charisma,
        value: stats.charisma,
        isShort: !coronation.keepsFame(heir),
      },
    ];
  }

  private defaultRecipient(found: ArtifactFoundEvent): General {
    const { governor } = found.province;
    const seated =
      governor && this.members.find((member) => member.isEqual(governor));

    return seated ?? this.context.world.player.ruler;
  }

  private findChosen(candidates: readonly General[]): General | undefined {
    const chosen = this.controls.recipient.value;

    return candidates.find((candidate) => chosen?.isEqual(candidate));
  }

  private get members(): readonly General[] {
    return this.context.world.player.members;
  }
}
