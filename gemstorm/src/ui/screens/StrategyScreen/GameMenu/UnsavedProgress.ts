export class UnsavedProgress {
  private finishedTurns = 0;
  private isChanged = false;
  private followedTurn: number | undefined;

  public get turns(): number {
    return this.finishedTurns;
  }

  public get hasChanges(): boolean {
    return this.isChanged;
  }

  public followTurn(turnNumber: number): void {
    this.followedTurn = turnNumber;
  }

  public ignoreTurn(): void {
    this.followedTurn = undefined;
  }

  public endTurn(turnNumber: number): void {
    if (turnNumber === this.followedTurn) {
      this.finishedTurns += 1;
      this.isChanged = true;
      this.followedTurn = undefined;
    }
  }

  public recordChange(): void {
    this.isChanged = true;
  }

  public clear(): void {
    this.finishedTurns = 0;
    this.isChanged = false;
  }
}
