import { Control } from '@/lib/Control';

import { type LedgerContext, type LedgerRow, LedgerView } from './LedgerView';

export class LedgerControl extends Control<LedgerView> {
  public constructor(context: LedgerContext) {
    super(LedgerView, context);
  }

  public show(
    rows: readonly LedgerRow[],
    headings: readonly string[] = [],
  ): void {
    this.view.showRows(rows, headings, false);
  }

  public showPending(
    rows: readonly LedgerRow[],
    headings: readonly string[] = [],
  ): void {
    this.view.showRows(rows, headings, true);
  }
}
