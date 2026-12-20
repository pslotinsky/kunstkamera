import type { General } from '@/core/domain/General';
import { Control } from '@/lib/Control';

import {
  type GeneralChoice,
  type GeneralPickerContext,
  GeneralPickerView,
} from './GeneralPickerView';
import { GeneralToggledEvent } from './GeneralToggledEvent';

export class GeneralPickerControl extends Control<GeneralPickerView> {
  private choices: readonly GeneralChoice[] = [];
  private selected: General | undefined;

  public constructor(context: GeneralPickerContext) {
    super(GeneralPickerView, context);
  }

  public get value(): General | undefined {
    return this.selected;
  }

  public setChoices(choices: readonly GeneralChoice[]): void {
    this.choices = choices;
    this.select(this.selected);
  }

  public onChange(handler: () => void): void {
    this.subscribe(GeneralToggledEvent, handler);
  }

  public select(general: General | undefined): void {
    this.selected = this.choices.find((choice) =>
      general?.isEqual(choice.general),
    )?.general;
    this.view.showChoices(this.choices, this.selected);
  }

  protected override onMount(): void {
    this.subscribe(GeneralToggledEvent, (event) => this.choose(event.name));
  }

  private choose(name: string): void {
    const choice = this.choices.find(
      (offered) => offered.general.name === name,
    );

    this.select(choice?.general ?? this.selected);
  }
}
