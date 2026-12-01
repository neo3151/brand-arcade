import { describe, it, expect } from 'vitest';
import { INITIAL_GAMES, INITIAL_POWER_RANKINGS, INITIAL_TICKER_ITEMS } from './data/mockGames';

describe('AISPN Data Models and Formats', () => {
  it('loads valid initial games covering key formats', () => {
    expect(INITIAL_GAMES.length).toBeGreaterThanOrEqual(4);

    const liveBlogs = INITIAL_GAMES.filter((g) => g.format === 'LIVE_BLOG');
    const recaps = INITIAL_GAMES.filter((g) => g.format === 'BENCHMARK_RECAP');

    expect(liveBlogs.length).toBeGreaterThan(0);
    expect(recaps.length).toBeGreaterThan(0);
  });

  it('contains valid live updates with quarters, timestamps, and play badges', () => {
    const liveGame = INITIAL_GAMES.find((g) => g.format === 'LIVE_BLOG');
    expect(liveGame).toBeDefined();
    expect(liveGame?.liveUpdates?.length).toBeGreaterThan(0);

    const firstUpdate = liveGame?.liveUpdates?.[0];
    expect(firstUpdate?.badge).toBeDefined();
    expect(firstUpdate?.headline).toBeTruthy();
    expect(firstUpdate?.timestamp).toBeTruthy();
  });

  it('contains verified benchmark stats and box scores for matchups', () => {
    const recapGame = INITIAL_GAMES.find((g) => g.format === 'BENCHMARK_RECAP');
    expect(recapGame).toBeDefined();
    expect(recapGame?.benchmarkStats?.length).toBeGreaterThan(0);

    const stat = recapGame?.benchmarkStats?.[0];
    expect(stat?.category).toBeTruthy();
    expect(stat?.team1Score).toBeDefined();
    expect(stat?.team2Score).toBeDefined();
    expect([1, 2, 'TIE']).toContain(stat?.winner);
  });

  it('has consistent power rankings with records and Elo scores', () => {
    expect(INITIAL_POWER_RANKINGS.length).toBe(6);
    expect(INITIAL_POWER_RANKINGS[0].rank).toBe(1);
    expect(INITIAL_POWER_RANKINGS[0].model.name).toBe('Claude 3.5 Sonnet');
    expect(INITIAL_POWER_RANKINGS[0].elo).toBeGreaterThan(1300);
  });

  it('has valid sports ticker items with sports status badges', () => {
    expect(INITIAL_TICKER_ITEMS.length).toBeGreaterThan(0);
    INITIAL_TICKER_ITEMS.forEach((t) => {
      expect(['FINAL', 'LIVE', 'BREAKING', 'UPCOMING', 'SCOUTING REPORT']).toContain(t.tag);
      expect(t.headline).toBeTruthy();
    });
  });
});
