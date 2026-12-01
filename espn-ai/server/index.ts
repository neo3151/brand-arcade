import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import { execFile } from 'child_process';
import { db, DEFAULT_WEIGHTS } from './db';
import { generatePowerRankings } from './rankingEngine';
import { syncOnlineSources } from './sourcesFetcher';
import { simulateMatchup } from './simulator';
import { generateNeuralSpeech } from './ttsEngine';
import { autoWatcher } from './autoWatcher';
import { newsroom } from './multiAgentNewsroom';
import {
  COMBINE_DRILLS,
  pingRunnerEndpoint,
  executeLiveDrill,
  generateCombineReport,
  type CombineSessionReport,
} from './combineEngine';
import type { ModelEntity, RankingWeights } from './types';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Health Check
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'AISPN Backend Ranking Engine',
    timestamp: new Date().toISOString(),
  });
});

// 1. Models & Registry
app.get('/api/models', (_req, res) => {
  const models = db.getModels();
  res.json({ success: true, count: models.length, models });
});

app.get('/api/models/:id', (req, res) => {
  const model = db.getModelById(req.params.id);
  if (!model) {
    return res.status(404).json({ success: false, error: 'Model not found' });
  }
  res.json({ success: true, model });
});

app.post('/api/models', (req, res) => {
  const payload = req.body as Partial<ModelEntity>;
  if (!payload.name || !payload.org) {
    return res.status(400).json({ success: false, error: 'Model name and org are required.' });
  }

  const id = payload.id || payload.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const existing = db.getModelById(id);

  const model: ModelEntity = {
    id,
    name: payload.name,
    version: payload.version || 'v1.0 Release',
    org: payload.org,
    orgShort: payload.orgShort || payload.org.slice(0, 3).toUpperCase(),
    logoColor: payload.logoColor || '#CC0000',
    division: payload.division || 'Frontier Heavyweights',
    license: payload.license || 'Proprietary',
    contextWindow: payload.contextWindow || '128k',
    parameters: payload.parameters || 'Dense SOTA',
    benchmarks: {
      sweBenchVerified: payload.benchmarks?.sweBenchVerified ?? 40.0,
      humanEval: payload.benchmarks?.humanEval ?? 85.0,
      mmluPro: payload.benchmarks?.mmluPro ?? 70.0,
      math500: payload.benchmarks?.math500 ?? 75.0,
      gpqaDiamond: payload.benchmarks?.gpqaDiamond ?? 55.0,
      arenaElo: payload.benchmarks?.arenaElo ?? 1300,
      speedTokPerSec: payload.benchmarks?.speedTokPerSec ?? 60,
      ttftMs: payload.benchmarks?.ttftMs ?? 400,
      priceInPerM: payload.benchmarks?.priceInPerM ?? 2.5,
      priceOutPerM: payload.benchmarks?.priceOutPerM ?? 10.0,
    },
    sources: payload.sources || [
      {
        sourceName: 'Manual User Input / GM Desk',
        retrievedAt: new Date().toISOString().split('T')[0],
        verified: true,
        notes: 'Entered via AISPN GM Front Office Desk',
      },
    ],
    wins: payload.wins ?? existing?.wins ?? 10,
    losses: payload.losses ?? existing?.losses ?? 2,
    ties: payload.ties ?? existing?.ties ?? 0,
    lastUpdated: new Date().toISOString(),
  };

  db.saveModel(model);
  res.json({ success: true, model });
});

app.delete('/api/models/:id', (req, res) => {
  const deleted = db.deleteModel(req.params.id);
  if (!deleted) {
    return res.status(404).json({ success: false, error: 'Model not found' });
  }
  res.json({ success: true, message: `Model ${req.params.id} deleted` });
});

// 2. Computed Power Rankings
app.get('/api/rankings', (_req, res) => {
  const models = db.getModels();
  const weights = db.getWeights();
  const rankings = generatePowerRankings(models, weights);
  res.json({ success: true, rankings, weights, totalRanked: rankings.length });
});

app.get('/api/rankings/weights', (_req, res) => {
  res.json({ success: true, weights: db.getWeights() });
});

