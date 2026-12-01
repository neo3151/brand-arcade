import { describe, it, expect } from 'vitest';
import {
  COMBINE_DRILLS,
  gradeDrillOutput,
  generateCombineReport,
  type DrillResult,
} from './combineEngine';

describe('AI Scouting Combine Engine', () => {
  it('defines 4 standardized combine drills across speed, code, reasoning, and schema', () => {
    expect(COMBINE_DRILLS.length).toBe(4);
    const categories = COMBINE_DRILLS.map((d) => d.category);
    expect(categories).toContain('SPEED');
    expect(categories).toContain('CODING');
    expect(categories).toContain('REASONING');
    expect(categories).toContain('TOOL_USE');
  });

  it('correctly grades coding agility drill with stack verification', () => {
    const codeDrill = COMBINE_DRILLS.find((d) => d.category === 'CODING')!;
    const goodOutput = `def is_balanced(s: str) -> bool:
    stack = []
    mapping = {')': '(', '}': '{', ']': '['}
    for char in s:
        if char in '({[':
            stack.append(char)
        elif char in mapping:
            if not stack or stack[-1] != mapping[char]:
                return False
            stack.pop()
    return len(stack) == 0`;

    const result = gradeDrillOutput(codeDrill, goodOutput, 240, 95, 68);
    expect(result.passed).toBe(true);
    expect(result.score).toBeGreaterThanOrEqual(90);
  });

  it('correctly grades reasoning pocket drill with exact math extraction', () => {
    const reasonDrill = COMBINE_DRILLS.find((d) => d.category === 'REASONING')!;
    const goodOutput = `Step 1: Distance = 120 + 270 + 40 = 430 miles.
Step 2: Total time = 6 hours.
Step 3: Average speed = 430 / 6 = 71.67 mph.
Final Answer: 71.67`;

    const result = gradeDrillOutput(reasonDrill, goodOutput, 310, 110, 52);
    expect(result.passed).toBe(true);
    expect(result.score).toBeGreaterThanOrEqual(90);
  });

  it('generates combine report card and compares against known database baselines', () => {
    const mockDrillResults: DrillResult[] = [
      {
        drillId: 'drill-speed-sprint',
        drillName: 'Sprint',
        category: 'SPEED',
        passed: true,
        score: 85,
        rawOutput: 'Planets listed',
        latencyMs: 180,
        ttftMs: 90,
        tokPerSec: 72,
        evaluatorNote: 'High burst',
      },
      {
        drillId: 'drill-coding-agility',
        drillName: 'Coding',
        category: 'CODING',
        passed: true,
        score: 92,
        rawOutput: 'Python code',
        latencyMs: 250,
        ttftMs: 110,
        tokPerSec: 65,
        evaluatorNote: 'Passed',
      },
      {
        drillId: 'drill-reasoning-pocket',
        drillName: 'Reasoning',
        category: 'REASONING',
        passed: true,
        score: 96,
        rawOutput: '71.67',
        latencyMs: 320,
        ttftMs: 120,
        tokPerSec: 54,
        evaluatorNote: 'Passed',
      },
      {
        drillId: 'drill-tool-discipline',
        drillName: 'Tool',
        category: 'TOOL_USE',
        passed: true,
        score: 95,
        rawOutput: '{"player": "Edwards"}',
        latencyMs: 210,
        ttftMs: 95,
        tokPerSec: 60,
        evaluatorNote: 'Passed',
      },
    ];

    const report = generateCombineReport(
      'qwen2.5-coder-7b-instruct',
      'http://localhost:1234/v1',
      'LM Studio',
      mockDrillResults
    );

    expect(report.scores.compositeCombineGrade).toBeGreaterThanOrEqual(85);
    expect(['Top 3 Lottery Pick', '1st Round Starter']).toContain(report.draftTier);
    expect(report.baselineComparisons.length).toBeGreaterThanOrEqual(3);
    expect(report.baselineComparisons.some((b) => b.baselineModel.includes('Claude'))).toBe(true);
  });
});
