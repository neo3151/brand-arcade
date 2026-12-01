import { useState } from 'react';
import type { ModelPlayer } from '../types';
import { getModelLogo } from '../data/modelLogos';
import { getModelPortrait } from '../data/modelPortraits';
import { ModelActionPortrait } from './ModelActionPortrait';
import { sfx, boomerVoice } from '../utils/audioBroadcast';
import { RotateCw, X, Sparkles, Volume2, Trophy } from 'lucide-react';
import confetti from 'canvas-confetti';

interface ModelTradingCardProps {
  model: ModelPlayer;
  onClose: () => void;
  careerStats?: {
    sweBench?: number | string;
    humanEval?: number | string;
    math500?: number | string;
    gpqa?: number | string;
    arenaElo?: number | string;
    speed?: number | string;
    priceOut?: number | string;
  };
  scoutingTake?: string;
  executiveQuote?: {
    speaker: string;
    quote: string;
    sourceUrl?: string;
  };
}

export const ModelTradingCard = ({
  model,
  onClose,
  careerStats = {
    sweBench: '49.0%',
    humanEval: '93.7%',
    math500: '78.3%',
    gpqa: '65.0%',
    arenaElo: 1324,
    speed: '75 t/s',
    priceOut: '$15.00',
  },
  scoutingTake = 'Generational coding prodigy with elite multi-file context comprehension and zero execution fumbles in the test harness.',
  executiveQuote = {
    speaker: 'Dario Amodei (CEO, Anthropic)',
    quote: 'Claude 3.5 Sonnet demonstrates that we can make models that are radically better at coding without having to blow up compute budgets.',
    sourceUrl: 'https://www.anthropic.com',
  },
}: ModelTradingCardProps) => {
  const [isFlipped, setIsFlipped] = useState(false);

  const logo = model.avatarUrl || getModelLogo(model.id || model.name);
  const portrait = getModelPortrait(model.id || model.name);

  const ovrRating =
    model.overallRating ||
    (model.name.includes('Sonnet')
      ? 97
      : model.name.includes('R1')
      ? 96
      : model.name.includes('GPT-4o')
      ? 94
      : model.name.includes('o1')
      ? 96
      : model.name.includes('DeepSeek')
      ? 93
      : 91);

  const handleFlip = () => {
    sfx.playCardFlipSwoosh();
    setIsFlipped(!isFlipped);
  };

  const triggerCelebrate = (e: React.MouseEvent) => {
    e.stopPropagation();
    sfx.playCrowdCheer();
    confetti({
      particleCount: 80,
      spread: 75,
      origin: { y: 0.6 },
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="relative max-w-sm w-full my-6 select-none"
        onClick={(e) => e.stopPropagation()}
        style={{ perspective: '1400px' }}
      >
        {/* Top Controls Ribbon */}
        <div className="flex items-center justify-between mb-3 px-1 text-xs font-mono text-gray-400">
          <div className="flex items-center space-x-2">
            <span className="w-2 h-2 rounded-full bg-red-500 animate-ping"></span>
            <span className="text-white font-['Oswald'] uppercase font-bold tracking-wider">
              TOPPS AISPN OFFICIAL COLLECTIBLE CARD
            </span>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={handleFlip}
              className="bg-[#1f2233] hover:bg-[#2c3047] text-white text-[11px] font-mono px-2.5 py-1 rounded flex items-center space-x-1 border border-[#3b405c] transition"
            >
              <RotateCw className={`w-3.5 h-3.5 ${isFlipped ? 'rotate-180' : ''} transition-transform duration-500`} />
              <span>Flip Card</span>
            </button>

            <button
              onClick={onClose}
              className="bg-[#1f2233] hover:bg-red-900/80 text-gray-300 hover:text-white p-1 rounded border border-[#3b405c] transition"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* 3D Flipping Card Container */}
        <div
          onClick={handleFlip}
          className="relative w-full h-[620px] rounded-2xl cursor-pointer transition-transform duration-700 shadow-2xl"
          style={{
            transformStyle: 'preserve-3d',
            transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
          }}
        >
          {/* ============================================================== */}
          {/* FRONT SIDE: AUTHENTIC TOPPS PLAYER PICTURE & NAMEPLATE */}
          {/* ============================================================== */}
          <div
            className="absolute inset-0 w-full h-full rounded-2xl p-3.5 flex flex-col justify-between border-[6px] border-[#e8dfc8] bg-[#0c0d13] shadow-2xl overflow-hidden"
            style={{
              backfaceVisibility: 'hidden',
              WebkitBackfaceVisibility: 'hidden',
            }}
          >
            {/* Top Badges over Hero Image */}
            <div className="relative w-full h-[450px] rounded-xl overflow-hidden border border-[#2d2f3d] shadow-inner bg-black">
              {/* THE PROMINENT HERO ACTION PICTURE — stadium scene, athlete mid-play */}
              <ModelActionPortrait
                pose={portrait.pose}
                palette={portrait.palette}
                logoUrl={logo}
                ovr={ovrRating}
                className="w-full h-full"
              />
              {portrait.imageUrl && (
                <img
                  src={portrait.imageUrl}
                  alt={model.name}
                  className="absolute inset-0 w-full h-full object-cover object-center filter saturate-110 contrast-105"
                  onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }}
                />
              )}

              {/* Holographic Sheen Filter Overlay */}
              <div className="absolute inset-0 bg-gradient-to-tr from-black/60 via-transparent to-amber-500/10 pointer-events-none" />

              {/* Top-Left: Team Logo Emblem Stamp */}
              <div className="absolute top-3 left-3 flex items-center space-x-1.5 bg-black/75 backdrop-blur-md px-2.5 py-1 rounded-lg border border-white/20 shadow-lg">
                <img src={logo} alt="" className="w-5 h-5 rounded object-contain shrink-0" />
                <span className="font-['Oswald'] text-xs font-bold text-white uppercase tracking-wider">
                  {model.org}
                </span>
              </div>

              {/* Top-Right: Topps Rookie / All-Star Foil Crest */}
              <div className="absolute top-3 right-3 flex flex-col items-end">
                <div className="bg-gradient-to-r from-amber-600 to-amber-400 text-black font-['Oswald'] text-[11px] font-black px-2 py-0.5 rounded shadow-lg uppercase tracking-wide flex items-center gap-1">
                  <Trophy className="w-3 h-3 text-black fill-black" />
                  <span>{portrait.cardRookieYear}</span>
                </div>

                <div className="mt-1 bg-black/80 px-2 py-0.5 rounded border border-amber-500/40 text-amber-300 font-['Oswald'] font-black text-sm shadow">
                  {ovrRating} <span className="text-[10px] text-gray-400 font-normal">OVR</span>
                </div>
              </div>

              {/* Record Badge on Image */}
              <div className="absolute bottom-3 left-3 bg-black/80 backdrop-blur-md px-2.5 py-0.5 rounded border border-white/20 text-white font-mono text-[11px] font-bold">
                REC: <span className="text-emerald-400">{model.record || '24-2'}</span>
              </div>
            </div>

            {/* Bottom Topps-Style Angled Nameplate Banner */}
            <div className="mt-2.5 bg-gradient-to-r from-[#1c1a26] via-[#2a2438] to-[#161420] border-2 border-amber-500/80 rounded-xl p-3 shadow-xl relative">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-['Oswald'] text-xl font-black text-white tracking-wide uppercase leading-tight drop-shadow">
                    {model.name}
                  </h3>
                  <div className="text-[10px] font-mono text-amber-400 font-bold uppercase tracking-tight mt-0.5">
                    {portrait.position}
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
                <button
                  type="button"
                  onClick={triggerCelebrate}
                  className="hover:text-amber-400 flex items-center gap-1 text-gray-300 font-sans"
                >
                  <Sparkles className="w-3 h-3 text-amber-400" />
                  <span>Cheer</span>
                </button>
                <span className="text-amber-400 font-sans font-bold flex items-center gap-1">
                  Tap to Flip for Career Stats ↻
                </span>
              </div>
            </div>
          </div>

          {/* ============================================================== */}
          {/* BACK SIDE: AUTHENTIC TOPPS STATS SHEET & SCOUTING BIO */}
          {/* ============================================================== */}
          <div
            className="absolute inset-0 w-full h-full rounded-2xl p-4 flex flex-col justify-between border-[6px] border-[#e8dfc8] bg-[#14151e] shadow-2xl overflow-hidden"
            style={{
              backfaceVisibility: 'hidden',
              WebkitBackfaceVisibility: 'hidden',
              transform: 'rotateY(180deg)',
            }}
          >
            {/* Back Header: Card #, Player, Vitals */}
            <div>
              <div className="flex items-center justify-between pb-2 border-b-2 border-amber-500/50">
                <div className="flex items-center space-x-2">
                  <span className="bg-red-700 text-white font-['Oswald'] text-xs font-black px-2 py-0.5 rounded">
                    NO. 24
                  </span>
                  <h4 className="font-['Oswald'] text-base font-bold text-white uppercase">
                    {model.name}
                  </h4>
                </div>
                <span className="font-['Oswald'] text-xs font-bold text-amber-400 uppercase">
                  {model.org}
                </span>
              </div>

              {/* Player Vitals Line (Like Bats/Throws/Weight) */}
              <div className="grid grid-cols-3 gap-1.5 py-2 text-[10px] font-mono text-center border-b border-[#242738]">
                <div className="bg-[#0e1017] p-1 rounded border border-[#202232]">
                  <span className="text-gray-500 block">PARAMS</span>
                  <span className="text-white font-bold">{model.parameters || 'Dense SOTA'}</span>
                </div>
                <div className="bg-[#0e1017] p-1 rounded border border-[#202232]">
                  <span className="text-gray-500 block">CONTEXT</span>
                  <span className="text-emerald-400 font-bold">{model.contextWindow || '200k'}</span>
                </div>
                <div className="bg-[#0e1017] p-1 rounded border border-[#202232]">
                  <span className="text-gray-500 block">CAP HIT</span>
                  <span className="text-amber-400 font-bold">{careerStats.priceOut || '$15'}/M</span>
                </div>
              </div>
            </div>

            {/* Official Topps Career Benchmark Stat Table */}
            <div className="bg-[#0d0f16] border border-[#242738] rounded-xl overflow-hidden my-2">
              <div className="bg-[#171a26] px-3 py-1 text-[10px] font-mono text-gray-400 uppercase font-bold flex justify-between">
                <span>Official Career Benchmark Stat Sheet</span>
                <span className="text-emerald-400">VERIFIED</span>
              </div>
              <div className="p-2 space-y-1.5 text-xs font-mono">
                <div className="flex justify-between py-0.5 border-b border-[#1c1f2e]">
                  <span className="text-gray-400">SWE-bench Verified (%):</span>
                  <span className="text-emerald-400 font-bold">{careerStats.sweBench || '49.0%'}</span>
                </div>
                <div className="flex justify-between py-0.5 border-b border-[#1c1f2e]">
                  <span className="text-gray-400">HumanEval (0-shot Python):</span>
                  <span className="text-white font-bold">{careerStats.humanEval || '93.7%'}</span>
                </div>
                <div className="flex justify-between py-0.5 border-b border-[#1c1f2e]">
                  <span className="text-gray-400">MATH 500 Competition:</span>
                  <span className="text-purple-400 font-bold">{careerStats.math500 || '78.3%'}</span>
                </div>
                <div className="flex justify-between py-0.5 border-b border-[#1c1f2e]">
                  <span className="text-gray-400">GPQA Diamond Science:</span>
                  <span className="text-blue-400 font-bold">{careerStats.gpqa || '65.0%'}</span>
                </div>
                <div className="flex justify-between py-0.5 border-b border-[#1c1f2e]">
                  <span className="text-gray-400">LMSYS Arena Battle Elo:</span>
                  <span className="text-amber-400 font-bold">{careerStats.arenaElo || 1324}</span>
                </div>
                <div className="flex justify-between py-0.5">
                  <span className="text-gray-400">Hardware Throughput:</span>
                  <span className="text-amber-400 font-bold">{careerStats.speed || '75 tok/s'}</span>
                </div>
              </div>
            </div>

            {/* Scouting Report & Executive Quote */}
            <div className="space-y-2 text-xs">
              <div className="bg-[#0e1017] border border-[#222434] p-2.5 rounded-lg space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-['Oswald'] font-bold uppercase text-amber-400">
                    Boomer Hayes Scouting Report:
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      boomerVoice.speak(scoutingTake);
                    }}
                    className="text-[10px] text-red-400 hover:text-white flex items-center gap-1 font-mono"
                  >
                    <Volume2 className="w-3 h-3" />
                    <span>Listen</span>
                  </button>
                </div>
                <p className="text-[11px] text-gray-300 leading-relaxed font-sans">
                  {scoutingTake}
                </p>
              </div>

              {executiveQuote && (
                <div className="bg-[#0e1017] border border-[#222434] p-2 rounded-lg text-[11px] font-sans text-gray-300">
                  <span className="text-[10px] font-mono text-gray-500 block">{executiveQuote.speaker}:</span>
                  <blockquote className="italic border-l border-red-500 pl-2 text-gray-200">
                    &quot;{executiveQuote.quote}&quot;
                  </blockquote>
                </div>
              )}
            </div>

            {/* Back Footer */}
            <div className="pt-2 border-t border-[#222434] flex items-center justify-between text-[10px] font-mono text-gray-500">
              <span>AISPN TOPPS TRADING CARD</span>
              <span className="text-amber-400 font-sans font-bold flex items-center gap-1">
                Tap to Flip Front ↻
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
