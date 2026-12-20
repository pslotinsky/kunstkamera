import { type Play, Story } from './Story';

export abstract class StoryGroup {
  protected constructor(private readonly title: string) {}

  public abstract get stories(): readonly Story[];

  protected story(name: string, play: Play): Story {
    return new Story(this.title, name, play);
  }
}
