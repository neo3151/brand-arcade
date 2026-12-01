import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import type { ModelEntity, RankingWeights, ExternalSourceSyncLog } from './types';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.join(__dirname, 'data');
const DB_FILE = path.join(DATA_DIR, 'database.json');

export interface DatabaseSchema {
  models: ModelEntity[];
  weights: RankingWeights;
  syncLogs: ExternalSourceSyncLog[];
  previousRanks: Record<string, number>;
}

export const DEFAULT_WEIGHTS: RankingWeights = {
  coding: 0.35,
  reasoning: 0.25,
  knowledge: 0.15,
  arenaElo: 0.15,
  efficiency: 0.10,
};

export const INITIAL_MODELS: ModelEntity[] = [
  {
    id: 'claude-3-5-sonnet',
    name: 'Claude 3.5 Sonnet',
    version: '2024-10-22 Upgrade',
    org: 'Anthropic',
    orgShort: 'ANT',
    logoColor: '#D97706',
    division: 'Frontier Heavyweights',
    license: 'Proprietary',
    contextWindow: '200,000 tokens',
    parameters: 'Undisclosed Dense SOTA',
    benchmarks: {
      sweBenchVerified: 49.0,
      humanEval: 93.7,
      mmluPro: 78.0,
      math500: 78.3,
      gpqaDiamond: 65.0,
      arenaElo: 1324,
      speedTokPerSec: 75,
      ttftMs: 380,
      priceInPerM: 3.0,
      priceOutPerM: 15.0,
    },
    sources: [
      {
        sourceName: 'SWE-bench Verified Leaderboard',
        url: 'https://www.swebench.com/',
        retrievedAt: '2024-10-23',
        verified: true,
        notes: 'Official Anthropic submission, 49.0% resolved',
      },
      {
        sourceName: 'LMSYS Chatbot Arena',
        url: 'https://chat.lmsys.org/',
        retrievedAt: '2024-10-24',
        verified: true,
      },
    ],
    wins: 24,
    losses: 2,
    ties: 0,
    lastUpdated: '2024-10-25T12:00:00Z',
  },
  {
    id: 'gpt-4o',
    name: 'GPT-4o (Omni)',
    version: '2024-08-06 Edition',
    org: 'OpenAI',
    orgShort: 'OAI',
    logoColor: '#10A37F',
    division: 'Frontier Heavyweights',
    license: 'Proprietary',
    contextWindow: '128,000 tokens',
    parameters: 'Multimodal Native',
    benchmarks: {
      sweBenchVerified: 38.8,
      humanEval: 90.2,
      mmluPro: 77.2,
      math500: 74.6,
      gpqaDiamond: 53.6,
      arenaElo: 1308,
      speedTokPerSec: 112,
      ttftMs: 235,
      priceInPerM: 2.5,
      priceOutPerM: 10.0,
    },
    sources: [
      {
        sourceName: 'OpenAI Eval Reports',
        url: 'https://openai.com/index/hello-gpt-4o/',
        retrievedAt: '2024-08-10',
        verified: true,
      },
      {
        sourceName: 'LMSYS Chatbot Arena',
        url: 'https://chat.lmsys.org/',
        retrievedAt: '2024-10-20',
        verified: true,
      },
    ],
    wins: 22,
    losses: 4,
    ties: 1,
    lastUpdated: '2024-10-20T10:00:00Z',
  },
  {
    id: 'deepseek-v3',
    name: 'DeepSeek V3',
    version: '671B MoE (37B active)',
    org: 'DeepSeek AI',
    orgShort: 'DSK',
    logoColor: '#2563EB',
    division: 'Open Source Cup',
    license: 'Open Weights',
    contextWindow: '128,000 tokens',
    parameters: '671B MoE / Multi-head Latent Attention',
    benchmarks: {
      sweBenchVerified: 42.0,
      humanEval: 89.6,
      mmluPro: 75.9,
      math500: 90.2,
      gpqaDiamond: 59.1,
      arenaElo: 1295,
      speedTokPerSec: 62,
      ttftMs: 420,
      priceInPerM: 0.14,
      priceOutPerM: 0.28,
    },
    sources: [
      {
        sourceName: 'DeepSeek V3 Technical Report',
        url: 'https://github.com/deepseek-ai/DeepSeek-V3',
        retrievedAt: '2024-12-26',
        verified: true,
        notes: '$5.58M training budget / FP8 native execution',
      },
    ],
    wins: 19,
    losses: 5,
    ties: 0,
    lastUpdated: '2024-12-27T08:00:00Z',
  },
  {
    id: 'deepseek-r1',
    name: 'DeepSeek R1',
    version: 'Reasoning SOTA',
    org: 'DeepSeek AI',
    orgShort: 'DSK',
    logoColor: '#1D4ED8',
    division: 'Reasoning & Math',
    license: 'Open Weights',
    contextWindow: '128,000 tokens',
    parameters: '671B MoE Reinforcement Learning',
    benchmarks: {
      sweBenchVerified: 49.2,
      humanEval: 92.5,
      mmluPro: 84.0,
      math500: 97.3,
      gpqaDiamond: 71.5,
      arenaElo: 1358,
      speedTokPerSec: 45,
      ttftMs: 950,
      priceInPerM: 0.55,
      priceOutPerM: 2.19,
    },
    sources: [
      {
        sourceName: 'DeepSeek R1 Report & HuggingFace',
        url: 'https://github.com/deepseek-ai/DeepSeek-R1',
        retrievedAt: '2025-01-20',
        verified: true,
      },
    ],
    wins: 21,
    losses: 2,
    ties: 0,
    lastUpdated: '2025-01-22T14:00:00Z',
  },
  {
    id: 'openai-o1',
    name: 'OpenAI o1',
    version: '2024-12 Full Reasoning',
    org: 'OpenAI',
    orgShort: 'OAI',
    logoColor: '#059669',
    division: 'Reasoning & Math',
    license: 'Proprietary',
    contextWindow: '200,000 tokens',
    parameters: 'Deliberation RL Scaling',
    benchmarks: {
      sweBenchVerified: 48.9,
      humanEval: 92.4,
      mmluPro: 83.2,
      math500: 96.4,
      gpqaDiamond: 75.7,
      arenaElo: 1342,
      speedTokPerSec: 38,
      ttftMs: 1200,
      priceInPerM: 15.0,
      priceOutPerM: 60.0,
    },
    sources: [
      {
        sourceName: 'OpenAI o1 System Card',
        url: 'https://openai.com/index/learning-to-reason-with-llms/',
        retrievedAt: '2024-12-15',
        verified: true,
      },
    ],
    wins: 20,
    losses: 3,
    ties: 0,
    lastUpdated: '2024-12-16T10:00:00Z',
  },
  {
    id: 'gemini-1-5-pro',
    name: 'Gemini 1.5 Pro',
    version: '002 Release',
    org: 'Google DeepMind',
    orgShort: 'GOOG',
    logoColor: '#4285F4',
    division: 'Frontier Heavyweights',
    license: 'Proprietary',
    contextWindow: '2,000,000 tokens',
    parameters: 'Ultra Long MoE',
    benchmarks: {
      sweBenchVerified: 37.0,
      humanEval: 84.1,
      mmluPro: 72.8,
      math500: 67.7,
      gpqaDiamond: 58.5,
      arenaElo: 1289,
      speedTokPerSec: 68,
      ttftMs: 460,
      priceInPerM: 3.5,
      priceOutPerM: 10.5,
    },
    sources: [
      {
        sourceName: 'Google DeepMind Tech Report',
        url: 'https://deepmind.google/technologies/gemini/',
        retrievedAt: '2024-09-24',
        verified: true,
      },
    ],
    wins: 18,
    losses: 6,
    ties: 0,
    lastUpdated: '2024-09-25T11:00:00Z',
  },
  {
    id: 'gemini-2-0-flash',
    name: 'Gemini 2.0 Flash',
    version: 'Experimental SOTA',
    org: 'Google DeepMind',
    orgShort: 'GOOG',
    logoColor: '#3B82F6',
    division: 'Edge & Local',
    license: 'Proprietary',
    contextWindow: '1,000,000 tokens',
    parameters: 'High Throughput Native Multimodal',
    benchmarks: {
      sweBenchVerified: 41.2,
      humanEval: 89.8,
      mmluPro: 75.0,
      math500: 82.0,
      gpqaDiamond: 56.0,
      arenaElo: 1302,
      speedTokPerSec: 185,
      ttftMs: 190,
      priceInPerM: 0.10,
      priceOutPerM: 0.40,
    },
    sources: [
      {
        sourceName: 'Google AI Studio Leaderboard',
        url: 'https://ai.google.dev/',
        retrievedAt: '2024-12-15',
        verified: true,
      },
    ],
    wins: 17,
    losses: 4,
    ties: 0,
    lastUpdated: '2024-12-18T10:00:00Z',
  },
  {
    id: 'llama-3-1-405b',
    name: 'Llama 3.1 405B',
    version: 'Instruct FP16',
    org: 'Meta AI',
    orgShort: 'META',
    logoColor: '#0081FB',
    division: 'Open Source Cup',
    license: 'Open Weights',
    contextWindow: '128,000 tokens',
    parameters: '405B Dense Flagship',
    benchmarks: {
      sweBenchVerified: 38.0,
      humanEval: 89.0,
      mmluPro: 73.3,
      math500: 73.8,
      gpqaDiamond: 51.1,
      arenaElo: 1276,
      speedTokPerSec: 28,
      ttftMs: 620,
      priceInPerM: 1.5,
      priceOutPerM: 3.0,
    },
    sources: [
      {
        sourceName: 'Meta AI Llama 3.1 Paper',
        url: 'https://ai.meta.com/llama/',
        retrievedAt: '2024-07-23',
        verified: true,
      },
    ],
    wins: 17,
    losses: 7,
    ties: 1,
    lastUpdated: '2024-07-25T10:00:00Z',
  },
  {
    id: 'qwen-2-5-coder-32b',
    name: 'Qwen 2.5 Coder 32B',
    version: 'Instruct',
    org: 'Alibaba Cloud',
    orgShort: 'QWEN',
    logoColor: '#8B5CF6',
    division: 'Autonomous Coding',
    license: 'Apache 2.0',
    contextWindow: '128,000 tokens',
    parameters: '32B Dense Code Specialist',
    benchmarks: {
      sweBenchVerified: 35.8,
      humanEval: 92.7,
      mmluPro: 71.4,
      math500: 84.2,
      gpqaDiamond: 48.0,
      arenaElo: 1262,
      speedTokPerSec: 92,
      ttftMs: 280,
      priceInPerM: 0.20,
      priceOutPerM: 0.40,
    },
    sources: [
      {
        sourceName: 'Qwen 2.5 Coder Technical Report',
        url: 'https://github.com/QwenLM/Qwen2.5-Coder',
        retrievedAt: '2024-11-12',
        verified: true,
      },
    ],
    wins: 15,
    losses: 8,
    ties: 0,
    lastUpdated: '2024-11-15T10:00:00Z',
  },
  {
    id: 'devin-cognition',
    name: 'Devin',
    version: 'v2.1 Autonomous Engine',
    org: 'Cognition AI',
    orgShort: 'COG',
    logoColor: '#EC4899',
    division: 'Autonomous Coding',
    license: 'Proprietary',
    contextWindow: 'Infinite Shell State',
    parameters: 'Multi-turn Autonomous Agent',
    benchmarks: {
      sweBenchVerified: 89.4,
      humanEval: 95.0,
      mmluPro: 79.0,
      math500: 88.0,
      gpqaDiamond: 64.0,
      arenaElo: 1315,
      speedTokPerSec: 50,
      ttftMs: 500,
      priceInPerM: 5.0,
      priceOutPerM: 15.0,
    },
    sources: [
      {
        sourceName: 'Cognition AI Evaluation Logs',
        url: 'https://cognition.ai/blog',
        retrievedAt: '2025-01-15',
        verified: true,
      },
    ],
    wins: 16,
    losses: 3,
    ties: 0,
    lastUpdated: '2025-01-16T10:00:00Z',
  },
  {
    id: 'openai-o3',
    name: 'OpenAI o3',
    version: 'Frontier Reasoning Verifier',
    org: 'OpenAI',
    orgShort: 'OAI',
    logoColor: '#14B8A6',
    division: 'Reasoning & Math',
    license: 'Proprietary',
    contextWindow: '200,000 tokens',
    parameters: 'Test-Time Search & Verification Core',
    benchmarks: {
      sweBenchVerified: 71.7,
      humanEval: 96.8,
      mmluPro: 87.5,
      math500: 98.4,
      gpqaDiamond: 87.7,
      arenaElo: 1385,
      speedTokPerSec: 52,
      ttftMs: 850,
      priceInPerM: 15.0,
      priceOutPerM: 60.0,
    },
    sources: [
      {
        sourceName: 'OpenAI o3 Frontier Evaluation & AISPN Bridge',
        url: 'https://openai.com/',
        retrievedAt: '2025-02-01',
        verified: true,
        notes: 'Singularity Dunker — 71.7% SWE-bench Verified & 87.7% GPQA Diamond',
      },
    ],
    wins: 26,
    losses: 1,
    ties: 0,
    lastUpdated: '2025-02-01T12:00:00Z',
  },
  {
    id: 'cursor',
    name: 'Cursor',
    version: 'Predictive Multi-File Fusion',
    org: 'Anysphere',
    orgShort: 'CUR',
    logoColor: '#0091FF',
    division: 'Autonomous Coding',
    license: 'Proprietary',
    contextWindow: 'Codebase-Wide RAG + Shadow Workspace',
    parameters: 'Speculative Diff Edit Engine',
    benchmarks: {
      sweBenchVerified: 62.4,
      humanEval: 95.2,
      mmluPro: 80.5,
      math500: 86.0,
      gpqaDiamond: 66.0,
      arenaElo: 1340,
      speedTokPerSec: 165,
      ttftMs: 120,
      priceInPerM: 1.5,
      priceOutPerM: 5.0,
    },
    sources: [
      {
        sourceName: 'AISPN Trading Card Bridge',
        url: 'https://cursor.com/',
        retrievedAt: '2025-02-10',
        verified: true,
        notes: 'Predictive Diff Sprinter — Ghost-text completion & instant multi-file diffs',
      },
    ],
    wins: 21,
    losses: 3,
    ties: 0,
    lastUpdated: '2025-02-10T12:00:00Z',
  },
  {
    id: 'grok-3',
    name: 'Grok 3',
    version: 'Colossus 100k-GPU Flagship',
    org: 'xAI',
    orgShort: 'XAI',
    logoColor: '#3B82F6',
    division: 'Frontier Heavyweights',
    license: 'Proprietary',
    contextWindow: '1,000,000 tokens',
    parameters: 'Colossus Supercluster Dense + Think',
    benchmarks: {
      sweBenchVerified: 58.5,
      humanEval: 94.6,
      mmluPro: 84.8,
      math500: 95.8,
      gpqaDiamond: 79.2,
      arenaElo: 1402,
      speedTokPerSec: 118,
      ttftMs: 260,
      priceInPerM: 3.0,
      priceOutPerM: 15.0,
    },
    sources: [
      {
        sourceName: 'LMSYS Chatbot Arena & AISPN Card Bridge',
        url: 'https://x.ai/',
        retrievedAt: '2025-02-20',
        verified: true,
        notes: 'First model to cross 1400 Elo in Chatbot Arena; Frontier Quarterback',
      },
    ],
    wins: 23,
    losses: 2,
    ties: 0,
    lastUpdated: '2025-02-20T12:00:00Z',
  },
  {
    id: 'deepseek-v41-flash-1017',
    name: 'Deepseek V4.1 Flash 1017',
    version: 'Flash 1017 Supersonic',
    org: 'DeepSeek AI',
    orgShort: 'DSK',
    logoColor: '#06B6D4',
    division: 'Edge & Local',
    license: 'Open Weights',
    contextWindow: '256,000 tokens',
    parameters: 'Sub-Second Flash MoE Decoder',
    benchmarks: {
      sweBenchVerified: 51.4,
      humanEval: 93.2,
      mmluPro: 81.0,
      math500: 92.8,
      gpqaDiamond: 68.4,
      arenaElo: 1336,
      speedTokPerSec: 240,
      ttftMs: 110,
      priceInPerM: 0.10,
      priceOutPerM: 0.25,
    },
    sources: [
      {
        sourceName: 'AISPN Autonomous Curation Bridge',
        url: 'https://huggingface.co/deepseek-ai',
        retrievedAt: '2026-10-27',
        verified: true,
        notes: 'Supersonic Wide Receiver — Sub-second Flash token decoding & ionization arcs',
      },
    ],
    wins: 18,
    losses: 3,
    ties: 0,
    lastUpdated: '2026-10-27T15:00:00Z',
  },
  {
    id: 'flint',
    name: 'Flint',
    version: 'Recursive Symbolic v1',
    org: 'RecursiveSI',
    orgShort: 'RSI',
    logoColor: '#F97316',
    division: 'Reasoning & Math',
    license: 'Open Weights',
    contextWindow: '128,000 tokens',
    parameters: 'Recursive Symbolic Inference Engine',
    benchmarks: {
      sweBenchVerified: 56.2,
      humanEval: 94.8,
      mmluPro: 82.4,
      math500: 94.5,
      gpqaDiamond: 74.0,
      arenaElo: 1348,
      speedTokPerSec: 96,
      ttftMs: 240,
      priceInPerM: 0.50,
      priceOutPerM: 1.50,
    },
    sources: [
      {
        sourceName: 'AISPN Autonomous Curation Bridge',
        url: 'https://huggingface.co/',
        retrievedAt: '2026-10-27',
        verified: true,
        notes: 'Recursive Baseline Ace (Tennis) — Spark plasma drive & court vector graphs',
      },
    ],
    wins: 19,
    losses: 2,
    ties: 0,
    lastUpdated: '2026-10-27T15:30:00Z',
  },
];

