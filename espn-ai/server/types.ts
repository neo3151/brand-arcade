export interface BenchmarkRecord {
  sweBenchVerified?: number; // % (e.g. 49.0)
  humanEval?: number; // % (e.g. 93.7)
  mmluPro?: number; // % (e.g. 78.0)
  math500?: number; // % (e.g. 78.3)
  gpqaDiamond?: number; // % (e.g. 65.0)
  arenaElo?: number; // LMSYS Chatbot Arena Elo (e.g. 1324)
  speedTokPerSec?: number; // tokens/second (e.g. 80)
  ttftMs?: number; // time to first token in ms (e.g. 250)
  priceInPerM?: number; // USD per 1M input tokens
  priceOutPerM?: number; // USD per 1M output tokens
}

export interface DataSourceCitation {
  sourceName: string; // e.g. "LMSYS Arena", "SWE-bench Verified", "HuggingFace Open LLM", "Artificial Analysis", "Manual Input"
  url?: string;
  retrievedAt: string;
  verified: boolean;
  notes?: string;
}

export interface ModelEntity {
  id: string;
  name: string;
  version: string;
  org: string;
  orgShort: string;
  logoColor: string;
  division: 'Frontier Heavyweights' | 'Reasoning & Math' | 'Autonomous Coding' | 'Open Source Cup' | 'Edge & Local';
  license: 'Proprietary' | 'Open Weights' | 'Apache 2.0' | 'MIT';
  contextWindow: string;
  parameters: string;
  benchmarks: BenchmarkRecord;
  sources: DataSourceCitation[];
  wins: number;
  losses: number;
  ties: number;
  lastUpdated: string;
}

export interface RankingWeights {
  coding: number; // default 0.35
  reasoning: number; // default 0.25
  knowledge: number; // default 0.15
  arenaElo: number; // default 0.15
  efficiency: number; // default 0.10
}

export interface ComputedRankItem {
  rank: number;
  previousRank: number;
  trend: 'UP' | 'DOWN' | 'SAME';
  modelId: string;
  model: ModelEntity;
  compositeScore: number; // 0 - 100
  subScores: {
    coding: number;
    reasoning: number;
    knowledge: number;
    arenaElo: number;
    efficiency: number;
  };
  record: string; // e.g. "24-2"
  analystTake: string;
  keyWin: string;
}

export interface ExternalSourceSyncLog {
  id: string;
  source: string;
  recordsUpdated: number;
  timestamp: string;
  status: 'SUCCESS' | 'PARTIAL' | 'ERROR';
  details: string;
}
