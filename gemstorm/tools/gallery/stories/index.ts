import { CaptiveStories } from './CaptiveStories';
import { CommandStories } from './CommandStories';
import { CourtStories } from './CourtStories';
import { OwnMissionStories } from './OwnMissionStories';
import { RivalMissionStories } from './RivalMissionStories';
import type { Story } from './Story';
import type { StoryGroup } from './StoryGroup';
import { WarStories } from './WarStories';
import { WorldStories } from './WorldStories';

const GROUPS: readonly StoryGroup[] = [
  new WorldStories(),
  new OwnMissionStories(),
  new RivalMissionStories(),
  new WarStories(),
  new CaptiveStories(),
  new CommandStories(),
  new CourtStories(),
];

export const STORIES: readonly Story[] = GROUPS.flatMap(
  (group) => group.stories,
);
