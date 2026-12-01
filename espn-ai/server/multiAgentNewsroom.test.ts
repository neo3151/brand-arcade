import { describe, it, expect } from 'vitest';
import { newsroom } from './multiAgentNewsroom';

describe('AISPN Multi-Agent Editorial Bureau', () => {
  it('initializes Overseeing Commissioner Atlas and 4 specialized sub-agents', () => {
    const status = newsroom.getStatus();
    expect(status.overseer).toBeDefined();
    expect(status.overseer.tier).toBe('OVERSEER');
    expect(status.overseer.name).toContain('Atlas');

    expect(status.subAgents.length).toBe(4);
    const names = status.subAgents.map((a) => a.name);
    expect(names.some((n) => n.includes('Scout'))).toBe(true);
    expect(names.some((n) => n.includes('StatMaster') || n.includes('Referee'))).toBe(true);
    expect(names.some((n) => n.includes('Beat Writer'))).toBe(true);
    expect(names.some((n) => n.includes('Boomer'))).toBe(true);
  });

  it('provides chronological communication transcript logs', () => {
    const status = newsroom.getStatus();
    expect(status.logs.length).toBeGreaterThan(0);
    const types = status.logs.map((l) => l.messageType);
    expect(types).toContain('DIRECTIVE');
    expect(types).toContain('FACT_CHECK');
  });

  it('executes a complete multi-agent cycle with verified ground truth signoff', async () => {
    const result = await newsroom.executeNewsroomCycle();

    expect(result.cycleId).toBeTruthy();
    expect(result.overseerSignoff).toBe(true);
    expect(result.publishedGame).toBeDefined();
    expect(result.publishedGame?.title).toBeTruthy();
    expect(result.logs.length).toBeGreaterThanOrEqual(5);

    const factCheckLog = result.logs.find((l) => l.messageType === 'FACT_CHECK');
    expect(factCheckLog).toBeDefined();
    expect(factCheckLog?.verifiedGroundTruth).toBe(true);
  });
});