app.put('/api/rankings/weights', (req, res) => {
  const incoming = req.body as Partial<RankingWeights>;
  const current = db.getWeights();
  const updated: RankingWeights = {
    coding: typeof incoming.coding === 'number' ? incoming.coding : current.coding,
    reasoning: typeof incoming.reasoning === 'number' ? incoming.reasoning : current.reasoning,
    knowledge: typeof incoming.knowledge === 'number' ? incoming.knowledge : current.knowledge,
    arenaElo: typeof incoming.arenaElo === 'number' ? incoming.arenaElo : current.arenaElo,
    efficiency: typeof incoming.efficiency === 'number' ? incoming.efficiency : current.efficiency,
  };

  db.setWeights(updated);
  const models = db.getModels();
  const rankings = generatePowerRankings(models, updated);
  res.json({ success: true, weights: updated, rankings });
});

// Reset weights to default
app.post('/api/rankings/weights/reset', (_req, res) => {
  db.setWeights(DEFAULT_WEIGHTS);
  const models = db.getModels();
  const rankings = generatePowerRankings(models, DEFAULT_WEIGHTS);
  res.json({ success: true, weights: DEFAULT_WEIGHTS, rankings });
});

// 3. Online Sources Ingestion
app.post('/api/sync-sources', async (req, res) => {
  try {
    const { source } = req.body || {};
    const results = await syncOnlineSources(source);
    const rankings = generatePowerRankings(db.getModels(), db.getWeights());
    res.json({
      success: true,
      message: 'Online benchmark sync completed',
      results,
      updatedRankings: rankings,
    });
  } catch (err: any) {
    console.error('Error syncing online sources:', err);
    res.status(500).json({ success: false, error: err.message || 'Sync failed' });
  }
});

app.get('/api/sync-logs', (_req, res) => {
  res.json({ success: true, logs: db.getSyncLogs() });
});

// 4. Matchup Simulation Engine
app.post('/api/simulate-matchup', (req, res) => {
  try {
    const { model1Id, model2Id, venue } = req.body;
    if (!model1Id || !model2Id) {
      return res.status(400).json({ success: false, error: 'model1Id and model2Id are required' });
    }
    const matchup = simulateMatchup(model1Id, model2Id, venue);
    res.json({ success: true, matchup });
  } catch (err: any) {
    res.status(400).json({ success: false, error: err.message });
  }
});

// 5. AI Scouting Combine & Model Runner Connector
app.get('/api/combine/drills', (_req, res) => {
  res.json({ success: true, drills: COMBINE_DRILLS });
});

app.post('/api/combine/ping', async (req, res) => {
  const { endpointUrl, apiKey } = req.body;
  if (!endpointUrl) {
    return res.status(400).json({ success: false, message: 'endpointUrl is required' });
  }
  const result = await pingRunnerEndpoint(endpointUrl, apiKey);
  res.json(result);
});

app.post('/api/combine/run', async (req, res) => {
  try {
    const { endpointUrl, modelName, runnerType = 'LM Studio', apiKey } = req.body;
    if (!endpointUrl || !modelName) {
      return res.status(400).json({
        success: false,
        error: 'Both endpointUrl and modelName are required.',
      });
    }

    const drillResults = [];
    for (const drill of COMBINE_DRILLS) {
      const result = await executeLiveDrill(drill, endpointUrl, modelName, apiKey);
      drillResults.push(result);
    }

    const report = generateCombineReport(modelName, endpointUrl, runnerType, drillResults);
    res.json({ success: true, report });
  } catch (err: any) {
    console.error('Error running combine drills:', err);
    res.status(500).json({ success: false, error: err.message || 'Combine execution failed' });
  }
});

