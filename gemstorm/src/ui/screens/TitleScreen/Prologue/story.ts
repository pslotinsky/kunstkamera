export type PrologueAct = 'night' | 'oath' | 'storm' | 'dawn';

export interface StoryBeat {
  readonly act: PrologueAct;
  readonly text: string;
}

export const STORY: readonly StoryBeat[] = [
  {
    act: 'oath',
    text: 'Malrec of Varrengard swore to keep the seven Gems for all of Aureth. Instead he bent their power to his will, and the island groaned under his rule.',
  },
  {
    act: 'storm',
    text: 'Then the Gemstorm broke. Wind and lightning tore the Gems from Malrec’s hands and scattered them across the island.',
  },
  {
    act: 'dawn',
    text: 'Rival houses claimed the fallen Gems and called their Guardians to battle. The war for Aureth had begun.',
  },
];
