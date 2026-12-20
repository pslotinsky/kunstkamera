import type { GemParams } from '@/core/domain/Gem';

export const GEMS: readonly GemParams[] = [
  {
    gemstone: 'Ruby',
    guardian: {
      name: 'Ashwing',
      attack: 30,
      defense: 30,
      strength: 160,
      move: 2,
      range: 'largest',
    },
  },
  {
    gemstone: 'Sapphire',
    guardian: {
      name: 'Asterion',
      attack: 29,
      defense: 29,
      strength: 160,
      move: 2,
      range: 'circular',
    },
  },
  {
    gemstone: 'Emerald',
    guardian: {
      name: 'Voltryn',
      attack: 28,
      defense: 28,
      strength: 150,
      move: 3,
      range: 'circular',
    },
  },
  {
    gemstone: 'Garnet',
    guardian: {
      name: 'Cindrath',
      attack: 25,
      defense: 25,
      strength: 140,
      move: 2,
      range: 'short',
    },
  },
  {
    gemstone: 'Topaz',
    guardian: {
      name: 'Galestra',
      attack: 24,
      defense: 24,
      strength: 130,
      move: 2,
      range: 'short',
    },
  },
  {
    gemstone: 'Amethyst',
    guardian: {
      name: 'Rimeveil',
      attack: 22,
      defense: 23,
      strength: 120,
      move: 3,
      range: 'short',
    },
  },
  {
    gemstone: 'Opal',
    guardian: {
      name: 'Morgrin',
      attack: 22,
      defense: 22,
      strength: 110,
      move: 3,
      range: 'circular',
    },
  },
];
