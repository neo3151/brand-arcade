import { useState } from 'react';
import type { ModelPlayer, LeagueStanding } from '../types';
import { INITIAL_LEAGUE_STANDINGS } from '../data/tournamentData';
import { boomerVoice } from '../utils/audioBroadcast';
import {
  Swords,
  Trophy,
  Volume2,
  VolumeX,
  Sparkles,
  ArrowRightLeft,
  CheckCircle2,
  Film,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { SportsCenterClipPlayer } from './SportsCenterClipPlayer';

interface TaleOfTheTapeArenaProps {
  onSelectModelCard: (model: ModelPlayer) => void;
  onSwitchToEqualizer?: () => void;
}

interface RivalryPreset {
  id: string;
  title: string;
  tagline: string;
  category: string;
  model1Id: string;
  model2Id: string;
}

const RIVALRY_PRESETS: RivalryPreset[] = [
  {
    id: 'sota-world-title',
    title: 'The SOTA World Championship',
    tagline: 'Anthropic flagship vs. OpenAI flagship for undisputed #1 overall',
    category: 'FRONTIER HEAVYWEIGHTS',
    model1Id: 'claude-3-5-sonnet',
    model2Id: 'gpt-4o',
  },
  {
    id: 'reasoning-war',
    title: 'The Battle of the Deep Thinkers',
    tagline: 'Pure RL Open Reasoning vs. System-2 CoT pioneer',
    category: 'REASONING & MATH',
    model1Id: 'deepseek-r1',
    model2Id: 'openai-o1',
  },
  {
    id: 'coding-clash',
    title: 'The Autonomous SWE Championship',
    tagline: 'Autonomous sandbox agent vs. IDE native tab completion prodigy',
    category: 'AUTONOMOUS CODING',
    model1Id: 'devin-cognition',
    model2Id: 'cursor-claude',
  },
  {
    id: 'speed-demons',
    title: 'The Supersonic 100m Sprint',
    tagline: 'Microsecond inference vs. ultra-throughput sub-10ms MoE',
    category: 'HIGH-SPEED FLASH',
    model1Id: 'gemini-2-0-flash',
    model2Id: 'deepseek-v4-1-flash',
  },
  {
    id: 'open-source-titans',
    title: 'The Open Source Titan Clash',
    tagline: '405B Dense Supergiant vs. 671B Fine-Grained MoE',
    category: 'OPEN SOURCE GIANTS',
    model1Id: 'llama-3-1-405b',
    model2Id: 'deepseek-v3',
  },
  {
    id: 'cinderella-slayer',
    title: 'The Cinderella Giant Slayer',
    tagline: '14B Local Edge Prodigy takes aim at the Foundational Heavyweight',
    category: 'DAVID VS. GOLIATH',
    model1Id: 'phi-4-14b',
    model2Id: 'gpt-4-turbo',
  },
];

interface BoutRound {
  name: string;
  description: string;
  team1Score: number;
  team2Score: number;
  roundWinner: 1 | 2;
  drillNote: string;
}

export const TaleOfTheTapeArena = ({ onSelectModelCard, onSwitchToEqualizer }: TaleOfTheTapeArenaProps) => {
  const standings = INITIAL_LEAGUE_STANDINGS;

  // Selected fighters
  const [model1Id, setModel1Id] = useState<string>('claude-3-5-sonnet');
  const [model2Id, setModel2Id] = useState<string>('gpt-4o');

  // Simulation state
  const [isSimulating, setIsSimulating] = useState<boolean>(false);
  const [simulatedResult, setSimulatedResult] = useState<{
    rounds: BoutRound[];
    score1: number;
    score2: number;
    winner: 1 | 2;
    boomerTake: string;
  } | null>(null);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [showHighlightClip, setShowHighlightClip] = useState<boolean>(false);

  // Find models from standings
  const team1Standing: LeagueStanding =
    standings.find((s) => s.model.id === model1Id) || standings[0];
  const team2Standing: LeagueStanding =
    standings.find((s) => s.model.id === model2Id) || standings[1];

  const m1 = team1Standing.model;
  const m2 = team2Standing.model;



  // Swap fighters
  const handleSwapFighters = () => {
    const temp = model1Id;
    setModel1Id(model2Id);
    setModel2Id(temp);
    setSimulatedResult(null);
  };

  // Apply Rivalry Preset
  const handleSelectPreset = (preset: RivalryPreset) => {
    setModel1Id(preset.model1Id);
    setModel2Id(preset.model2Id);
    setSimulatedResult(null);
  };

  // Run the animated bout simulation
  const handleRunBout = () => {
    setIsSimulating(true);
    setSimulatedResult(null);

    // Calculate comparative stats
    const swe1 = parseFloat(team1Standing.sweBench) || 35;
    const swe2 = parseFloat(team2Standing.sweBench) || 35;
    const elo1 = team1Standing.arenaElo || 1280;
    const elo2 = team2Standing.arenaElo || 1280;
    const cost1 = (m1.pricePerMIn || 2) + (m1.pricePerMOut || 6);
    const cost2 = (m2.pricePerMIn || 2) + (m2.pricePerMOut || 6);
    const cinderellaVariance = ((m1.cinderellaFactor || 20) - (m2.cinderellaFactor || 20)) * 0.05;

    setTimeout(() => {
      // 4 Rounds
      const r1Winner: 1 | 2 = elo1 >= elo2 ? 1 : 2;
      const r1Score1 = r1Winner === 1 ? 25 : 23;
      const r1Score2 = r1Winner === 2 ? 25 : 23;

      const r2Winner: 1 | 2 = swe1 >= swe2 ? 1 : 2;
      const r2Score1 = r2Winner === 1 ? 26 : 22;
      const r2Score2 = r2Winner === 2 ? 26 : 22;

      // Reasoning Round with slight variance
      const r3Winner: 1 | 2 = Math.random() + cinderellaVariance > 0.45 ? (elo1 >= elo2 ? 1 : 2) : (elo1 < elo2 ? 1 : 2);
      const r3Score1 = r3Winner === 1 ? 24 : 23;
      const r3Score2 = r3Winner === 2 ? 24 : 23;

      // Round 4: Cost efficiency & Latency Shootout
      const r4Winner: 1 | 2 = cost1 <= cost2 ? 1 : 2;
      const r4Score1 = r4Winner === 1 ? 24 : 22;
      const r4Score2 = r4Winner === 2 ? 24 : 22;

      const total1 = r1Score1 + r2Score1 + r3Score1 + r4Score1;
      const total2 = r1Score2 + r2Score2 + r3Score2 + r4Score2;

      // Resolve final winner
      const finalWinner: 1 | 2 = total1 > total2 ? 1 : total2 > total1 ? 2 : elo1 >= elo2 ? 1 : 2;
      const winningModel = finalWinner === 1 ? m1 : m2;
      const losingModel = finalWinner === 1 ? m2 : m1;

      // Boomer Hayes signature reaction take
      const catchphrases = [
        `He could... go... all... the... way! ${winningModel.name} delivers the knockout punch over ${losingModel.name}!`,
        `Boo-yah! What an absolute slobberknocker in the arena! ${winningModel.name} takes the decision!`,
        `Turn out the lights, the party is over! ${winningModel.name} lands the SWE-bench uppercut and walks out champion!`,
      ];
      const selectedCatchphrase = catchphrases[Math.floor(Math.random() * catchphrases.length)];
      const boomerTake = `${selectedCatchphrase} Final score: ${Math.max(total1, total2)} to ${Math.min(total1, total2)}. ${winningModel.name} proved why it belongs in the conversation!`;

      setSimulatedResult({
        rounds: [
          {
            name: 'Round 1: Architecture & Model Weight Weigh-In',
            description: 'Context capacity, parameter density, and foundational pretraining check.',
            team1Score: r1Score1,
            team2Score: r1Score2,
            roundWinner: r1Winner,
            drillNote: r1Winner === 1 ? `${m1.name} commands the foundational line` : `${m2.name} controls the opening salvo`,
          },
          {
            name: 'Round 2: SWE-bench Verified Coding Gauntlet',
            description: '500-instance Dockerized Python infilling, syntax validation, and repo bugfix sprint.',
            team1Score: r2Score1,
            team2Score: r2Score2,
            roundWinner: r2Winner,
            drillNote: r2Winner === 1 ? `${m1.name} hits ${swe1}% resolve rate` : `${m2.name} hits ${swe2}% resolve rate`,
          },
          {
            name: 'Round 3: Deep Mathematical Reasoning & AIME Olympiad',
            description: 'Multi-step chain-of-thought derivation, formal proofs, and symbolic math trials.',
            team1Score: r3Score1,
            team2Score: r3Score2,
            roundWinner: r3Winner,
            drillNote: r3Winner === 1 ? `${m1.name} solves the complex proof` : `${m2.name} finds the optimal derivation`,
          },
          {
            name: 'Round 4: Token Economics & Latency Buzzer Beater',
            description: 'Cost per million tokens, time-to-first-token, and throughput efficiency under budget cap.',
            team1Score: r4Score1,
            team2Score: r4Score2,
            roundWinner: r4Winner,
            drillNote: r4Winner === 1 ? `${m1.name} takes the cost-efficiency advantage` : `${m2.name} wins on inference economy`,
          },
        ],
        score1: total1,
        score2: total2,
        winner: finalWinner,
        boomerTake,
      });

      setIsSimulating(false);
      confetti({
        particleCount: 100,
        spread: 90,
        origin: { y: 0.6 },
      });
    }, 600);
  };

  // Play Boomer Hayes audio
  const handlePlayBoomerAudio = () => {
    if (!simulatedResult) return;
    if (isSpeaking) {
      boomerVoice.stop();
      setIsSpeaking(false);
    } else {
      setIsSpeaking(true);
      boomerVoice.speak(simulatedResult.boomerTake, {
        speaker: 'Boomer "Overclock" Hayes',
        playJingle: true,
      });
      // Listen to speech end
      setTimeout(() => {
        setIsSpeaking(false);
      }, 9000);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-[#171924] via-[#1b1c2c] to-[#12131d] border border-[#27293b] rounded-2xl p-6 shadow-2xl relative overflow-hidden">
        <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-[radial-gradient(circle_at_right,rgba(204,0,0,0.15),transparent_70%)] pointer-events-none" />

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="flex items-center space-x-2 text-xs font-mono uppercase text-amber-400 font-bold tracking-wider">
              <Swords className="w-4 h-4 text-red-500" />
              <span>AISPN Tale of the Tape — Head-to-Head Showdown Arena</span>
            </div>
            <h1 className="font-['Oswald'] text-2xl md:text-3xl font-black text-white mt-1 uppercase tracking-tight">
              Model Matchup Arena
            </h1>
            <p className="text-xs md:text-sm text-gray-400 font-sans max-w-2xl mt-1">
              Select any two models from the 100+ roster for a tale-of-the-tape breakdown across SWE-bench, Arena Elo, and pricing, followed by an animated 4-round bout with Boomer Hayes audio commentary!
            </p>
          </div>

          {/* Fight Button & Equalizer Switch */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shrink-0">
            {onSwitchToEqualizer && (
              <button
                type="button"
                onClick={onSwitchToEqualizer}
                className="flex items-center justify-center space-x-1.5 px-4 py-3.5 rounded-xl bg-[#1d202e] hover:bg-[#282c3f] border border-amber-500/40 text-amber-300 font-['Oswald'] font-bold uppercase text-xs tracking-wider transition hover:scale-105"
              >
                <span>⚡ Equalizer Mirror Match →</span>
              </button>
            )}

            <button
              onClick={handleRunBout}
              disabled={isSimulating}
              className="flex items-center justify-center space-x-2 px-6 py-3.5 rounded-xl bg-gradient-to-r from-[#CC0000] to-red-600 hover:from-red-600 hover:to-red-500 text-white font-['Oswald'] font-black uppercase text-base tracking-wider transition shadow-xl shadow-red-950/50 hover:scale-105"
            >
              <Swords className={`w-5 h-5 ${isSimulating ? 'animate-spin' : ''}`} />
              <span>{isSimulating ? 'SIMULATING BOUT...' : 'SIMULATE BOUT!'}</span>
            </button>
          </div>
        </div>

        {/* Featured Rivalries Presets */}
        <div className="mt-6 pt-4 border-t border-[#262838]">
          <div className="text-[11px] font-mono uppercase text-gray-400 font-bold mb-2.5">
            Quick Load: Featured Rivalries
          </div>
          <div className="flex flex-wrap gap-2">
            {RIVALRY_PRESETS.map((rp) => (
              <button
                key={rp.id}
                onClick={() => handleSelectPreset(rp)}
                className="px-3 py-1.5 rounded-lg bg-[#141620] hover:bg-[#1f2233] border border-[#262838] hover:border-amber-500/50 text-left transition group"
              >
                <div className="text-[9px] font-mono text-amber-400 uppercase font-bold">
                  {rp.category}
                </div>
                <div className="text-xs font-['Oswald'] font-bold text-white group-hover:text-amber-400 truncate">
                  {rp.title}
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ============================================================== */}
      {/* THE WEIGH-IN: SIDE-BY-SIDE CONTENDERS */}
      {/* ============================================================== */}
      <div className="grid grid-cols-1 md:grid-cols-11 gap-4 items-center">
        {/* CORNER 1: RED CORNER */}
        <div className="md:col-span-5 bg-[#141620] border-2 border-red-500/40 rounded-2xl p-5 shadow-xl relative overflow-hidden">
          <div className="absolute top-0 right-0 px-3 py-1 bg-red-600/20 text-red-400 text-[10px] font-mono font-bold rounded-bl-xl border-l border-b border-red-500/30">
            RED CORNER • CONTENDER 1
          </div>

          {/* Model Selector Dropdown */}
          <div className="mb-4 pt-1">
            <label className="block text-[10px] font-mono text-gray-400 uppercase mb-1">
              Select Fighter 1:
            </label>
            <div className="relative">
              <select
                value={model1Id}
                onChange={(e) => {
                  setModel1Id(e.target.value);
                  setSimulatedResult(null);
                }}
                className="w-full bg-[#10121a] border border-[#2a2d40] text-white rounded-lg px-3 py-2 text-xs font-mono outline-none focus:border-red-500 transition"
              >
                {standings.map((s) => (
                  <option key={s.model.id} value={s.model.id}>
                    #{s.rank} {s.model.name} ({s.model.org} • {s.division})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Fighter Card */}
          <div className="flex items-center space-x-4">
            <div
              onClick={() => onSelectModelCard(m1)}
              className="w-20 h-20 rounded-xl overflow-hidden border-2 border-red-500/60 shrink-0 bg-[#0c0d14] p-1 cursor-pointer hover:scale-105 transition shadow-lg group relative"
            >
              {m1.avatarUrl && (
                <img
                  src={m1.avatarUrl}
                  alt={m1.name}
                  className="w-full h-full object-contain rounded"
                />
              )}
              <div className="absolute inset-0 bg-red-500/10 opacity-0 group-hover:opacity-100 transition" />
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-center space-x-2">
                <span className="font-['Oswald'] text-2xl font-black text-red-500">
                  {m1.overallRating} OVR
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-red-950/60 border border-red-800 text-red-300 font-bold">
                  RANK #{team1Standing.rank}
                </span>
              </div>
              <h3 className="font-['Oswald'] text-xl font-black text-white truncate mt-0.5">
                {m1.name}
              </h3>
              <p className="text-xs text-gray-400 font-mono truncate">
                {m1.org} • {m1.parameters || m1.version}
              </p>
              <div className="mt-2 text-[10px] font-mono text-gray-400 flex items-center space-x-3">
                <span>Record: <b className="text-white">{m1.record}</b></span>
                <span>Division: <b className="text-gray-300">{team1Standing.division}</b></span>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-[#232536] flex items-center justify-between text-xs font-mono">
            <span className="text-gray-400">Token Pricing:</span>
            <span className="text-white font-bold">
              ${m1.pricePerMIn ?? 0} In / ${m1.pricePerMOut ?? 0} Out
            </span>
          </div>
        </div>

        {/* SWAP CONTENDERS BUTTON */}
        <div className="md:col-span-1 flex justify-center py-2">
          <button
            onClick={handleSwapFighters}
            title="Swap Contenders"
            className="w-12 h-12 rounded-full bg-[#181a25] hover:bg-[#222538] border-2 border-[#2c2f42] hover:border-amber-400 flex items-center justify-center text-amber-400 transition hover:rotate-180 shadow-xl"
          >
            <ArrowRightLeft className="w-5 h-5" />
          </button>
        </div>

        {/* CORNER 2: BLUE/GOLD CORNER */}
        <div className="md:col-span-5 bg-[#141620] border-2 border-amber-500/40 rounded-2xl p-5 shadow-xl relative overflow-hidden">
          <div className="absolute top-0 right-0 px-3 py-1 bg-amber-600/20 text-amber-400 text-[10px] font-mono font-bold rounded-bl-xl border-l border-b border-amber-500/30">
            GOLD CORNER • CONTENDER 2
          </div>

          {/* Model Selector Dropdown */}
          <div className="mb-4 pt-1">
            <label className="block text-[10px] font-mono text-gray-400 uppercase mb-1">
              Select Fighter 2:
            </label>
            <div className="relative">
              <select
                value={model2Id}
                onChange={(e) => {
                  setModel2Id(e.target.value);
                  setSimulatedResult(null);
                }}
                className="w-full bg-[#10121a] border border-[#2a2d40] text-white rounded-lg px-3 py-2 text-xs font-mono outline-none focus:border-amber-500 transition"
              >
                {standings.map((s) => (
                  <option key={s.model.id} value={s.model.id}>
                    #{s.rank} {s.model.name} ({s.model.org} • {s.division})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Fighter Card */}
          <div className="flex items-center space-x-4">
            <div
              onClick={() => onSelectModelCard(m2)}
              className="w-20 h-20 rounded-xl overflow-hidden border-2 border-amber-500/60 shrink-0 bg-[#0c0d14] p-1 cursor-pointer hover:scale-105 transition shadow-lg group relative"
            >
              {m2.avatarUrl && (
                <img
                  src={m2.avatarUrl}
                  alt={m2.name}
                  className="w-full h-full object-contain rounded"
                />
              )}
              <div className="absolute inset-0 bg-amber-500/10 opacity-0 group-hover:opacity-100 transition" />
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-center space-x-2">
                <span className="font-['Oswald'] text-2xl font-black text-amber-400">
                  {m2.overallRating} OVR
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-950/60 border border-amber-800 text-amber-300 font-bold">
                  RANK #{team2Standing.rank}
                </span>
              </div>
              <h3 className="font-['Oswald'] text-xl font-black text-white truncate mt-0.5">
                {m2.name}
              </h3>
              <p className="text-xs text-gray-400 font-mono truncate">
                {m2.org} • {m2.parameters || m2.version}
              </p>
              <div className="mt-2 text-[10px] font-mono text-gray-400 flex items-center space-x-3">
                <span>Record: <b className="text-white">{m2.record}</b></span>
                <span>Division: <b className="text-gray-300">{team2Standing.division}</b></span>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-[#232536] flex items-center justify-between text-xs font-mono">
            <span className="text-gray-400">Token Pricing:</span>
            <span className="text-white font-bold">
              ${m2.pricePerMIn ?? 0} In / ${m2.pricePerMOut ?? 0} Out
            </span>
          </div>
        </div>
      </div>

      {/* ============================================================== */}
      {/* TALE OF THE TAPE STAT COMPARISON GRID */}
      {/* ============================================================== */}
      <div className="bg-[#141620] border border-[#252837] rounded-2xl p-6 shadow-xl space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-[#232536]">
          <h2 className="font-['Oswald'] text-lg font-bold text-white uppercase tracking-wider flex items-center space-x-2">
            <span>Tale of the Tape Metrics</span>
          </h2>
          <span className="text-xs font-mono text-gray-400">
            HEAD-TO-HEAD BENCHMARK METRICS
          </span>
        </div>

        {/* Comparison Rows */}
        <div className="space-y-3">
          {[
            {
              label: 'SWE-bench Verified Coding',
              val1: team1Standing.sweBench,
              val2: team2Standing.sweBench,
              num1: parseFloat(team1Standing.sweBench) || 0,
              num2: parseFloat(team2Standing.sweBench) || 0,
              unit: '%',
              higherIsBetter: true,
            },
            {
              label: 'LMSYS Chatbot Arena Elo',
              val1: `${team1Standing.arenaElo}`,
              val2: `${team2Standing.arenaElo}`,
              num1: team1Standing.arenaElo,
              num2: team2Standing.arenaElo,
              unit: ' pts',
              higherIsBetter: true,
            },
            {
              label: 'Overall Rating (OVR)',
              val1: `${m1.overallRating || 90}`,
              val2: `${m2.overallRating || 90}`,
              num1: m1.overallRating || 90,
              num2: m2.overallRating || 90,
              unit: '',
              higherIsBetter: true,
            },
            {
              label: 'Cinderella / Upset Factor',
              val1: `${m1.cinderellaFactor || 20}%`,
              val2: `${m2.cinderellaFactor || 20}%`,
              num1: m1.cinderellaFactor || 20,
              num2: m2.cinderellaFactor || 20,
              unit: '%',
              higherIsBetter: true,
            },
            {
              label: 'Input Token Cost (Lower = Cheaper)',
              val1: `$${m1.pricePerMIn ?? 0}`,
              val2: `$${m2.pricePerMIn ?? 0}`,
              num1: m1.pricePerMIn ?? 0,
              num2: m2.pricePerMIn ?? 0,
              unit: '',
              higherIsBetter: false,
            },
          ].map((stat) => {
            const edge1 = stat.higherIsBetter ? stat.num1 > stat.num2 : stat.num1 < stat.num2;
            const edge2 = stat.higherIsBetter ? stat.num2 > stat.num1 : stat.num2 < stat.num1;

            return (
              <div
                key={stat.label}
                className="bg-[#10121a] border border-[#212332] rounded-xl p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs font-mono"
              >
                {/* Fighter 1 Stat */}
                <div className="w-full sm:w-1/3 flex items-center justify-start space-x-2">
                  <span
                    className={`font-bold font-['Oswald'] text-base ${
                      edge1 ? 'text-red-400' : 'text-gray-400'
                    }`}
                  >
                    {stat.val1}
                  </span>
                  {edge1 && (
                    <span className="px-1.5 py-0.2 rounded bg-red-950 text-red-300 border border-red-800 text-[10px] font-bold">
                      EDGE
                    </span>
                  )}
                </div>

                {/* Central Label */}
                <div className="w-full sm:w-1/3 text-center uppercase tracking-wider text-gray-300 font-bold text-[11px]">
                  {stat.label}
                </div>

                {/* Fighter 2 Stat */}
                <div className="w-full sm:w-1/3 flex items-center justify-end space-x-2">
                  {edge2 && (
                    <span className="px-1.5 py-0.2 rounded bg-amber-950 text-amber-300 border border-amber-800 text-[10px] font-bold">
                      EDGE
                    </span>
                  )}
                  <span
                    className={`font-bold font-['Oswald'] text-base ${
                      edge2 ? 'text-amber-400' : 'text-gray-400'
                    }`}
                  >
                    {stat.val2}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ============================================================== */}
      {/* SIMULATED BOUT RESULTS & BOOMER CALL */}
      {/* ============================================================== */}
      {simulatedResult && (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
          {/* Winner Banner */}
          <div className="bg-gradient-to-r from-amber-950/70 via-[#1b1c2b] to-red-950/70 border-2 border-amber-500 rounded-3xl p-6 text-center shadow-2xl relative overflow-hidden">
            <div className="text-xs font-mono uppercase font-bold text-amber-400 tracking-widest flex items-center justify-center space-x-1.5">
              <Trophy className="w-4 h-4 text-amber-400" />
              <span>OFFICIAL DECISION • WINNER BY BENCHMARK DOMINANCE</span>
            </div>

            <h2 className="font-['Oswald'] text-3xl md:text-5xl font-black text-white mt-1 uppercase">
              {simulatedResult.winner === 1 ? m1.name : m2.name}
            </h2>

            <div className="font-['Oswald'] text-2xl font-bold text-amber-400 mt-1">
              Final Score: {simulatedResult.score1} — {simulatedResult.score2}
            </div>

            {/* Boomer Call Box */}
            <div className="mt-6 bg-[#0f1118] border border-amber-500/40 rounded-2xl p-5 text-left max-w-2xl mx-auto shadow-inner relative">
              <div className="flex items-center justify-between pb-2 border-b border-[#232536] mb-3">
                <div className="flex items-center space-x-2">
                  <div className="w-7 h-7 rounded-full bg-red-600 flex items-center justify-center text-white font-bold text-xs font-['Oswald']">
                    B
                  </div>
                  <div>
                    <div className="font-['Oswald'] font-bold text-white text-xs">
                      Boomer "Overclock" Hayes
                    </div>
                    <div className="text-[10px] font-mono text-gray-400">
                      Lead Anchor • Fight Breakdown
                    </div>
                  </div>
                </div>

                <button
                  onClick={handlePlayBoomerAudio}
                  className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-black font-mono text-xs font-bold transition shadow"
                >
                  {isSpeaking ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                  <span>{isSpeaking ? 'Stop Audio' : 'Listen to Call'}</span>
                </button>
              </div>

              <blockquote className="font-serif italic text-sm md:text-base text-gray-200">
                "{simulatedResult.boomerTake}"
              </blockquote>
            </div>

            {/* Inspect Card Action + CGI Highlight Reel */}
            <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
              <button
                onClick={() => setShowHighlightClip(!showHighlightClip)}
                className="flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-red-600 via-amber-600 to-amber-500 hover:from-red-500 hover:to-amber-400 text-white font-['Oswald'] uppercase font-black text-xs tracking-wider transition shadow-lg shadow-red-600/30"
              >
                <Film className="w-4 h-4" />
                <span>{showHighlightClip ? 'Hide Highlight Reel' : '🎬 Watch 2.5D SportsCenter Highlight Clip'}</span>
              </button>

              <button
                onClick={() => onSelectModelCard(simulatedResult.winner === 1 ? m1 : m2)}
                className="flex items-center space-x-1.5 px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-['Oswald'] uppercase font-bold text-xs tracking-wider transition shadow"
              >
                <Sparkles className="w-4 h-4" />
                <span>Pull Winner's 3D Trading Card</span>
              </button>

              <button
                onClick={() => onSelectModelCard(simulatedResult.winner === 1 ? m2 : m1)}
                className="flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-[#202230] hover:bg-[#282b3d] text-gray-300 font-mono text-xs font-bold transition"
              >
                <span>Inspect Opponent's Card</span>
              </button>
            </div>

            {/* In-Bout SportsCenter Highlight Clip Drawer */}
            {showHighlightClip && (
              <div className="mt-6 border-t border-white/10 pt-6">
                <SportsCenterClipPlayer
                  customScenario={{
                    id: `bout-${m1.id}-${m2.id}`,
                    sport: 'ufc',
                    sportLabel: 'Tale of the Tape Clash',
                    sportIcon: '🥊',
                    title: `${simulatedResult.winner === 1 ? m1.name : m2.name} Decisive Bout Finale`,
                    quarterOrRound: 'ROUND 4',
                    timestamp: '0:18',
                    p1: {
                      id: (simulatedResult.winner === 1 ? m1 : m2).id,
                      name: (simulatedResult.winner === 1 ? m1 : m2).name,
                      developer: (simulatedResult.winner === 1 ? m1 : m2).org || 'Frontier Lab',
                      role: (simulatedResult.winner === 1 ? m1 : m2).cardTier || 'Contender',
                      image: (simulatedResult.winner === 1 ? m1 : m2).avatarUrl || './cards/claude_35_sonnet_tech.jpg',
                      accentColor: (simulatedResult.winner === 1 ? m1 : m2).logoColor || '#f97316',
                      eloDelta: +34,
                      rating: (simulatedResult.winner === 1 ? team1Standing : team2Standing).arenaElo || 1350,
                    },
                    p2: {
                      id: (simulatedResult.winner === 1 ? m2 : m1).id,
                      name: (simulatedResult.winner === 1 ? m2 : m1).name,
                      developer: (simulatedResult.winner === 1 ? m2 : m1).org || 'Frontier Lab',
                      role: (simulatedResult.winner === 1 ? m2 : m1).cardTier || 'Challenger',
                      image: (simulatedResult.winner === 1 ? m2 : m1).avatarUrl || './cards/gpt_4o_tech.jpg',
                      accentColor: (simulatedResult.winner === 1 ? m2 : m1).logoColor || '#10b981',
                      eloDelta: -34,
                      rating: (simulatedResult.winner === 1 ? team2Standing : team1Standing).arenaElo || 1320,
                    },
                    actionDescription: `${(simulatedResult.winner === 1 ? m1 : m2).name} breaks the pocket and lands the decisive counter punch over ${(simulatedResult.winner === 1 ? m2 : m1).name}!`,
                    boomerCall: simulatedResult.boomerTake,
                    impactWord: '💥 KNOCKOUT!',
                    impactColor: '#f59e0b',
                    telemetry: {
                      statLabel1: 'STRIKE VELOCITY',
                      statVal1: '104.2 MPH',
                      statLabel2: 'SWE-BENCH RESOLVE',
                      statVal2: `${(simulatedResult.winner === 1 ? team1Standing : team2Standing).sweBench}%`,
                      routeOrStrike: 'SWE-Bench Slip & Uppercut',
                    },
                  }}
                  onClose={() => setShowHighlightClip(false)}
                />
              </div>
            )}
          </div>

          {/* Round-by-Round Breakdown */}
          <div className="bg-[#141620] border border-[#252837] rounded-2xl p-6 shadow-xl">
            <h3 className="font-['Oswald'] text-base font-bold text-white uppercase tracking-wider mb-4">
              Round-by-Round Bout Log
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {simulatedResult.rounds.map((r, idx) => (
                <div
                  key={r.name}
                  className="bg-[#10121a] border border-[#232536] rounded-xl p-4 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between text-xs font-mono text-gray-400 pb-1.5 border-b border-[#1e202d]">
                      <span className="font-bold text-white font-['Oswald']">
                        ROUND {idx + 1}
                      </span>
                      <span className="text-amber-400 font-bold">
                        {r.team1Score} — {r.team2Score}
                      </span>
                    </div>
                    <h4 className="font-['Oswald'] font-bold text-white text-sm mt-2">
                      {r.name}
                    </h4>
                    <p className="text-xs text-gray-400 font-sans mt-1">
                      {r.description}
                    </p>
                  </div>

                  <div className="mt-3 pt-2 border-t border-[#1e202d] text-[11px] font-mono text-emerald-400 flex items-center space-x-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    <span>{r.drillNote}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
