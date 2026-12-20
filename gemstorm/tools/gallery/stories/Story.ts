import type { Scene } from './Scene';

export type Play = (scene: Scene) => void;

export class Story {
  public constructor(
    public readonly group: string,
    public readonly name: string,
    public readonly play: Play,
  ) {}

  public get id(): string {
    return `${this.group}/${this.name}`.toLowerCase().replaceAll(/\W+/g, '-');
  }
}
