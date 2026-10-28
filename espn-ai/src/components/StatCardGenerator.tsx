import { useState, useRef } from 'react';
import type { ModelPlayer } from '../types';
import { getModelLogo } from '../data/modelLogos';
import { getModelPortrait } from '../data/modelPortraits';
import { ModelActionPortrait } from './ModelActionPortrait';
import { toPng } from 'html-to-image';
import { sfx, boomerVoice } from '../utils/audioBroadcast';
import { Download, RotateCw, Sparkles, Check, Volume2, Trophy, Palette } from 'lucide-react';
import confetti from 'canvas-confetti';

interface StatCardGeneratorProps {
  initialModel?: ModelPlayer;
}

export type CardTheme = 'gold' | 'obsidian' | 'emerald' | 'vintage';

export const StatCardGenerator = ({
  initialModel,
}: StatCardGeneratorProps) => {
  // Preset models for quick generation
  const presetModels = [
    {
      name: 'Claude 3.5 Sonnet',
      org: 'Anthropic',
      version: 'Oct 2024 Upgrade',
      division: 'Frontier Heavyweights',
      swe: 49.0,
      math: 78.3,
      humanEval: 93.7,
      gpqa: 65.0,
      elo: 1324,
      speed: 75,
      price: '$15.00',
      record: '24-2',
      quote: 'Claude 3.5 Sonnet demonstrates that we can make models that are radically better at coding without having to blow up compute budgets.',
      speaker: 'Dario Amodei (CEO, Anthropic)',
    },
    {
      name: 'DeepSeek R1',
      org: 'DeepSeek AI',
      version: 'Reasoning SOTA',
      division: 'Reasoning & Math',
      swe: 49.2,
      math: 97.3,
      humanEval: 92.5,
      gpqa: 71.5,
      elo: 1358,
      speed: 45,
      price: '$2.19',
      record: '21-2',
      quote: 'R1 demonstrates that reasoning capabilities can be incentivized purely through reinforcement learning without supervised fine-tuning.',
      speaker: 'Liang Wenfeng (CEO, DeepSeek)',
    },
    {
      name: 'GPT-4o (Omni)',
      org: 'OpenAI',
      version: 'Aug 2024 Release',
      division: 'Frontier Heavyweights',
      swe: 38.8,
      math: 74.6,
      humanEval: 90.2,
      gpqa: 53.6,
      elo: 1308,
      speed: 112,
      price: '$10.00',
      record: '22-4',
      quote: 'It feels like AI from the movies... The latency makes interacting with it feel completely natural.',
      speaker: 'Sam Altman (CEO, OpenAI)',
    },
    {
      name: 'OpenAI o1',
      org: 'OpenAI',
      version: 'Deliberation RL',
      division: 'Reasoning & Math',
      swe: 48.9,
      math: 96.4,
      humanEval: 92.4,
      gpqa: 75.7,
      elo: 1342,
      speed: 38,
      price: '$60.00',
      record: '20-3',
      quote: 'We spent years on pre-training scaling. Now we have found an entirely new paradigm: scaling compute at test-time.',
      speaker: 'Sam Altman (CEO, OpenAI)',
    },
    {
      name: 'DeepSeek V3',
      org: 'DeepSeek AI',
      version: '671B MoE / MLA',
      division: 'Open Source Cup',
      swe: 42.0,
      math: 90.2,
      humanEval: 89.6,
      gpqa: 59.1,
      elo: 1298,
      speed: 62,
      price: '$0.28',
      record: '19-5',
      quote: 'By combining Multi-Head Latent Attention with DualPipe, we trained a 671B frontier model for less than $6 million.',
      speaker: 'Liang Wenfeng (CEO, DeepSeek)',
    },
    {
      name: 'Devin',
      org: 'Cognition AI',
      version: 'v2.1 Autonomous Engine',
      division: 'Autonomous Coding',
      swe: 89.4,
      math: 88.0,
      humanEval: 95.0,
      gpqa: 64.0,
      elo: 1315,
      speed: 50,
      price: '$15.00',
      record: '16-3',
      quote: 'Devin is an autonomous teammate that can plan, execute code across repositories in real sandboxes, and self-heal failed unit tests.',
      speaker: 'Scott Wu (CEO, Cognition)',
    },
    {
      name: 'Gemini 2.0 Flash',
      org: 'Google DeepMind',
      version: 'High-Throughput SOTA',
      division: 'Edge & Local',
      swe: 41.2,
      math: 82.0,
      humanEval: 89.8,
      gpqa: 56.0,
      elo: 1302,
      speed: 185,
      price: '$0.40',
      record: '17-4',
      quote: 'Built from the ground up for high-speed streaming multimodality with sub-200ms latency.',
      speaker: 'Demis Hassabis (CEO, DeepMind)',
    },
    {
      name: 'Llama 3.1 405B',
      org: 'Meta AI',
      version: 'FP16 Dense Flagship',
      division: 'Open Source Cup',
      swe: 38.0,
      math: 73.8,
      humanEval: 89.0,
      gpqa: 51.1,
      elo: 1276,
      speed: 28,
      price: '$3.00',
      record: '17-7',
      quote: 'Open source AI is the path forward. Llama 3.1 405B showed open weights can compete at the very top.',
      speaker: 'Mark Zuckerberg (CEO, Meta)',
    },
  ];

  // Generator Form State
  const [modelName, setModelName] = useState(initialModel?.name || presetModels[0].name);
  const [org, setOrg] = useState(initialModel?.org || presetModels[0].org);
  const [version, setVersion] = useState(initialModel?.version || presetModels[0].version);
  const [parameters, setParameters] = useState('Dense SOTA Checkpoint');
  const [contextWindow, setContextWindow] = useState('200,000 tokens');
  const [sweBench, setSweBench] = useState<number>(presetModels[0].swe);
  const [math500, setMath500] = useState<number>(presetModels[0].math);
  const [humanEval, setHumanEval] = useState<number>(presetModels[0].humanEval);
  const [arenaElo, setArenaElo] = useState<number>(presetModels[0].elo);
  const [speed, setSpeed] = useState<number>(presetModels[0].speed);
  const [priceOut, setPriceOut] = useState<string>(presetModels[0].price);
  const [record, setRecord] = useState<string>(presetModels[0].record);
  const [scoutingReport, setScoutingReport] = useState<string>(
    'Generational coding and reasoning franchise. Flawless multi-file syntax compilation with zero runtime fumbles under standardized Docker test harness.'
  );
  const [executiveQuote, setExecutiveQuote] = useState<string>(presetModels[0].quote);
  const [speaker, setSpeaker] = useState<string>(presetModels[0].speaker);
  const [serialNumber, setSerialNumber] = useState<string>('AISPN-2024-#001');

  // Topps Portrait and Position State
  const initialPortrait = getModelPortrait(initialModel?.name || presetModels[0].name);
  const [useCustomArt, setUseCustomArt] = useState<boolean>(false);
  const [cardImageUrl, setCardImageUrl] = useState<string>('');
  const [playerPosition, setPlayerPosition] = useState<string>(initialPortrait.position);

  // Customization State
  const [cardTheme, setCardTheme] = useState<CardTheme>('gold');
  const [isFlipped, setIsFlipped] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [exportSuccess, setExportSuccess] = useState<string | null>(null);

  // Card DOM References for PNG image extraction
  const cardFrontRef = useRef<HTMLDivElement>(null);
  const cardBackRef = useRef<HTMLDivElement>(null);

  // Auto-calculated Overall Rating (0 - 99 Sports Standard)
  const calcOvr = () => {
    const sweRating = Math.min(99, 72 + (sweBench / 50) * 25);
    const mathRating = Math.min(99, 70 + (math500 / 100) * 28);
    const eloRating = Math.min(99, 70 + ((arenaElo - 1200) / 160) * 28);
    const ovr = Math.round(sweRating * 0.40 + mathRating * 0.35 + eloRating * 0.25);
    return Math.min(99, Math.max(78, ovr));
  };
  const ovrRating = calcOvr();

  const cardTier =
    ovrRating >= 96 ? 'GOAT / SOTA' : ovrRating >= 92 ? 'FRONTIER ALL-STAR' : 'ROOKIE PROSPECT';

  const logo = getModelLogo(modelName || org);
  const activePortrait = getModelPortrait(modelName || org);

  // Switch to preset
  const handleSelectPreset = (preset: typeof presetModels[0]) => {
    const p = getModelPortrait(preset.name);
    setModelName(preset.name);
    setOrg(preset.org);
    setVersion(preset.version);
    setSweBench(preset.swe);
    setMath500(preset.math);
    setHumanEval(preset.humanEval);
    setArenaElo(preset.elo);
    setSpeed(preset.speed);
    setPriceOut(preset.price);
    setRecord(preset.record);
    setExecutiveQuote(preset.quote);
    setSpeaker(preset.speaker);
    setPlayerPosition(p.position);
    setUseCustomArt(false);
    setCardImageUrl('');
    sfx.playCardFlipSwoosh();
  };

  const handleFlipCard = () => {
    sfx.playCardFlipSwoosh();
    setIsFlipped(!isFlipped);
  };

  // High-Resolution PNG Image Export
  const handleDownloadImage = async (side: 'front' | 'back') => {
    const targetRef = side === 'front' ? cardFrontRef.current : cardBackRef.current;
    if (!targetRef) return;

    setIsExporting(true);
    try {
      const dataUrl = await toPng(targetRef, {
        pixelRatio: 3, // Crisp 3x retina quality
        quality: 0.98,
      });

      const link = document.createElement('a');
      link.download = `${modelName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-stat-card-${side}.png`;
      link.href = dataUrl;
      link.click();

      setExportSuccess(`Downloaded ${side.toUpperCase()} card image!`);
      setTimeout(() => setExportSuccess(null), 2500);

      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.7 },
      });
    } catch (err) {
      console.error('Failed to generate PNG card image:', err);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Studio Header Banner */}
      <div className="bg-gradient-to-r from-[#171a25] via-[#211e2b] to-[#12141c] border-2 border-amber-500/50 rounded-2xl p-6 sm:p-8 shadow-2xl relative overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2 text-amber-400 font-['Oswald'] text-xs font-bold uppercase tracking-wider mb-1">
              <Trophy className="w-4 h-4" />
              <span>AISPN OFFICIAL MODEL STAT CARD & COLLECTIBLE STUDIO</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-['Oswald'] tracking-wide">
              Generate & Download Collectible Stat Cards
            </h1>
            <p className="text-gray-400 text-xs mt-1 max-w-2xl leading-relaxed">
              Create high-resolution 3D holographic sports trading cards with auto-calculated overall ratings (OVR), career benchmark sheets, foil themes, and exportable PNGs.
            </p>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => handleDownloadImage('front')}
              disabled={isExporting}
              className="bg-[#CC0000] hover:bg-red-700 disabled:opacity-50 text-white font-['Oswald'] text-xs uppercase font-bold tracking-wider px-4 py-2.5 rounded-lg shadow-lg flex items-center space-x-1.5 transition"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{isExporting ? 'Rendering PNG...' : 'Download Card PNG'}</span>
            </button>
          </div>
        </div>

        {exportSuccess && (
          <div className="mt-4 p-2.5 bg-emerald-950/70 border border-emerald-500/60 rounded-lg text-emerald-300 text-xs font-mono flex items-center gap-2 animate-in fade-in">
            <Check className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{exportSuccess}</span>
          </div>
        )}
      </div>

      {/* Preset Model Shelf (1-Click Fill) */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs font-mono text-gray-400">
          <span className="uppercase font-bold text-gray-300">Quick-Load Verified Model Roster:</span>
          <span>Pick to load benchmark stats</span>
        </div>

        <div className="flex items-center space-x-2 overflow-x-auto no-scrollbar py-1">
          {presetModels.map((p, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => handleSelectPreset(p)}
              className={`px-3 py-1.5 rounded-lg border text-xs font-['Oswald'] font-bold uppercase tracking-wide flex items-center space-x-2 whitespace-nowrap transition shrink-0 ${
                modelName === p.name
                  ? 'bg-amber-950/60 border-amber-500 text-amber-300 shadow'
                  : 'bg-[#12141c] hover:bg-[#181a26] border-[#222535] text-gray-300'
              }`}
            >
              <img src={getModelLogo(p.name)} alt="" className="w-3.5 h-3.5 rounded object-contain" />
              <span>{p.name}</span>
              <span className="text-[10px] text-gray-500 font-mono">({p.record})</span>
            </button>
          ))}
        </div>
      </div>

      {/* Main Studio Grid: Left 50% Controls & Customizer, Right 50% 3D Interactive Card Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* ============================================================== */}
        {/* LEFT COLUMN: CARD CUSTOMIZER & BENCHMARK INPUTS */}
        {/* ============================================================== */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-[#12141c] border border-[#242738] rounded-xl p-5 shadow-xl space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-[#202230]">
              <div className="flex items-center space-x-2">
                <Palette className="w-4 h-4 text-amber-400" />
                <h3 className="font-['Oswald'] text-base font-bold text-white uppercase tracking-wider">
                  1. Card Theme & Holographic Foil Edition
                </h3>
              </div>

              {/* Theme Selector Pills */}
              <div className="flex space-x-1.5 text-xs font-['Oswald'] uppercase font-bold">
                {[
                  { id: 'gold', label: 'Gold Foil', color: 'text-amber-400' },
                  { id: 'obsidian', label: 'Cyber Obsidian', color: 'text-purple-400' },
                  { id: 'emerald', label: 'Emerald Speed', color: 'text-emerald-400' },
                  { id: 'vintage', label: '1990s Fleer', color: 'text-red-400' },
                ].map((th) => (
                  <button
                    key={th.id}
                    type="button"
                    onClick={() => {
                      setCardTheme(th.id as CardTheme);
                      sfx.playCardFlipSwoosh();
                    }}
                    className={`px-2.5 py-1 rounded transition ${
                      cardTheme === th.id
                        ? 'bg-[#CC0000] text-white shadow'
                        : 'bg-[#181a26] text-gray-400 hover:text-white border border-[#232637]'
                    }`}
                  >
                    <span className={th.color}>★</span> {th.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Model Vitals Form */}
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-mono">
                <div>
                  <label className="block text-gray-400 mb-1">Model Name</label>
                  <input
                    type="text"
                    value={modelName}
                    onChange={(e) => setModelName(e.target.value)}
                    className="w-full bg-[#0e1017] border border-[#252838] rounded px-3 py-1.5 text-white"
                  />
                </div>
                <div>
                  <label className="block text-gray-400 mb-1">Organization / Lab</label>
                  <input
                    type="text"
                    value={org}
                    onChange={(e) => setOrg(e.target.value)}
                    className="w-full bg-[#0e1017] border border-[#252838] rounded px-3 py-1.5 text-white"
                  />
                </div>
                <div>
                  <label className="block text-gray-400 mb-1">Season Record</label>
                  <input
                    type="text"
                    value={record}
                    onChange={(e) => setRecord(e.target.value)}
                    className="w-full bg-[#0e1017] border border-[#252838] rounded px-3 py-1.5 text-amber-400 font-bold"
                  />
                </div>
                <div>
                  <label className="block text-gray-400 mb-1">Card Serial #</label>
                  <input
                    type="text"
                    value={serialNumber}
                    onChange={(e) => setSerialNumber(e.target.value)}
                    className="w-full bg-[#0e1017] border border-[#252838] rounded px-3 py-1.5 text-gray-300"
                  />
                </div>
                <div>
                  <label className="block text-gray-400 mb-1">Architecture / Parameters</label>
                  <input
                    type="text"
                    value={parameters}
                    onChange={(e) => setParameters(e.target.value)}
                    className="w-full bg-[#0e1017] border border-[#252838] rounded px-3 py-1.5 text-white"
                  />
                </div>
                <div>
                  <label className="block text-gray-400 mb-1">Context Window</label>
                  <input
                    type="text"
                    value={contextWindow}
                    onChange={(e) => setContextWindow(e.target.value)}
                    className="w-full bg-[#0e1017] border border-[#252838] rounded px-3 py-1.5 text-emerald-400"
                  />
                </div>
                <div>
                  <label className="block text-gray-400 mb-1">
                    Custom Portrait URL <span className="text-gray-600">(optional — overrides action art)</span>
                  </label>
                  <input
                    type="text"
                    placeholder="https://… leave empty for illustrated action portrait"
                    value={cardImageUrl}
                    onChange={(e) => {
                      setCardImageUrl(e.target.value);
                      setUseCustomArt(e.target.value.trim().length > 0);
                    }}
                    className="w-full bg-[#0e1017] border border-[#252838] rounded px-3 py-1.5 text-white placeholder-zinc-700"
                  />
                </div>
                <div>
                  <label className="block text-gray-400 mb-1">Topps Banner Player Position</label>
                  <input
                    type="text"
                    value={playerPosition}
                    onChange={(e) => setPlayerPosition(e.target.value)}
                    className="w-full bg-[#0e1017] border border-[#252838] rounded px-3 py-1.5 text-amber-400 font-bold"
                  />
                </div>
              </div>

              {/* Benchmark Numbers */}
              <div className="pt-3 border-t border-[#1e202d]">
                <span className="text-[11px] font-mono uppercase text-gray-400 font-bold block mb-2">
                  Verified Benchmark Metrics (Updates OVR Rating):
                </span>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono">
                  <div>
                    <label className="block text-gray-500 text-[10px] mb-0.5">SWE-BENCH %</label>
                    <input
                      type="number"
                      step="0.1"
                      value={sweBench}
                      onChange={(e) => setSweBench(Number(e.target.value))}
                      className="w-full bg-[#0e1017] border border-[#252838] rounded px-2.5 py-1 text-emerald-400 font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-gray-500 text-[10px] mb-0.5">MATH 500 %</label>
                    <input
                      type="number"
                      step="0.1"
                      value={math500}
                      onChange={(e) => setMath500(Number(e.target.value))}
                      className="w-full bg-[#0e1017] border border-[#252838] rounded px-2.5 py-1 text-purple-400 font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-gray-500 text-[10px] mb-0.5">ARENA ELO</label>
                    <input
                      type="number"
                      value={arenaElo}
                      onChange={(e) => setArenaElo(Number(e.target.value))}
                      className="w-full bg-[#0e1017] border border-[#252838] rounded px-2.5 py-1 text-amber-400 font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-gray-500 text-[10px] mb-0.5">SPEED (TOK/S)</label>
                    <input
                      type="number"
                      value={speed}
                      onChange={(e) => setSpeed(Number(e.target.value))}
                      className="w-full bg-[#0e1017] border border-[#252838] rounded px-2.5 py-1 text-blue-400 font-bold"
                    />
                  </div>
                </div>
              </div>

              {/* Scouting Bio & Quote */}
              <div className="pt-3 border-t border-[#1e202d] space-y-2 text-xs font-mono">
                <div>
                  <label className="block text-gray-400 mb-1">Scouting Report / Film Study Take</label>
                  <textarea
                    rows={2}
                    value={scoutingReport}
                    onChange={(e) => setScoutingReport(e.target.value)}
                    className="w-full bg-[#0e1017] border border-[#252838] rounded p-2 text-xs text-gray-200"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <div>
                    <label className="block text-gray-400 mb-1">Quote Speaker</label>
                    <input
                      type="text"
                      value={speaker}
                      onChange={(e) => setSpeaker(e.target.value)}
                      className="w-full bg-[#0e1017] border border-[#252838] rounded px-2.5 py-1 text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-gray-400 mb-1">Quote Text</label>
                    <input
                      type="text"
                      value={executiveQuote}
                      onChange={(e) => setExecutiveQuote(e.target.value)}
                      className="w-full bg-[#0e1017] border border-[#252838] rounded px-2.5 py-1 text-white"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ============================================================== */}
        {/* RIGHT COLUMN: 3D CARD PREVIEW & EXPORT ACTIONS */}
        {/* ============================================================== */}
        <div className="lg:col-span-5 flex flex-col items-center space-y-4">
          {/* Card Action Strip */}
          <div className="w-full max-w-sm flex items-center justify-between text-xs font-mono text-gray-400 px-1">
            <span className="flex items-center gap-1.5 text-amber-400 font-bold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>LIVE CARD PREVIEW</span>
            </span>

            <button
              type="button"
              onClick={handleFlipCard}
              className="bg-[#181a26] hover:bg-[#222538] text-white border border-[#2c3046] px-3 py-1 rounded flex items-center space-x-1.5 transition"
            >
              <RotateCw className={`w-3.5 h-3.5 ${isFlipped ? 'rotate-180' : ''} transition-transform duration-500`} />
              <span>Flip Card ↻</span>
            </button>
          </div>

          {/* 3D Flipping Card Container (Authentic Topps Sports Model Card) */}
          <div
            className="relative w-full max-w-sm h-[620px] rounded-2xl cursor-pointer select-none transition-transform duration-700 shadow-2xl"
            style={{
              perspective: '1400px',
            }}
          >
            <div
              onClick={handleFlipCard}
              className="w-full h-full rounded-2xl transition-transform duration-700 shadow-2xl"
              style={{
                transformStyle: 'preserve-3d',
                transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
              }}
            >
              {/* -------------------------------------------------------- */}
              {/* FRONT SIDE (AUTHENTIC TOPPS PLAYER PICTURE & NAMEPLATE) */}
              {/* -------------------------------------------------------- */}
              <div
                ref={cardFrontRef}
                className={`absolute inset-0 w-full h-full rounded-2xl p-3.5 flex flex-col justify-between overflow-hidden shadow-2xl ${
                  cardTheme === 'gold'
                    ? 'border-[6px] border-[#e8dfc8] bg-[#0c0d13]'
                    : cardTheme === 'obsidian'
                    ? 'border-[6px] border-[#a855f7] bg-[#0a0914]'
                    : cardTheme === 'emerald'
                    ? 'border-[6px] border-[#10b981] bg-[#090f0e]'
                    : 'border-[6px] border-[#dc2626] bg-[#0e0a0b]'
                }`}
                style={{
                  backfaceVisibility: 'hidden',
                  WebkitBackfaceVisibility: 'hidden',
                }}
              >
                {/* Top: Large Hero Player Portrait Picture — action scene or custom art */}
                <div className="relative w-full h-[450px] rounded-xl overflow-hidden border border-[#2d2f3d] shadow-inner bg-black">
                  {((useCustomArt && cardImageUrl) || activePortrait.imageUrl) ? (
                    <img
                      src={(useCustomArt && cardImageUrl) ? cardImageUrl : activePortrait.imageUrl}
                      alt={modelName}
                      className="w-full h-full object-cover object-center filter saturate-110 contrast-105"
                    />
                  ) : (
                    <ModelActionPortrait
                      pose={activePortrait.pose}
                      palette={activePortrait.palette}
                      logoUrl={logo}
                      ovr={ovrRating}
                      className="w-full h-full"
                    />
                  )}

                  {/* Holographic Sheen Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-tr from-black/60 via-transparent to-amber-500/10 pointer-events-none" />

                  {/* Top-Left: Team Logo Emblem Stamp */}
                  <div className="absolute top-3 left-3 flex items-center space-x-1.5 bg-black/75 backdrop-blur-md px-2.5 py-1 rounded-lg border border-white/20 shadow-lg">
                    <img src={logo} alt="" className="w-5 h-5 rounded object-contain shrink-0" />
                    <div>
                      <span className="font-['Oswald'] text-xs font-bold text-white uppercase tracking-wider block leading-none">
                        {org}
                      </span>
                      <span className="text-[9px] font-mono text-gray-300 block leading-none mt-0.5">
                        {version}
                      </span>
                    </div>
                  </div>

                  {/* Top-Right: Topps Rookie / All-Star Foil Shield & OVR */}
                  <div className="absolute top-3 right-3 flex flex-col items-end">
                    <div className="bg-gradient-to-r from-amber-600 to-amber-400 text-black font-['Oswald'] text-[11px] font-black px-2 py-0.5 rounded shadow-lg uppercase tracking-wide flex items-center gap-1">
                      <Trophy className="w-3 h-3 text-black fill-black" />
                      <span>{cardTier}</span>
                    </div>

                    <div className="mt-1 bg-black/80 px-2 py-0.5 rounded border border-amber-500/40 text-amber-300 font-['Oswald'] font-black text-sm shadow">
                      {ovrRating} <span className="text-[10px] text-gray-400 font-normal">OVR</span>
                    </div>
                  </div>

                  {/* Record Badge on Image */}
                  <div className="absolute bottom-3 left-3 bg-black/80 backdrop-blur-md px-2.5 py-0.5 rounded border border-white/20 text-white font-mono text-[11px] font-bold">
                    REC: <span className="text-emerald-400">{record}</span>
                  </div>
                </div>

                {/* Bottom Topps-Style Angled Nameplate Banner */}
                <div className="mt-2.5 bg-gradient-to-r from-[#1c1a26] via-[#2a2438] to-[#161420] border-2 border-amber-500/80 rounded-xl p-3 shadow-xl relative">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-['Oswald'] text-xl font-black text-white tracking-wide uppercase leading-tight drop-shadow">
                        {modelName}
                      </h3>
                      <div className="text-[10px] font-mono text-amber-400 font-bold uppercase tracking-tight mt-0.5">
                        {playerPosition}
                      </div>
                    </div>

                    <div className="text-right">
                      <span className="text-[9px] font-mono bg-black/60 text-gray-300 border border-white/10 px-2 py-0.5 rounded uppercase font-bold block">
                        TOPPS AISPN
                      </span>
                      <span className="text-[9px] font-mono text-gray-400 mt-0.5 block">
                        SERIES 2024
                      </span>
                    </div>
                  </div>

                  {/* Flip prompt */}
                  <div className="mt-1.5 pt-1.5 border-t border-white/10 flex items-center justify-between text-[10px] font-mono text-gray-400">
                    <span className="text-emerald-400 font-bold">AISPN AUTHENTICATED</span>
                    <span className="text-amber-400 font-sans font-bold flex items-center gap-1">
                      Tap to Flip for Career Stats ↻
                    </span>
                  </div>
                </div>
              </div>

              {/* -------------------------------------------------------- */}
              {/* BACK SIDE (TOPPS CAREER STAT SHEET & SCOUTING BIO) */}
              {/* -------------------------------------------------------- */}
              <div
                ref={cardBackRef}
                className="absolute inset-0 w-full h-full rounded-2xl p-4 flex flex-col justify-between border-[6px] border-[#e8dfc8] bg-[#14151e] shadow-2xl overflow-hidden"
                style={{
                  backfaceVisibility: 'hidden',
                  WebkitBackfaceVisibility: 'hidden',
                  transform: 'rotateY(180deg)',
                }}
              >
                <div>
                  <div className="flex items-center justify-between pb-2 border-b-2 border-amber-500/50">
                    <div className="flex items-center space-x-2">
                      <span className="bg-red-700 text-white font-['Oswald'] text-xs font-black px-2 py-0.5 rounded">
                        NO. 24
                      </span>
                      <h4 className="font-['Oswald'] text-base font-bold text-white uppercase">
                        {modelName}
                      </h4>
                    </div>
                    <span className="font-['Oswald'] text-xs font-bold text-amber-400 uppercase">
                      {org}
                    </span>
                  </div>

                  {/* Vitals Line */}
                  <div className="grid grid-cols-3 gap-1.5 py-2 text-[10px] font-mono text-center border-b border-[#242738]">
                    <div className="bg-[#0e1017] p-1 rounded border border-[#202232]">
                      <span className="text-gray-500 block">PARAMS</span>
                      <span className="text-white font-bold">{parameters}</span>
                    </div>
                    <div className="bg-[#0e1017] p-1 rounded border border-[#202232]">
                      <span className="text-gray-500 block">CONTEXT</span>
                      <span className="text-emerald-400 font-bold">{contextWindow}</span>
                    </div>
                    <div className="bg-[#0e1017] p-1 rounded border border-[#202232]">
                      <span className="text-gray-500 block">CAP HIT</span>
                      <span className="text-amber-400 font-bold">{priceOut}/M</span>
                    </div>
                  </div>
                </div>

                {/* Official Benchmark Stat Table */}
                <div className="bg-[#0d0f16] border border-[#242738] rounded-xl overflow-hidden my-2">
                  <div className="bg-[#171a26] px-3 py-1 text-[10px] font-mono text-gray-400 uppercase font-bold flex justify-between">
                    <span>Official Career Benchmark Stat Sheet</span>
                    <span className="text-emerald-400">VERIFIED</span>
                  </div>
                  <div className="p-2 space-y-1.5 text-xs font-mono">
                    <div className="flex justify-between py-0.5 border-b border-[#1c1f2e]">
                      <span className="text-gray-400">SWE-bench Verified (%):</span>
                      <span className="text-emerald-400 font-bold">{sweBench}%</span>
                    </div>
                    <div className="flex justify-between py-0.5 border-b border-[#1c1f2e]">
                      <span className="text-gray-400">HumanEval (0-shot):</span>
                      <span className="text-white font-bold">{humanEval}%</span>
                    </div>
                    <div className="flex justify-between py-0.5 border-b border-[#1c1f2e]">
                      <span className="text-gray-400">MATH 500:</span>
                      <span className="text-purple-400 font-bold">{math500}%</span>
                    </div>
                    <div className="flex justify-between py-0.5 border-b border-[#1c1f2e]">
                      <span className="text-gray-400">Arena Elo Rating:</span>
                      <span className="text-amber-400 font-bold">{arenaElo}</span>
                    </div>
                    <div className="flex justify-between py-0.5">
                      <span className="text-gray-400">Hardware Throughput:</span>
                      <span className="text-amber-400 font-bold">{speed} tok/s</span>
                    </div>
                  </div>
                </div>

                {/* Scouting Bio & Quote */}
                <div className="space-y-2 text-xs">
                  <div className="bg-[#0e1017] border border-[#222434] p-2 rounded-lg space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-['Oswald'] font-bold uppercase text-amber-400">
                        Boomer Hayes Scouting Report:
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          boomerVoice.speak(scoutingReport);
                        }}
                        className="text-[10px] text-red-400 hover:text-white flex items-center gap-1 font-mono"
                      >
                        <Volume2 className="w-3 h-3" />
                        <span>Listen</span>
                      </button>
                    </div>
                    <p className="text-[11px] text-gray-300 leading-relaxed font-sans">
                      {scoutingReport}
                    </p>
                  </div>

                  <div className="bg-[#0e1017] border border-[#222434] p-2 rounded-lg text-[11px] font-sans text-gray-300">
                    <span className="text-[10px] font-mono text-gray-500 block">{speaker}:</span>
                    <blockquote className="italic border-l border-red-500 pl-2 text-gray-200">
                      &quot;{executiveQuote}&quot;
                    </blockquote>
                  </div>
                </div>

                {/* Back Footer */}
                <div className="pt-2 border-t border-[#222434] flex items-center justify-between text-[10px] font-mono text-gray-500">
                  <span>SERIAL: {serialNumber}</span>
                  <span className="text-amber-400 font-sans font-bold flex items-center gap-1">
                    Tap to Flip Front ↻
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Download Buttons Bar */}
          <div className="w-full max-w-sm grid grid-cols-2 gap-2 text-xs font-['Oswald'] font-bold uppercase tracking-wide">
            <button
              onClick={() => handleDownloadImage('front')}
              disabled={isExporting}
              className="bg-[#1e202e] hover:bg-[#282c40] text-gray-200 border border-[#363a54] py-2.5 rounded-xl flex items-center justify-center space-x-1.5 transition"
            >
              <Download className="w-3.5 h-3.5 text-amber-400" />
              <span>Download Front</span>
            </button>

            <button
              onClick={() => handleDownloadImage('back')}
              disabled={isExporting}
              className="bg-[#1e202e] hover:bg-[#282c40] text-gray-200 border border-[#363a54] py-2.5 rounded-xl flex items-center justify-center space-x-1.5 transition"
            >
              <Download className="w-3.5 h-3.5 text-blue-400" />
              <span>Download Back</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
