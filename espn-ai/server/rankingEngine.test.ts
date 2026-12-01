import { describe, it, expect } from 'vitest';
import { db, DEFAULT_WEIGHTS } from './db';
import { computeModelScores, generatePowerRankings } from './rankingEngine';
import { simulateMatchup } from './simulator';
import { syncOnlineSources } from './sourcesFetcher';

describe('AISPN Backend Ranking Engine', () => {
  it('loads models from database with verified benchmark records', () => {
    const models = db.getModels();
    expect(models.length).toBeGreaterThanOrEqual(10);

    const sonnet = models.find((m) => m.id === 'claude-3-5-sonnet');
    expect(sonnet).toBeDefined();
    expect(sonnet?.benchmarks.sweBenchVerified).toBe(49.0);
    expect(sonnet?.benchmarks.arenaElo).toBeGreaterThan(1300);
  });

  it('computes sub-scores and composite weighted rating correctly', () => {
    const models = db.getModels();
    const sonnet = models.find((m) => m.id === 'claude-3-5-sonnet')!;

    const { compositeScore, subScores } = computeModelScores(sonnet, DEFAULT_WEIGHTS);
    expect(compositeScore).toBeGreaterThan(70);
    expect(compositeScore).toBeLessThanOrEqual(100);
    expect(subScores.coding).toBeGreaterThan(80);
    expect(subScores.arenaElo).toBeGreaterThan(60);
  });

  it('generates accurate power rankings sorted by composite score', () => {
    const models = db.getModels();
    const rankings = generatePowerRankings(models, DEFAULT_WEIGHTS);

    expect(rankings.length).toBe(models.length);
    expect(rankings[0].rank).toBe(1);
    expect(rankings[0].compositeScore).toBeGreaterThanOrEqual(rankings[1].compositeScore);
    expect(['UP', 'DOWN', 'SAME']).toContain(rankings[0].trend);
    expect(rankings[0].analystTake).toBeTruthy();
  });

  it('simulates head-to-head matchup based on real benchmark differentials', () => {
    const sim = simulateMatchup('claude-3-5-sonnet', 'gpt-4o', 'SWE-bench Coliseum');

    expect(sim.score1).toBeGreaterThan(0);
    expect(sim.score2).toBeGreaterThan(0);
    expect(sim.winnerModelId).toBeTruthy();
    expect(sim.spread).toBeTruthy();
    expect(sim.mvp.modelName).toBeTruthy();
    expect(sim.benchmarkStats.length).toBeGreaterThan(3);
  });

  it('synchronizes online data sources and logs ingestion audit', async () => {
    const results = await syncOnlineSources('lmsys');
    expect(results.length).toBeGreaterThan(0);
    expect(results[0].updatedCount).toBeGreaterThan(0);

    const logs = db.getSyncLogs();
    expect(logs.length).toBeGreaterThan(0);
    expect(logs[0].status).toBe('SUCCESS');
  });
});
