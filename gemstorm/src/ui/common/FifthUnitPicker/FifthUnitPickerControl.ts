import type { FifthUnit } from '@/core/domain/FifthUnit';
import { Control } from '@/lib/Control';

import {
  type FifthUnitPickerContext,
  FifthUnitPickerView,
} from './FifthUnitPickerView';
import { UnitToggledEvent } from './UnitToggledEvent';

export interface FifthUnitPickerOptions extends FifthUnitPickerContext {
  readonly canLeaveEmpty?: boolean;
}

export class FifthUnitPickerControl extends Control<FifthUnitPickerView> {
  private readonly canLeaveEmpty: boolean;
  private units: readonly FifthUnit[] = [];
  private selected: FifthUnit | undefined;

  public constructor({
    canLeaveEmpty = true,
    ...context
  }: FifthUnitPickerOptions) {
    super(FifthUnitPickerView, context);
    this.canLeaveEmpty = canLeaveEmpty;
  }

  public get value(): FifthUnit | undefined {
    return this.selected;
  }

  public setUnits(units: readonly FifthUnit[]): void {
    this.units = units;
    this.select(this.selected);
  }

  public select(unit: FifthUnit | undefined): void {
    this.selected = this.units.find((offered) => offered === unit);
    this.view.showUnits(this.units, this.selected);
  }

  public reset(): void {
    this.select(undefined);
  }

  public onChange(handler: () => void): void {
    this.subscribe(UnitToggledEvent, handler);
  }

  protected override onMount(): void {
    this.subscribe(UnitToggledEvent, (event) => this.toggle(event.name));
  }

  private toggle(name: string): void {
    const unit = this.units.find((offered) => offered.name === name);
    const isLeavingEmpty = unit === this.selected && this.canLeaveEmpty;

    this.select(isLeavingEmpty ? undefined : unit);
  }
}
