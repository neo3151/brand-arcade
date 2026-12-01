import type { ModelEntity, RankingWeights, ComputedRankItem } from './types';
import { db } from './db';

export function computeModelScores(model: ModelEntity, weights: RankingWeights): {
  compositeScore: number;
  subScores: {
    coding: number;
    reasoning: number;
    knowledge: number;
    arenaElo: number;
    efficiency: number;
  };
} {
  const bm = model.benchmarks;

  // 1. Coding Sub-score (0 - 100)
  // SWE-bench verified (0-60% is typical, up to 90% for agents)
  const sweScore = bm.sweBenchVerified ? Math.min(100, (bm.sweBenchVerified / 60) * 90) : 50;
  // HumanEval (0-100%)
  const humanEvalScore = bm.humanEval || 70;
  const codingScore = Math.round((sweScore * 0.65 + humanEvalScore * 0.35) * 10) / 10;

  // 2. Reasoning & Math Sub-score (0 - 100)
  const mathScore = bm.math500 || 60;
  const gpqaScore = bm.gpqaDiamond ? Math.min(100, (bm.gpqaDiamond / 75) * 100) : 55;
  const reasoningScore = Math.round((mathScore * 0.5 + gpqaScore * 0.5) * 10) / 10;

  // 3. Knowledge Sub-score (MMLU-Pro)
  const knowledgeScore = bm.mmluPro ? Math.min(100, ((bm.mmluPro - 50) / 40) * 100) : 65;

  // 4. Arena Elo Sub-score (1200 - 1400 baseline)
  const elo = bm.arenaElo || 1250;
  const arenaScore = Math.round(Math.min(100, Math.max(20, ((elo - 1200) / 180) * 100)) * 10) / 10;

  // 5. Efficiency / Salary Cap Sub-score (Speed & Cost)
  // Price: lower is better. e.g. $0.28 vs $15 vs $60
  const outPrice = bm.priceOutPerM ?? 5.0;
  let priceScore = 50;
  if (outPrice <= 0.5) priceScore = 98;
  else if (outPrice <= 2.0) priceScore = 88;
  else if (outPrice <= 5.0) priceScore = 75;
  else if (outPrice <= 15.0) priceScore = 55;
  else priceScore = 30;

  // Speed: tokens/sec (20 - 200)
  const speed = bm.speedTokPerSec ?? 60;
  const speedScore = Math.min(100, (speed / 150) * 100);
  const efficiencyScore = Math.round((priceScore * 0.6 + speedScore * 0.4) * 10) / 10;

  // Composite weighted score
  const totalWeight =
    weights.coding + weights.reasoning + weights.knowledge + weights.arenaElo + weights.efficiency;

  const rawComposite =
    (codingScore * weights.coding +
      reasoningScore * weights.reasoning +
      knowledgeScore * weights.knowledge +
      arenaScore * weights.arenaElo +
      efficiencyScore * weights.efficiency) /
    (totalWeight || 1);

  const compositeScore = Math.round(rawComposite * 10) / 10;

  return {
    compositeScore,
    subScores: {
      coding: codingScore,
      reasoning: reasoningScore,
      knowledge: Math.round(knowledgeScore * 10) / 10,
      arenaElo: arenaScore,
      efficiency: efficiencyScore,
    },
  };
}

export function generatePowerRankings(
  models: ModelEntity[],
  weights: RankingWeights
): ComputedRankItem[] {
  const prevRanks = db.getPreviousRanks();

  // Compute scores for each model
  const scored = models.map((model) => {
    const { compositeScore, subScores } = computeModelScores(model, weights);
    return {
      model,
      compositeScore,
      subScores,
    };
  });

  // Sort descending by composite score, then by arenaElo
  scored.sort((a, b) => {
    if (b.compositeScore !== a.compositeScore) {
      return b.compositeScore - a.compositeScore;
    }
    return (b.model.benchmarks.arenaElo || 0) - (a.model.benchmarks.arenaElo || 0);
  });

  // Build ranked output
  return scored.map((item, index) => {
    const rank = index + 1;
    const prev = prevRanks[item.model.id] ?? rank;
    let trend: 'UP' | 'DOWN' | 'SAME' = 'SAME';
    if (rank < prev) trend = 'UP';
    else if (rank > prev) trend = 'DOWN';

    // Sports analyst take based on their highest subScore
    let analystTake = '';
    const { coding, reasoning, efficiency, arenaElo } = item.subScores;
    const maxScore = Math.max(coding, reasoning, efficiency, arenaElo);

    if (maxScore === coding) {
      analystTake = `The premier coding franchise in the league. Posted ${item.model.benchmarks.sweBenchVerified || 45}% on SWE-bench Verified with unmatched multi-file execution.`;
    } else if (maxScore === reasoning) {
      analystTake = `Generational reasoning power on test-time compute. Draining clutch 3-pointers on MATH 500 (${item.model.benchmarks.math500}%) and GPQA Diamond.`;
    } else if (maxScore === efficiency) {
      analystTake = `The salary-cap darling of the season. Phenomenal value at $${item.model.benchmarks.priceOutPerM || 0.5}/MTok without sacrificing championship poise.`;
    } else {
      analystTake = `Fan favorite in the LMSYS Arena with an elite ${item.model.benchmarks.arenaElo || 1300} Elo rating across thousands of blind human faceoffs.`;
    }

    const keyWin = item.model.benchmarks.sweBenchVerified
      ? `SWE-bench: ${item.model.benchmarks.sweBenchVerified}% Verified`
      : `Arena Elo: ${item.model.benchmarks.arenaElo || 1300}`;

    return {
      rank,
      previousRank: prev,
      trend,
      modelId: item.model.id,
      model: item.model,
      compositeScore: item.compositeScore,
      subScores: item.subScores,
      record: `${item.model.wins}-${item.model.losses}${item.model.ties ? `-${item.model.ties}` : ''}`,
      analystTake,
      keyWin,
    };
  });
}
