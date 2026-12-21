import { describe, expect, it } from 'vitest';
import { groupSessionsByDate, participantLabel, participantWins } from '../src/lib/sessions.js';
import { validateSession } from '../src/lib/validateSession.js';
import { validSession } from './helpers.jsx';

describe('session rules and summaries', () => {
  it('validates required fields, dates, duration, and winner membership', () => {
    expect(validateSession(validSession()).valid).toBe(true);
    expect(validateSession(validSession({ mechanisms: [] })).errors.mechanisms).toBeTruthy();
    expect(validateSession(validSession({ durationMinutes: 1000 })).errors.durationMinutes).toBeTruthy();
    expect(validateSession(validSession({ playedOn: '2026-02-30' })).errors.playedOn).toBeTruthy();
    expect(validateSession(validSession({ rounds: [{ id: 'r1', roundNumber: 1, winnerIds: ['unknown'] }] })).errors.rounds).toBeTruthy();
  });

  it('groups sessions newest date first and counts co-winners once per round', () => {
    const sessions = [
      { playedOn: '2026-12-19', rounds: [{ winnerIds: ['a', 'b'] }, { winnerIds: ['a'] }] },
      { playedOn: '2026-12-20', rounds: [{ winnerIds: ['b'] }] },
    ];
    expect(groupSessionsByDate(sessions).map(({ date }) => date)).toEqual(['2026-12-20', '2026-12-19']);
    expect(Object.fromEntries(participantWins(sessions))).toEqual({ a: 2, b: 2 });
  });

  it('disambiguates duplicate participant names', () => {
    const members = [{ id: 'one', name: 'Same' }, { id: 'two', name: 'Same' }];
    expect(participantLabel(members[0], members)).toContain('1');
    expect(participantLabel(members[1], members)).toContain('2');
  });
});
