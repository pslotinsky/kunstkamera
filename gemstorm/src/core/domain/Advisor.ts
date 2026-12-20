export interface AdvisorParams {
  readonly name: string;
}

export class Advisor {
  public readonly name: string;

  public constructor(params: AdvisorParams) {
    this.name = params.name;
  }

  public isEqual(other: Advisor): boolean {
    return this.name === other.name;
  }
}
