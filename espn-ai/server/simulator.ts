import type { ModelEntity } from './types';
import { db } from './db';

export interface SimulatedMatchupResult {
  title: string;
  subtitle: string;
  league: string;
  venue: string;
  date: string;
  score1: number;
  score2: number;
  winnerModelId: string;
  spread: string;
  mvp: {
    modelName: string;
    title: string;
    statline: string;
  };
  recapSummary: string;
  benchmarkStats: {
    category: string;
    team1Score: string;
    team2Score: string;
    winner: 1 | 2 | 'TIE';
    highlight: string;
  }[];
}

export function simulateMatchup(
  model1Id: string,
  model2Id: string,
  venue = 'AISPN National Arena Harness'
): SimulatedMatchupResult {
  const m1 = db.getModelById(model1Id);
  const m2 = db.getModelById(model2Id);

  if (!m1 || !m2) {
    throw new Error('Both models must exist in the database to simulate a matchup.');
  }

  const b1 = m1.benchmarks;
  const b2 = m2.benchmarks;

  let points1 = 70;
  let points2 = 70;

  const benchmarkStats: SimulatedMatchupResult['benchmarkStats'] = [];

  // 1. SWE-bench Verified comparison
  const swe1 = b1.sweBenchVerified ?? 40;
  const swe2 = b2.sweBenchVerified ?? 40;
  if (swe1 > swe2) {
    points1 += Math.min(15, Math.round((swe1 - swe2) * 0.8));
    benchmarkStats.push({
      category: 'SWE-bench Verified (% Resolved)',
      team1Score: `${swe1}%`,
      team2Score: `${swe2}%`,
      winner: 1,
      highlight: `${m1.name} broke down repository bug test suites with precision.`,
    });
  } else if (swe2 > swe1) {
    points2 += Math.min(15, Math.round((swe2 - swe1) * 0.8));
    benchmarkStats.push({
      category: 'SWE-bench Verified (% Resolved)',
      team1Score: `${swe1}%`,
      team2Score: `${swe2}%`,
      winner: 2,
      highlight: `${m2.name} pulled away in autonomous Github patch resolution.`,
    });
  } else {
    benchmarkStats.push({
      category: 'SWE-bench Verified (% Resolved)',
      team1Score: `${swe1}%`,
      team2Score: `${swe2}%`,
      winner: 'TIE',
      highlight: 'Dead heat in repository patch verification.',
    });
  }

  // 2. MATH 500 comparison
  const math1 = b1.math500 ?? 75;
  const math2 = b2.math500 ?? 75;
  if (math1 > math2) {
    points1 += Math.min(10, Math.round((math1 - math2) * 0.5));
    benchmarkStats.push({
      category: 'MATH 500 Problem Solving',
      team1Score: `${math1}%`,
      team2Score: `${math2}%`,
      winner: 1,
      highlight: `${m1.name} dominated advanced calculus & algebra reasoning.`,
    });
  } else if (math2 > math1) {
    points2 += Math.min(10, Math.round((math2 - math1) * 0.5));
    benchmarkStats.push({
      category: 'MATH 500 Problem Solving',
      team1Score: `${math1}%`,
      team2Score: `${math2}%`,
      winner: 2,
      highlight: `${m2.name} showed superior proof step verification.`,
    });
  }

  // 3. HumanEval comparison
  const he1 = b1.humanEval ?? 88;
  const he2 = b2.humanEval ?? 88;
  if (he1 > he2) {
    points1 += 4;
    benchmarkStats.push({
      category: 'HumanEval (Python 0-shot)',
      team1Score: `${he1}%`,
      team2Score: `${he2}%`,
      winner: 1,
      highlight: `${m1.name} converted clutch syntax completion shots.`,
    });
  } else if (he2 > he1) {
    points2 += 4;
    benchmarkStats.push({
      category: 'HumanEval (Python 0-shot)',
      team1Score: `${he1}%`,
      team2Score: `${he2}%`,
      winner: 2,
      highlight: `${m2.name} executed clean unit test passes.`,
    });
  }

  // 4. Arena Elo comparison
  const elo1 = b1.arenaElo ?? 1300;
  const elo2 = b2.arenaElo ?? 1300;
  if (elo1 > elo2) {
    points1 += Math.min(8, Math.round((elo1 - elo2) / 10));
    benchmarkStats.push({
      category: 'LMSYS Arena Community Elo',
      team1Score: `${elo1}`,
      team2Score: `${elo2}`,
      winner: 1,
      highlight: `Human crowd favorite advantage for ${m1.name}.`,
    });
  } else if (elo2 > elo1) {
    points2 += Math.min(8, Math.round((elo2 - elo1) / 10));
    benchmarkStats.push({
      category: 'LMSYS Arena Community Elo',
      team1Score: `${elo1}`,
      team2Score: `${elo2}`,
      winner: 2,
      highlight: `Human crowd favorite advantage for ${m2.name}.`,
    });
  }

  // 5. Cost & Speed efficiency
  const price1 = b1.priceOutPerM ?? 10;
  const price2 = b2.priceOutPerM ?? 10;
  if (price1 < price2) {
    points1 += 5;
    benchmarkStats.push({
      category: 'Salary Cap / 1M Output Tokens',
      team1Score: `$${price1}`,
      team2Score: `$${price2}`,
      winner: 1,
      highlight: `${m1.name} gave superior luxury tax relief to franchise owners.`,
    });
  } else if (price2 < price1) {
    points2 += 5;
    benchmarkStats.push({
      category: 'Salary Cap / 1M Output Tokens',
      team1Score: `$${price1}`,
      team2Score: `$${price2}`,
      winner: 2,
      highlight: `${m2.name} gave superior luxury tax relief to franchise owners.`,
    });
  }

  // Avoid exact tie in scores
  if (points1 === points2) {
    if (elo1 >= elo2) points1 += 1;
    else points2 += 1;
  }

  const team1Won = points1 > points2;
  const winner = team1Won ? m1 : m2;
  const diff = Math.abs(points1 - points2);

  const spread = team1Won
    ? `${m1.orgShort} -${diff}.5`
    : `${m2.orgShort} -${diff}.5`;

  const mvp = {
    modelName: winner.name,
    title: 'Match MVP & Arena Champion',
    statline: `${winner.benchmarks.sweBenchVerified ? `${winner.benchmarks.sweBenchVerified}% SWE-bench | ` : ''}${winner.benchmarks.arenaElo || 1300} Arena Elo | $${winner.benchmarks.priceOutPerM || 1}/MTok`,
  };

  const title = `THE ARENA CLASH: ${winner.name} Outduels ${team1Won ? m2.name : m1.name} ${points1}-${points2}`;
  const subtitle = `${winner.org}'s flagship model claims the series behind clutch ${benchmarkStats[0]?.category} execution.`;

  const recapSummary = `In a heavyweight arena showdown at ${venue}, ${winner.name} proved too much to handle, taking home a ${points1}-${points2} victory over ${team1Won ? m2.name : m1.name}.\n\nFrom the opening bell, ${winner.name} executed flawless fundamentals across ${benchmarkStats[0]?.category}. Despite a late surge by ${team1Won ? m2.name : m1.name}, the final stat sheet reflected a decisive performance by ${winner.name}'s architecture.`;

  return {
    title,
    subtitle,
    league: m1.division,
    venue,
    date: new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }).toUpperCase(),
    score1: points1,
    score2: points2,
    winnerModelId: winner.id,
    spread,
    mvp,
    recapSummary,
    benchmarkStats,
  };
}
