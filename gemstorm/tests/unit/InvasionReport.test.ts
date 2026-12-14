import { describe, expect, it } from 'vitest';

import { makeArmy, makeInvasionReport, makeOutcome } from './factories';

describe('InvasionReport', () => {
  it('counts the survivors a battle left each side', () => {
    const report = makeInvasionReport({
      attacker: makeArmy({ troops: 120 }),
      defender: makeArmy({ troops: 140 }),
      outcome: makeOutcome({ attackerSurvivors: 57, defenderSurvivors: 0 }),
    });

    expect(report.attackerSurvivors).toBe(57);
    expect(report.defenderSurvivors).toBe(0);
  });

  it('leaves both armies whole when no battle was fought', () => {
    const report = makeInvasionReport({
      attacker: makeArmy({ troops: 120 }),
      defender: makeArmy({ troops: 140 }),
      answer: 'surrender',
      outcome: undefined,
    });

    expect(report.attackerSurvivors).toBe(120);
    expect(report.defenderSurvivors).toBe(140);
  });

  it('knows a surrender from a fight', () => {
    expect(makeInvasionReport({ answer: 'surrender' }).isSurrender).toBe(true);
    expect(makeInvasionReport({ answer: 'fight' }).isSurrender).toBe(false);
  });
});