app.post('/api/combine/register-prospect', (req, res) => {
  try {
    const { report } = req.body as { report: CombineSessionReport };
    if (!report || !report.modelName) {
      return res.status(400).json({ success: false, error: 'Valid combine report is required' });
    }

    const id = `prospect-${report.modelName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
    const speedDrill = report.drillResults.find((d) => d.category === 'SPEED');

    const newProspect: ModelEntity = {
      id,
      name: report.modelName,
      version: `${report.runnerType} Local Checkpoint`,
      org: `${report.runnerType} Scout`,
      orgShort: report.runnerType.slice(0, 3).toUpperCase(),
      logoColor: '#10B981',
      division: 'Edge & Local',
      license: 'Open Weights',
      contextWindow: '32k / Local Context',
      parameters: 'Scouted Local Prospect',
      benchmarks: {
        sweBenchVerified: Math.round(report.scores.codingScore * 0.45 * 10) / 10,
        humanEval: report.scores.codingScore,
        math500: report.scores.reasoningScore,
        gpqaDiamond: Math.round(report.scores.reasoningScore * 0.7 * 10) / 10,
        mmluPro: report.scores.toolScore,
        arenaElo: Math.round(1240 + report.scores.compositeCombineGrade * 0.9),
        speedTokPerSec: speedDrill?.tokPerSec || 50,
        ttftMs: speedDrill?.ttftMs || 350,
        priceInPerM: 0.0,
        priceOutPerM: 0.0, // Local runner is free
      },
      sources: [
        {
          sourceName: `${report.runnerType} Live Combine Drill`,
          url: report.endpointUrl,
          retrievedAt: new Date().toISOString().split('T')[0],
          verified: true,
          notes: `Draft Tier: ${report.draftTier} (${report.scores.compositeCombineGrade}/100 Grade)`,
        },
      ],
      wins: 8,
      losses: 2,
      ties: 0,
      lastUpdated: new Date().toISOString(),
    };

    db.saveModel(newProspect);
    const updatedRankings = generatePowerRankings(db.getModels(), db.getWeights());

    res.json({
      success: true,
      message: `Registered ${report.modelName} into active AISPN Model Registry & Power Rankings!`,
      model: newProspect,
      updatedRankings,
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 6. Neural Studio Audio TTS Engine
app.post('/api/tts/speak', async (req, res) => {
  try {
    const { text, voice, provider, apiKey, speed } = req.body;
    if (!text) {
      return res.status(400).json({ success: false, error: 'Text is required' });
    }

    const result = await generateNeuralSpeech({ text, voice, provider, apiKey, speed });

    if (result.error) {
      return res.status(result.error === 'NO_KEY' ? 401 : 500).json({
        success: false,
        error: result.error,
      });
    }

    if (result.audioBuffer) {
      res.setHeader('Content-Type', result.contentType || 'audio/mpeg');
      res.setHeader('Content-Length', result.audioBuffer.length);
      return res.send(result.audioBuffer);
    }

    res.status(500).json({ success: false, error: 'No audio generated' });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 7. Autonomous Ingestion & Drop Watcher Daemon
app.get('/api/watcher/status', (_req, res) => {
  res.json({
    success: true,
    config: autoWatcher.getConfig(),
    feeds: autoWatcher.getMonitoredFeeds(),
    events: autoWatcher.getDetectedEvents(),
  });
});

app.post('/api/watcher/config', (req, res) => {
  const updated = autoWatcher.updateConfig(req.body);
  res.json({ success: true, config: updated });
});

app.post('/api/watcher/scan-now', async (_req, res) => {
  try {
    const result = await autoWatcher.runScanNow();
    res.json({ success: true, ...result });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 8. Multi-Agent Newsroom & Editorial Bureau
app.get('/api/agents/status', (_req, res) => {
  res.json({
    success: true,
    newsroom: newsroom.getStatus(),
  });
});

app.post('/api/agents/run-cycle', async (_req, res) => {
  try {
    const result = await newsroom.executeNewsroomCycle();
    res.json({
      success: true,
      result,
      newsroom: newsroom.getStatus(),
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 9. AISPN Trading Card Roster & Autonomous Python Pipeline Bridge
const SCRATCH_AISPN_DIR = '/Users/sam/.gemini/antigravity-ide/scratch/aispn';
const SCRATCH_CARDS_JSON = path.join(SCRATCH_AISPN_DIR, 'cards.json');
const PUBLIC_CARDS_JSON = path.join(process.cwd(), 'public', 'cards', 'cards.json');

function loadBridgedCards(): any[] {
  const sourcePath = fs.existsSync(SCRATCH_CARDS_JSON) ? SCRATCH_CARDS_JSON : PUBLIC_CARDS_JSON;
  if (!fs.existsSync(sourcePath)) return [];
  try {
    const raw = JSON.parse(fs.readFileSync(sourcePath, 'utf-8'));
    return raw.map((c: any, idx: number) => {
      const fname = path.basename(c.image || '');
      return {
        ...c,
        card_number: idx + 1,
        image_url: fname ? `/cards/${fname}` : c.image_url || '',
      };
    });
  } catch (err) {
    console.error('Failed to read bridged cards.json:', err);
    return [];
  }
}

function upsertCardsIntoRegistry(cards: any[]) {
  for (const c of cards) {
    if (!c.id || !c.name) continue;
    const existing = db.getModelById(c.id);
    if (!existing) {
      const stats = c.stats || {};
      const codingVal = stats.coding || 92;
      const reasoningVal = stats.reasoning || 92;
      const speedVal = stats.speed || 90;
      db.saveModel({
        id: c.id,
        name: c.name,
        version: `${c.role || 'Frontier Athlete'} (${c.sport || 'Athletics'})`,
        org: c.developer || 'Frontier Lab',
        orgShort: (c.developer || 'AI').slice(0, 3).toUpperCase(),
        logoColor: c.accent_color || '#3B82F6',
        division: 'Frontier Heavyweights',
        license: 'Proprietary',
        contextWindow: '200,000 tokens',
        parameters: c.uniform || 'Cybernetic Exoskeleton',
        benchmarks: {
          sweBenchVerified: Math.round((codingVal - 40) * 10) / 10,
          humanEval: codingVal,
          mmluPro: Math.round(reasoningVal * 0.85 * 10) / 10,
          math500: reasoningVal,
          gpqaDiamond: Math.round(reasoningVal * 0.75 * 10) / 10,
          arenaElo: 1200 + Math.round(((codingVal + reasoningVal + speedVal) / 3) * 1.8),
          speedTokPerSec: speedVal * 1.5,
          ttftMs: 280,
          priceInPerM: 1.5,
          priceOutPerM: 6.0,
        },
        sources: [
          {
            sourceName: 'AISPN Autonomous Trading Card Pipeline',
            retrievedAt: new Date().toISOString().split('T')[0],
            verified: true,
            notes: `${c.role} (${c.sport}) — ${c.tech_specialty || ''}`,
          },
        ],
        wins: 15,
        losses: 3,
        ties: 0,
        lastUpdated: new Date().toISOString(),
      });
    }
  }
}

app.get('/api/cards', (_req, res) => {
  const cards = loadBridgedCards();
  upsertCardsIntoRegistry(cards);
  res.json({ success: true, count: cards.length, cards });
});

app.post('/api/cards/sync', (req, res) => {
  const incoming = req.body?.cards || loadBridgedCards();
  upsertCardsIntoRegistry(incoming);
  res.json({ success: true, count: incoming.length });
});

app.post('/api/cards/curate', (req, res) => {
  const { name, developer } = req.body || {};
  const pythonBin = path.join(SCRATCH_AISPN_DIR, '.venv', 'bin', 'python3');
  const pipelinePy = path.join(SCRATCH_AISPN_DIR, 'pipeline.py');

  const args = name
    ? [pipelinePy, 'add', String(name), '--developer', String(developer || 'Frontier Lab'), '--no-commit']
    : [pipelinePy, 'run', '--no-commit'];

  execFile(pythonBin, args, { cwd: SCRATCH_AISPN_DIR, timeout: 45000 }, (err, stdout, stderr) => {
    if (err) {
      return res.status(500).json({
        success: false,
        error: stderr || err.message || 'Pipeline execution failed',
        stdout,
      });
    }
    const cards = loadBridgedCards();
    upsertCardsIntoRegistry(cards);
    const newest = cards[cards.length - 1];
    res.json({
      success: true,
      message: `Curated and synced ${newest?.name || 'model'} into AISPN!`,
      card: newest,
      cards,
      stdout,
    });
  });
});

app.listen(PORT, () => {
  console.log(`⚡️ AISPN Backend Ranking Engine running on http://localhost:${PORT}`);
});
