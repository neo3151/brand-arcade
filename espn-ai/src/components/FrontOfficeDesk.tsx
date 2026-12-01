import { useState } from 'react';
import type { ModelEntity, RankingWeights, ExternalSourceSyncLog } from '../../server/types';
import type { Game } from '../types';
import { RefreshCw, Sliders, Database, Swords, Plus, Check, Sparkles, ExternalLink, Globe } from 'lucide-react';
import confetti from 'canvas-confetti';

interface FrontOfficeDeskProps {
  models: ModelEntity[];
  weights: RankingWeights;
  syncLogs: ExternalSourceSyncLog[];
  onUpdateWeights: (newWeights: RankingWeights) => Promise<void>;
  onSyncSources: (source?: string) => Promise<void>;
  onSaveModel: (model: Partial<ModelEntity>) => Promise<void>;
  onSimulateAndPublish: (model1Id: string, model2Id: string, venue?: string) => Promise<Game | null>;
  isSyncing: boolean;
}

export const FrontOfficeDesk = ({
  models,
  weights,
  syncLogs,
  onUpdateWeights,
  onSyncSources,
  onSaveModel,
  onSimulateAndPublish,
  isSyncing,
}: FrontOfficeDeskProps) => {
  const [activeSubTab, setActiveSubTab] = useState<'roster' | 'weights' | 'sources' | 'simulator'>('roster');

  // Weight adjustments state
  const [localWeights, setLocalWeights] = useState<RankingWeights>(weights);
  const [weightsSaved, setWeightsSaved] = useState(false);

  // Model Form Modal State
  const [showAddModel, setShowAddModel] = useState(false);
  const [editingModelId, setEditingModelId] = useState<string | null>(null);
  const [formName, setFormName] = useState('');
  const [formOrg, setFormOrg] = useState('');
  const [formOrgShort, setFormOrgShort] = useState('');
  const [formDivision, setFormDivision] = useState<ModelEntity['division']>('Frontier Heavyweights');
  const [formSwe, setFormSwe] = useState<number>(45.0);
  const [formHumanEval, setFormHumanEval] = useState<number>(90.0);
  const [formMath, setFormMath] = useState<number>(80.0);
  const [formGpqa, setFormGpqa] = useState<number>(60.0);
  const [formMmlu, setFormMmlu] = useState<number>(75.0);
  const [formElo, setFormElo] = useState<number>(1310);
  const [formSpeed, setFormSpeed] = useState<number>(80);
  const [formPriceIn, setFormPriceIn] = useState<number>(2.5);
  const [formPriceOut, setFormPriceOut] = useState<number>(10.0);
  const [formCitationUrl, setFormCitationUrl] = useState<string>('https://');
  const [formCitationNotes, setFormCitationNotes] = useState<string>('Verified benchmark submission');

  // Simulator State
  const [simModel1, setSimModel1] = useState<string>(models[0]?.id || 'claude-3-5-sonnet');
  const [simModel2, setSimModel2] = useState<string>(models[1]?.id || 'gpt-4o');
  const [simVenue, setSimVenue] = useState<string>('LMSYS Arena Center Court');
  const [isSimulating, setIsSimulating] = useState(false);
  const [simulationResult, setSimulationResult] = useState<Game | null>(null);

  // Handle Preset Weights
  const applyPreset = (presetName: 'balanced' | 'coding' | 'reasoning' | 'value') => {
    let preset: RankingWeights = { coding: 0.35, reasoning: 0.25, knowledge: 0.15, arenaElo: 0.15, efficiency: 0.10 };
    if (presetName === 'coding') {
      preset = { coding: 0.55, reasoning: 0.15, knowledge: 0.10, arenaElo: 0.10, efficiency: 0.10 };
    } else if (presetName === 'reasoning') {
      preset = { coding: 0.20, reasoning: 0.50, knowledge: 0.15, arenaElo: 0.10, efficiency: 0.05 };
    } else if (presetName === 'value') {
      preset = { coding: 0.25, reasoning: 0.20, knowledge: 0.10, arenaElo: 0.10, efficiency: 0.35 };
    }
    setLocalWeights(preset);
  };

  const handleSaveWeights = async () => {
    await onUpdateWeights(localWeights);
    setWeightsSaved(true);
    setTimeout(() => setWeightsSaved(false), 2000);
  };

  const handleOpenEdit = (m: ModelEntity) => {
    setEditingModelId(m.id);
    setFormName(m.name);
    setFormOrg(m.org);
    setFormOrgShort(m.orgShort);
    setFormDivision(m.division);
    setFormSwe(m.benchmarks.sweBenchVerified ?? 40);
    setFormHumanEval(m.benchmarks.humanEval ?? 85);
    setFormMath(m.benchmarks.math500 ?? 75);
    setFormGpqa(m.benchmarks.gpqaDiamond ?? 55);
    setFormMmlu(m.benchmarks.mmluPro ?? 70);
    setFormElo(m.benchmarks.arenaElo ?? 1300);
    setFormSpeed(m.benchmarks.speedTokPerSec ?? 60);
    setFormPriceIn(m.benchmarks.priceInPerM ?? 2.5);
    setFormPriceOut(m.benchmarks.priceOutPerM ?? 10);
    setFormCitationUrl(m.sources[0]?.url || 'https://');
    setFormCitationNotes(m.sources[0]?.notes || 'Verified benchmark submission');
    setShowAddModel(true);
  };

  const handleSubmitModel = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload: Partial<ModelEntity> = {
      id: editingModelId || formName.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      name: formName,
      org: formOrg,
      orgShort: formOrgShort || formOrg.slice(0, 3).toUpperCase(),
      division: formDivision,
      benchmarks: {
        sweBenchVerified: Number(formSwe),
        humanEval: Number(formHumanEval),
        math500: Number(formMath),
        gpqaDiamond: Number(formGpqa),
        mmluPro: Number(formMmlu),
        arenaElo: Number(formElo),
        speedTokPerSec: Number(formSpeed),
        priceInPerM: Number(formPriceIn),
        priceOutPerM: Number(formPriceOut),
      },
      sources: [
        {
          sourceName: 'AISPN GM Front Office Desk',
          url: formCitationUrl,
          retrievedAt: new Date().toISOString().split('T')[0],
          verified: true,
          notes: formCitationNotes,
        },
      ],
    };

    await onSaveModel(payload);
    setShowAddModel(false);
    setEditingModelId(null);
  };

  const handleRunSimulation = async () => {
    if (simModel1 === simModel2) return;
    setIsSimulating(true);
    const result = await onSimulateAndPublish(simModel1, simModel2, simVenue);
    setIsSimulating(false);
    if (result) {
      setSimulationResult(result);
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
      });
    }
  };

  return (
    <div className="space-y-8">
      {/* Front Office Header */}
      <div className="bg-gradient-to-r from-[#171a25] via-[#212433] to-[#12141c] border border-[#2b2e40] rounded-xl p-6 sm:p-8 shadow-2xl relative overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2 text-red-500 font-['Oswald'] text-xs font-bold uppercase tracking-wider mb-1">
              <Database className="w-4 h-4" />
              <span>AISPN FRONT OFFICE & BACKEND RANKING ENGINE</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-['Oswald'] tracking-wide">
              GM Desk: Benchmark Registry & Ingestion Pipeline
            </h1>
            <p className="text-gray-400 text-xs mt-1 max-w-2xl leading-relaxed">
              Input actual benchmark scores from lab evaluations alongside live feeds from LMSYS Chatbot Arena, SWE-bench Verified, and Artificial Analysis.
            </p>
          </div>

          {/* Quick 1-Click Online Sync Button */}
          <div className="flex items-center space-x-3">
            <button
              onClick={() => onSyncSources('all')}
              disabled={isSyncing}
              className="bg-[#CC0000] hover:bg-red-700 disabled:opacity-50 text-white font-['Oswald'] text-xs font-bold uppercase tracking-wider px-4 py-2.5 rounded-lg shadow-lg flex items-center space-x-2 transition"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
              <span>{isSyncing ? 'Syncing Online Feeds...' : 'Sync Live Sources'}</span>
            </button>
          </div>
        </div>

        {/* Sub-tab Navigation */}
        <div className="mt-6 pt-4 border-t border-[#292c3d] flex space-x-2 overflow-x-auto no-scrollbar font-['Oswald'] text-xs uppercase font-bold tracking-wide">
          <button
            onClick={() => setActiveSubTab('roster')}
            className={`px-3 py-1.5 rounded-lg transition flex items-center space-x-1.5 ${
              activeSubTab === 'roster' ? 'bg-[#CC0000] text-white' : 'bg-[#151722] text-gray-400 hover:text-white'
            }`}
          >
            <Database className="w-3.5 h-3.5" />
            <span>Model Registry ({models.length})</span>
          </button>

          <button
            onClick={() => setActiveSubTab('weights')}
            className={`px-3 py-1.5 rounded-lg transition flex items-center space-x-1.5 ${
              activeSubTab === 'weights' ? 'bg-[#CC0000] text-white' : 'bg-[#151722] text-gray-400 hover:text-white'
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>Ranking Formula Weights</span>
          </button>

          <button
            onClick={() => setActiveSubTab('sources')}
            className={`px-3 py-1.5 rounded-lg transition flex items-center space-x-1.5 ${
              activeSubTab === 'sources' ? 'bg-[#CC0000] text-white' : 'bg-[#151722] text-gray-400 hover:text-white'
            }`}
          >
            <Globe className="w-3.5 h-3.5" />
            <span>Online Ingestion Feeds</span>
          </button>

          <button
            onClick={() => setActiveSubTab('simulator')}
            className={`px-3 py-1.5 rounded-lg transition flex items-center space-x-1.5 ${
              activeSubTab === 'simulator' ? 'bg-[#CC0000] text-white' : 'bg-[#151722] text-gray-400 hover:text-white'
            }`}
          >
            <Swords className="w-3.5 h-3.5 text-amber-400" />
            <span>Head-to-Head Simulator</span>
          </button>
        </div>
      </div>

      {/* 1. MODEL ROSTER TAB */}
      {activeSubTab === 'roster' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-['Oswald'] text-lg font-bold text-white uppercase tracking-wider">
              Active Model Registry & Verified Data Points
            </h3>
            <button
              onClick={() => {
                setEditingModelId(null);
                setFormName('');
                setFormOrg('');
                setShowAddModel(true);
              }}
              className="bg-[#232635] hover:bg-[#2e3247] border border-[#3b415a] text-gray-200 text-xs font-semibold px-3 py-1.5 rounded-md flex items-center space-x-1.5 transition"
            >
              <Plus className="w-3.5 h-3.5 text-emerald-400" />
              <span>Input New Model Prospect</span>
            </button>
          </div>

          <div className="bg-[#141620] border border-[#252837] rounded-xl overflow-hidden shadow-xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-[#11131a] text-[11px] font-mono text-gray-400 uppercase border-b border-[#242738]">
                    <th className="py-3 px-4">Model & Lab</th>
                    <th className="py-3 px-3 text-center">Division</th>
                    <th className="py-3 px-3 text-center">SWE-bench</th>
                    <th className="py-3 px-3 text-center">MATH 500</th>
                    <th className="py-3 px-3 text-center">HumanEval</th>
                    <th className="py-3 px-3 text-center">Arena Elo</th>
                    <th className="py-3 px-3 text-center">Throughput</th>
                    <th className="py-3 px-3 text-center">Price / MTok</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#202230]">
                  {models.map((m) => (
                    <tr key={m.id} className="hover:bg-[#1a1d29] transition">
                      <td className="py-3 px-4">
                        <div className="flex items-center space-x-2">
                          <span
                            className="w-2.5 h-2.5 rounded shrink-0 shadow"
                            style={{ backgroundColor: m.logoColor }}
                          />
                          <div>
                            <div className="font-['Oswald'] font-bold text-white text-sm">
                              {m.name}
                            </div>
                            <div className="text-[10px] text-gray-400 font-mono">
                              {m.org} • {m.license}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="py-3 px-3 text-center font-mono text-gray-400 text-[11px]">
                        {m.division}
                      </td>

                      <td className="py-3 px-3 text-center font-mono font-bold text-emerald-400 bg-emerald-950/10">
                        {m.benchmarks.sweBenchVerified ? `${m.benchmarks.sweBenchVerified}%` : '—'}
                      </td>

                      <td className="py-3 px-3 text-center font-mono font-bold text-purple-400">
                        {m.benchmarks.math500 ? `${m.benchmarks.math500}%` : '—'}
                      </td>

                      <td className="py-3 px-3 text-center font-mono text-gray-300">
                        {m.benchmarks.humanEval ? `${m.benchmarks.humanEval}%` : '—'}
                      </td>

                      <td className="py-3 px-3 text-center font-mono font-bold text-amber-400">
                        {m.benchmarks.arenaElo || '—'}
                      </td>

                      <td className="py-3 px-3 text-center font-mono text-gray-300">
                        {m.benchmarks.speedTokPerSec ? `${m.benchmarks.speedTokPerSec} t/s` : '—'}
                      </td>

                      <td className="py-3 px-3 text-center font-mono text-gray-400">
                        ${m.benchmarks.priceOutPerM ?? '—'}
                      </td>

                      <td className="py-3 px-4 text-right">
                        <button
                          onClick={() => handleOpenEdit(m)}
                          className="text-red-400 hover:text-red-300 font-bold font-mono text-[11px]"
                        >
                          Edit Stats
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 2. RANKING WEIGHTS TAB */}
      {activeSubTab === 'weights' && (
        <div className="bg-[#141620] border border-[#252837] rounded-xl p-6 shadow-xl space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#222432]">
            <div>
              <h3 className="font-['Oswald'] text-lg font-bold text-white uppercase tracking-wider">
                Ranking Algorithm Tuning Room
              </h3>
              <p className="text-gray-400 text-xs">
                Adjust how much weight each evaluation domain carries in the final composite power ranking score.
              </p>
            </div>

            <div className="flex items-center space-x-2">
              <span className="text-[11px] font-mono text-gray-400 mr-1">Presets:</span>
              <button
                onClick={() => applyPreset('balanced')}
                className="bg-[#1b1d28] hover:bg-[#252837] text-gray-300 text-xs font-semibold px-2.5 py-1 rounded border border-[#2c2f40]"
              >
                Championship Balance
              </button>
              <button
                onClick={() => applyPreset('coding')}
                className="bg-[#1b1d28] hover:bg-[#252837] text-gray-300 text-xs font-semibold px-2.5 py-1 rounded border border-[#2c2f40]"
              >
                Coding Heavy (55%)
              </button>
              <button
                onClick={() => applyPreset('reasoning')}
                className="bg-[#1b1d28] hover:bg-[#252837] text-gray-300 text-xs font-semibold px-2.5 py-1 rounded border border-[#2c2f40]"
              >
                Reasoning & Math (50%)
              </button>
              <button
                onClick={() => applyPreset('value')}
                className="bg-[#1b1d28] hover:bg-[#252837] text-gray-300 text-xs font-semibold px-2.5 py-1 rounded border border-[#2c2f40]"
              >
                Salary-Cap Value (35%)
              </button>
            </div>
          </div>

          {/* Sliders */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-[#10121a] p-4 rounded-lg border border-[#242738] space-y-2">
              <div className="flex justify-between text-xs font-mono">
                <span className="text-gray-300 font-bold">Coding Ability (SWE-bench & HumanEval)</span>
                <span className="text-emerald-400 font-bold">{Math.round(localWeights.coding * 100)}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={Math.round(localWeights.coding * 100)}
                onChange={(e) => setLocalWeights({ ...localWeights, coding: Number(e.target.value) / 100 })}
                className="w-full accent-red-600"
              />
            </div>

            <div className="bg-[#10121a] p-4 rounded-lg border border-[#242738] space-y-2">
              <div className="flex justify-between text-xs font-mono">
                <span className="text-gray-300 font-bold">Reasoning & Math (MATH 500 & GPQA Diamond)</span>
                <span className="text-purple-400 font-bold">{Math.round(localWeights.reasoning * 100)}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={Math.round(localWeights.reasoning * 100)}
                onChange={(e) => setLocalWeights({ ...localWeights, reasoning: Number(e.target.value) / 100 })}
                className="w-full accent-red-600"
              />
            </div>

            <div className="bg-[#10121a] p-4 rounded-lg border border-[#242738] space-y-2">
              <div className="flex justify-between text-xs font-mono">
                <span className="text-gray-300 font-bold">General Knowledge (MMLU-Pro)</span>
                <span className="text-blue-400 font-bold">{Math.round(localWeights.knowledge * 100)}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={Math.round(localWeights.knowledge * 100)}
                onChange={(e) => setLocalWeights({ ...localWeights, knowledge: Number(e.target.value) / 100 })}
                className="w-full accent-red-600"
              />
            </div>

            <div className="bg-[#10121a] p-4 rounded-lg border border-[#242738] space-y-2">
              <div className="flex justify-between text-xs font-mono">
                <span className="text-gray-300 font-bold">LMSYS Arena Community Elo</span>
                <span className="text-amber-400 font-bold">{Math.round(localWeights.arenaElo * 100)}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={Math.round(localWeights.arenaElo * 100)}
                onChange={(e) => setLocalWeights({ ...localWeights, arenaElo: Number(e.target.value) / 100 })}
                className="w-full accent-red-600"
              />
            </div>

            <div className="bg-[#10121a] p-4 rounded-lg border border-[#242738] space-y-2 md:col-span-2">
              <div className="flex justify-between text-xs font-mono">
                <span className="text-gray-300 font-bold">Salary-Cap Efficiency (Cost per MTok & Latency)</span>
                <span className="text-emerald-400 font-bold">{Math.round(localWeights.efficiency * 100)}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={Math.round(localWeights.efficiency * 100)}
                onChange={(e) => setLocalWeights({ ...localWeights, efficiency: Number(e.target.value) / 100 })}
                className="w-full accent-red-600"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              onClick={handleSaveWeights}
              className="bg-[#CC0000] hover:bg-red-700 text-white font-['Oswald'] text-sm tracking-wide font-bold px-6 py-2.5 rounded-lg shadow flex items-center space-x-2"
            >
              {weightsSaved ? (
                <>
                  <Check className="w-4 h-4 text-emerald-300" />
                  <span>Weights Saved & Rankings Recalculated!</span>
                </>
              ) : (
                <>
                  <Sliders className="w-4 h-4" />
                  <span>Recalculate Power Rankings</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* 3. ONLINE SOURCES & AUTONOMOUS INGESTION TAB */}
      {activeSubTab === 'sources' && (
        <div className="space-y-6">
          {/* Autonomous Daemon Controller Card */}
          <div className="bg-[#141620] border-2 border-emerald-500/50 rounded-xl p-6 shadow-xl space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#222432]">
              <div>
                <div className="flex items-center space-x-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping"></span>
                  <h3 className="font-['Oswald'] text-lg font-bold text-white uppercase tracking-wider">
                    Autonomous Ingestion Daemon & Live Watcher
                  </h3>
                </div>
                <p className="text-xs text-gray-400 mt-0.5">
                  Background worker automatically monitors leaderboards, arXiv papers, and Hugging Face trending models, drafts game recaps, and dispatches Boomer&apos;s commentary.
                </p>
              </div>

              <button
                onClick={() => onSyncSources('all')}
                disabled={isSyncing}
                className="bg-[#CC0000] hover:bg-red-700 disabled:opacity-50 text-white font-['Oswald'] text-xs uppercase font-bold tracking-wider px-4 py-2 rounded-lg shadow flex items-center space-x-1.5"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
                <span>{isSyncing ? 'Scanning Feeds...' : 'Run Full Web Scan Now'}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs font-mono">
              <div className="bg-[#0f1118] p-3 rounded-lg border border-[#222536]">
                <div className="text-[10px] text-gray-500 uppercase font-bold">DAEMON STATUS</div>
                <div className="font-['Oswald'] text-base font-bold text-emerald-400 mt-0.5 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                  SELF-MANAGED & ACTIVE
                </div>
                <div className="text-[11px] text-gray-400 mt-1">Polling every 60m</div>
              </div>

              <div className="bg-[#0f1118] p-3 rounded-lg border border-[#222536]">
                <div className="text-[10px] text-gray-500 uppercase font-bold">MONITORED FEEDS</div>
                <div className="font-['Oswald'] text-base font-bold text-white mt-0.5">
                  5 LIVE AI SOURCES
                </div>
                <div className="text-[11px] text-gray-400 mt-1">LMSYS • SWE-bench • HF • arXiv</div>
              </div>

              <div className="bg-[#0f1118] p-3 rounded-lg border border-[#222536]">
                <div className="text-[10px] text-gray-500 uppercase font-bold">AUTO-EDITORIAL PIPELINE</div>
                <div className="font-['Oswald'] text-base font-bold text-amber-400 mt-0.5">
                  BOOMER HAYES AI
                </div>
                <div className="text-[11px] text-gray-400 mt-1">Instant sports commentary generation</div>
              </div>
            </div>
          </div>

          {/* Connected Sources Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-[#141620] border border-[#262837] p-4 rounded-xl space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-['Oswald'] font-bold text-white text-base">LMSYS Arena</span>
                <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
              </div>
              <p className="text-xs text-gray-400">
                Crowdsourced blind A/B battle ratings from chat.lmsys.org.
              </p>
              <button
                onClick={() => onSyncSources('lmsys')}
                disabled={isSyncing}
                className="text-red-400 hover:text-red-300 text-xs font-mono font-bold flex items-center space-x-1"
              >
                <span>Trigger Arena Pull</span>
                <ExternalLink className="w-3 h-3 ml-1" />
              </button>
            </div>

            <div className="bg-[#141620] border border-[#262837] p-4 rounded-xl space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-['Oswald'] font-bold text-white text-base">SWE-bench Verified</span>
                <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
              </div>
              <p className="text-xs text-gray-400">
                Official 500-sample human verified GitHub bug repair leaderboard.
              </p>
              <button
                onClick={() => onSyncSources('swe-bench')}
                disabled={isSyncing}
                className="text-red-400 hover:text-red-300 text-xs font-mono font-bold flex items-center space-x-1"
              >
                <span>Trigger SWE Pull</span>
                <ExternalLink className="w-3 h-3 ml-1" />
              </button>
            </div>

            <div className="bg-[#141620] border border-[#262837] p-4 rounded-xl space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-['Oswald'] font-bold text-white text-base">Artificial Analysis</span>
                <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
              </div>
              <p className="text-xs text-gray-400">
                Independent latency benchmarking and token pricing database.
              </p>
              <button
                onClick={() => onSyncSources('pricing')}
                disabled={isSyncing}
                className="text-red-400 hover:text-red-300 text-xs font-mono font-bold flex items-center space-x-1"
              >
                <span>Trigger Price Pull</span>
                <ExternalLink className="w-3 h-3 ml-1" />
              </button>
            </div>
          </div>

          {/* Sync History Logs */}
          <div className="bg-[#141620] border border-[#252837] rounded-xl p-5 shadow-xl space-y-3">
            <h4 className="font-['Oswald'] text-base font-bold text-white uppercase tracking-wider pb-2 border-b border-[#222432]">
              Ingestion Audit Logs & Source Citations
            </h4>
            <div className="space-y-3">
              {syncLogs.map((log) => (
                <div key={log.id} className="bg-[#10121a] border border-[#222434] p-3 rounded-lg text-xs font-mono space-y-1">
                  <div className="flex items-center justify-between text-gray-300">
                    <span className="font-bold text-emerald-400">{log.source}</span>
                    <span className="text-gray-500">{new Date(log.timestamp).toLocaleString()}</span>
                  </div>
                  <div className="text-gray-400">{log.details}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 4. SIMULATOR TAB */}
      {activeSubTab === 'simulator' && (
        <div className="bg-[#141620] border border-[#252837] rounded-xl p-6 shadow-xl space-y-6">
          <div className="pb-3 border-b border-[#222432]">
            <h3 className="font-['Oswald'] text-lg font-bold text-white uppercase tracking-wider">
              Head-to-Head Arena Game Simulator
            </h3>
            <p className="text-gray-400 text-xs">
              Select two models to simulate a full sports matchup based on their real benchmark stat sheets.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-center">
            <div>
              <label className="block text-xs font-mono text-gray-400 mb-1">Team 1 (Home)</label>
              <select
                value={simModel1}
                onChange={(e) => setSimModel1(e.target.value)}
                className="w-full bg-[#10121a] border border-[#2c3144] rounded px-3 py-2 text-xs text-white"
              >
                {models.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} ({m.org})
                  </option>
                ))}
              </select>
            </div>

            <div className="text-center font-['Oswald'] text-2xl font-black text-gray-500 pt-4">
              VS
            </div>

            <div>
              <label className="block text-xs font-mono text-gray-400 mb-1">Team 2 (Away)</label>
              <select
                value={simModel2}
                onChange={(e) => setSimModel2(e.target.value)}
                className="w-full bg-[#10121a] border border-[#2c3144] rounded px-3 py-2 text-xs text-white"
              >
                {models.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} ({m.org})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-mono text-gray-400 mb-1">Arena Venue / Stadium</label>
            <input
              type="text"
              value={simVenue}
              onChange={(e) => setSimVenue(e.target.value)}
              className="w-full bg-[#10121a] border border-[#2c3144] rounded px-3 py-2 text-xs text-white"
            />
          </div>

          <div className="flex justify-end">
            <button
              onClick={handleRunSimulation}
              disabled={isSimulating || simModel1 === simModel2}
              className="bg-[#CC0000] hover:bg-red-700 disabled:opacity-50 text-white font-['Oswald'] text-sm tracking-wide font-bold px-6 py-2.5 rounded-lg shadow flex items-center space-x-2"
            >
              <Swords className="w-4 h-4" />
              <span>{isSimulating ? 'Simulating Drills...' : 'Simulate & Publish Game to Live Feed'}</span>
            </button>
          </div>

          {simulationResult && (
            <div className="bg-[#10121a] border border-amber-500/40 p-4 rounded-xl space-y-3 animate-in fade-in">
              <div className="flex items-center space-x-2 text-amber-400 font-['Oswald'] text-xs font-bold uppercase">
                <Sparkles className="w-4 h-4" />
                <span>Simulation Complete & Broadcasted</span>
              </div>
              <h4 className="font-['Oswald'] text-lg font-bold text-white">
                {simulationResult.title}
              </h4>
              <p className="text-xs text-gray-300">
                {simulationResult.recapSummary}
              </p>
            </div>
          )}
        </div>
      )}

      {/* Model Input / Edit Modal */}
      {showAddModel && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <form
            onSubmit={handleSubmitModel}
            className="bg-[#171a25] border-2 border-red-600/60 rounded-xl p-6 max-w-2xl w-full shadow-2xl space-y-4 my-8"
          >
            <div className="flex items-center justify-between pb-3 border-b border-[#292c3f]">
              <h3 className="font-['Oswald'] text-lg font-bold text-white uppercase tracking-wider">
                {editingModelId ? 'Edit Model Benchmark Profile' : 'Input New Model / Prospect'}
              </h3>
              <button
                type="button"
                onClick={() => setShowAddModel(false)}
                className="text-gray-400 hover:text-white text-sm"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-mono text-gray-300 mb-1">Model Name</label>
                <input
                  type="text"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="e.g. Claude 3.7 Sonnet"
                  className="w-full bg-[#10121a] border border-[#2a2d3e] rounded p-2 text-xs text-white"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-gray-300 mb-1">Org / Lab</label>
                <input
                  type="text"
                  value={formOrg}
                  onChange={(e) => setFormOrg(e.target.value)}
                  placeholder="e.g. Anthropic"
                  className="w-full bg-[#10121a] border border-[#2a2d3e] rounded p-2 text-xs text-white"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-gray-300 mb-1">Division</label>
                <select
                  value={formDivision}
                  onChange={(e) => setFormDivision(e.target.value as ModelEntity['division'])}
                  className="w-full bg-[#10121a] border border-[#2a2d3e] rounded p-2 text-xs text-white"
                >
                  <option value="Frontier Heavyweights">Frontier Heavyweights</option>
                  <option value="Reasoning & Math">Reasoning & Math</option>
                  <option value="Autonomous Coding">Autonomous Coding</option>
                  <option value="Open Source Cup">Open Source Cup</option>
                  <option value="Edge & Local">Edge & Local</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-mono text-gray-300 mb-1">SWE-bench Verified (%)</label>
                <input
                  type="number"
                  step="0.1"
                  value={formSwe}
                  onChange={(e) => setFormSwe(Number(e.target.value))}
                  className="w-full bg-[#10121a] border border-[#2a2d3e] rounded p-2 text-xs text-emerald-400 font-mono font-bold"
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-gray-300 mb-1">MATH 500 (%)</label>
                <input
                  type="number"
                  step="0.1"
                  value={formMath}
                  onChange={(e) => setFormMath(Number(e.target.value))}
                  className="w-full bg-[#10121a] border border-[#2a2d3e] rounded p-2 text-xs text-purple-400 font-mono font-bold"
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-gray-300 mb-1">HumanEval 0-shot (%)</label>
                <input
                  type="number"
                  step="0.1"
                  value={formHumanEval}
                  onChange={(e) => setFormHumanEval(Number(e.target.value))}
                  className="w-full bg-[#10121a] border border-[#2a2d3e] rounded p-2 text-xs text-white font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-gray-300 mb-1">LMSYS Arena Elo</label>
                <input
                  type="number"
                  value={formElo}
                  onChange={(e) => setFormElo(Number(e.target.value))}
                  className="w-full bg-[#10121a] border border-[#2a2d3e] rounded p-2 text-xs text-amber-400 font-mono font-bold"
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-gray-300 mb-1">Price per 1M Output ($)</label>
                <input
                  type="number"
                  step="0.01"
                  value={formPriceOut}
                  onChange={(e) => setFormPriceOut(Number(e.target.value))}
                  className="w-full bg-[#10121a] border border-[#2a2d3e] rounded p-2 text-xs text-white font-mono"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-mono text-gray-300 mb-1">Citation / Leaderboard URL</label>
              <input
                type="text"
                value={formCitationUrl}
                onChange={(e) => setFormCitationUrl(e.target.value)}
                placeholder="https://..."
                className="w-full bg-[#10121a] border border-[#2a2d3e] rounded p-2 text-xs text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-mono text-gray-300 mb-1">Verification Notes</label>
              <input
                type="text"
                value={formCitationNotes}
                onChange={(e) => setFormCitationNotes(e.target.value)}
                placeholder="e.g. Tested on clean Docker sandbox with temperature 0.0"
                className="w-full bg-[#10121a] border border-[#2a2d3e] rounded p-2 text-xs text-white"
              />
            </div>

            <div className="flex justify-end space-x-3 pt-2">
              <button
                type="button"
                onClick={() => setShowAddModel(false)}
                className="bg-[#212433] text-gray-300 text-xs font-semibold px-4 py-2 rounded"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="bg-[#CC0000] hover:bg-red-700 text-white font-['Oswald'] text-sm tracking-wide font-bold px-5 py-2 rounded shadow"
              >
                Save Model to Registry
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