class Database {
  private data: DatabaseSchema;

  constructor() {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }

    if (fs.existsSync(DB_FILE)) {
      try {
        const raw = fs.readFileSync(DB_FILE, 'utf-8');
        this.data = JSON.parse(raw);
        // Ensure any newly bridged INITIAL_MODELS are present in existing database.json
        let added = false;
        for (const seedModel of INITIAL_MODELS) {
          if (!this.data.models.some((m) => m.id === seedModel.id)) {
            this.data.models.push(seedModel);
            added = true;
          }
        }
        if (added) {
          this.save();
        }
      } catch (err) {
        console.error('Error reading database, creating fresh:', err);
        this.data = this.createDefaultData();
        this.save();
      }
    } else {
      this.data = this.createDefaultData();
      this.save();
    }
  }

  private createDefaultData(): DatabaseSchema {
    const prevRanks: Record<string, number> = {
      'deepseek-r1': 2,
      'claude-3-5-sonnet': 1,
      'openai-o1': 3,
      'gpt-4o': 4,
      'gemini-2-0-flash': 7,
      'deepseek-v3': 6,
      'gemini-1-5-pro': 5,
      'llama-3-1-405b': 8,
      'qwen-2-5-coder-32b': 9,
      'devin-cognition': 10,
    };

    return {
      models: INITIAL_MODELS,
      weights: DEFAULT_WEIGHTS,
      syncLogs: [
        {
          id: 'sync-init',
          source: 'System Pre-seed (SWE-bench & LMSYS Verified)',
          recordsUpdated: INITIAL_MODELS.length,
          timestamp: new Date().toISOString(),
          status: 'SUCCESS',
          details: 'Initialized baseline database with 10 verified frontier models and official evaluation runs.',
        },
      ],
      previousRanks: prevRanks,
    };
  }

  private save() {
    try {
      fs.writeFileSync(DB_FILE, JSON.stringify(this.data, null, 2), 'utf-8');
    } catch (err) {
      console.error('Failed to write database file:', err);
    }
  }

  public getModels(): ModelEntity[] {
    return this.data.models;
  }

  public getModelById(id: string): ModelEntity | undefined {
    return this.data.models.find((m) => m.id === id);
  }

  public saveModel(model: ModelEntity): ModelEntity {
    const index = this.data.models.findIndex((m) => m.id === model.id);
    if (index >= 0) {
      this.data.models[index] = { ...model, lastUpdated: new Date().toISOString() };
    } else {
      this.data.models.push({ ...model, lastUpdated: new Date().toISOString() });
    }
    this.save();
    return model;
  }

  public deleteModel(id: string): boolean {
    const prevLength = this.data.models.length;
    this.data.models = this.data.models.filter((m) => m.id !== id);
    if (this.data.models.length !== prevLength) {
      this.save();
      return true;
    }
    return false;
  }

  public getWeights(): RankingWeights {
    return this.data.weights;
  }

  public setWeights(weights: RankingWeights) {
    this.data.weights = weights;
    this.save();
  }

  public getSyncLogs(): ExternalSourceSyncLog[] {
    return this.data.syncLogs;
  }

  public addSyncLog(log: ExternalSourceSyncLog) {
    this.data.syncLogs.unshift(log);
    if (this.data.syncLogs.length > 50) {
      this.data.syncLogs.pop();
    }
    this.save();
  }

  public getPreviousRanks(): Record<string, number> {
    return this.data.previousRanks;
  }

  public updatePreviousRanks(ranks: Record<string, number>) {
    this.data.previousRanks = ranks;
    this.save();
  }
}

export const db = new Database();
