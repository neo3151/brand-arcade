import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  Volume2,
  VolumeX,
  Zap,
  Activity,
  Maximize2,
  Minimize2,
  Tv,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { sfx, boomerVoice } from '../utils/audioBroadcast';

export interface HighlightClipScenario {
  id: string;
  sport: 'ufc' | 'nfl' | 'nba';
  sportLabel: string;
  sportIcon: string;
  title: string;
  quarterOrRound: string;
  timestamp: string;
  p1: {
    id: string;
    name: string;
    developer: string;
    role: string;
    image: string;
    accentColor: string;
    eloDelta: number;
    rating: number;
  };
  p2: {
    id: string;
    name: string;
    developer: string;
    role: string;
    image: string;
    accentColor: string;
    eloDelta: number;
    rating: number;
  };
  actionDescription: string;
  boomerCall: string;
  impactWord: string;
  impactColor: string;
  telemetry: {
    statLabel1: string;
    statVal1: string;
    statLabel2: string;
    statVal2: string;
    routeOrStrike: string;
  };
}

const DEFAULT_SCENARIOS: HighlightClipScenario[] = [
  {
    id: 'ufc-claude-gpt4o',
    sport: 'ufc',
    sportLabel: 'MMA Combat',
    sportIcon: '🥊',
    title: 'SWE-Bench Liver Kick Counter',
    quarterOrRound: 'ROUND 3',
    timestamp: '0:42',
    p1: {
      id: 'claude-3-7-sonnet',
      name: 'Claude 3.7 Sonnet',
      developer: 'Anthropic',
      role: 'Heavyweight Striker',
      image: './cards/claude_35_sonnet_tech.jpg',
      accentColor: '#f97316',
      eloDelta: +34,
      rating: 1385,
    },
    p2: {
      id: 'gpt-4o',
      name: 'GPT-4o',
      developer: 'OpenAI',
      role: 'Omni-Grappler',
      image: './cards/gpt_4o_tech.jpg',
      accentColor: '#10b981',
      eloDelta: -34,
      rating: 1358,
    },
    actionDescription: 'Claude 3.7 slips GPT-4o\'s straight right and lands a devastating SWE-Bench liver strike!',
    boomerCall: "Turn out the lights, the party is over! Claude 3.7 slips the jab and detonates the liver kick! Overclock is in full effect!",
    impactWord: '💥 CRACK!',
    impactColor: '#f59e0b',
    telemetry: {
      statLabel1: 'STRIKE VELOCITY',
      statVal1: '98.4 MPH',
      statLabel2: 'IMPACT FORCE',
      statVal2: '850 PSI',
      routeOrStrike: 'Level Change Slip Counter',
    },
  },
  {
    id: 'nfl-deepseek-gemini',
    sport: 'nfl',
    sportLabel: 'Gridiron NFL',
    sportIcon: '🏈',
    title: '4th & 8 Walk-Off Pylon Laser',
    quarterOrRound: '4TH QUARTER',
    timestamp: '0:14',
    p1: {
      id: 'deepseek-r1',
      name: 'DeepSeek-R1',
      developer: 'DeepSeek',
      role: 'Gunslinger QB',
      image: './cards/deepseek_r1_tech.jpg',
      accentColor: '#00d2ff',
      eloDelta: +41,
      rating: 1362,
    },
    p2: {
      id: 'gemini-2-flash',
      name: 'Gemini 2.0 Flash',
      developer: 'Google DeepMind',
      role: 'Cornerback Blitz',
      image: './cards/gemini_2_flash_tech.jpg',
      accentColor: '#3b82f6',
      eloDelta: -41,
      rating: 1345,
    },
    actionDescription: 'DeepSeek-R1 sidesteps the zero-blitz, step-throws an absolute 28-yard frozen rope into the pylon!',
    boomerCall: "He could... go... all... the... way! DeepSeek-R1 drops an absolute dime into triple coverage! Walk-off touchdown!",
    impactWord: '⚡ TOUCHDOWN!',
    impactColor: '#38bdf8',
    telemetry: {
      statLabel1: 'AIR DISTANCE',
      statVal1: '52.4 YDS',
      statLabel2: 'RELEASE TIME',
      statVal2: '1.82 SEC',
      routeOrStrike: 'Corner Post Pylon Seam',
    },
  },
  {
    id: 'nba-grok-llama',
    sport: 'nba',
    sportLabel: 'Hardcourt NBA',
    sportIcon: '🏀',
    title: 'Step-Back 3-Pointer at the Horn',
    quarterOrRound: '4TH QUARTER',
    timestamp: '0:01',
    p1: {
      id: 'grok-3',
      name: 'Grok 3',
      developer: 'xAI',
      role: 'Point God',
      image: './cards/grok_3_tech.jpg',
      accentColor: '#e11d48',
      eloDelta: +38,
      rating: 1374,
    },
    p2: {
      id: 'llama-3-1-405b',
      name: 'Llama 3.1 405B',
      developer: 'Meta AI',
      role: 'Rim Protector',
      image: './cards/llama_31_405b_tech.jpg',
      accentColor: '#8b5cf6',
      eloDelta: -38,
      rating: 1352,
    },
    actionDescription: 'Grok 3 executes a vicious crossover step-back from 29 feet over the outstretched 7-foot wingspan!',
    boomerCall: "Boo-yah! Grok 3 with the step-back at the buzzer! Splash! Pure unadulterated computing power!",
    impactWord: '🔥 BUZZER BEATER!',
    impactColor: '#ec4899',
    telemetry: {
      statLabel1: 'SHOT DISTANCE',
      statVal1: '29.3 FT',
      statLabel2: 'CONTEST LEVEL',
      statVal2: '89% TIGHT',
      routeOrStrike: 'Between-Legs Step-Back',
    },
  },
];

interface SportsCenterClipPlayerProps {
  customScenario?: HighlightClipScenario;
  onClose?: () => void;
}

export const SportsCenterClipPlayer: React.FC<SportsCenterClipPlayerProps> = ({
  customScenario,
  onClose,
}) => {
  const [selectedScenarioId, setSelectedScenarioId] = useState<string>(
    customScenario?.id || DEFAULT_SCENARIOS[0].id
  );
  const activeScenario = useMemo(() => {
    if (customScenario && customScenario.id === selectedScenarioId) {
      return customScenario;
    }
    return (
      DEFAULT_SCENARIOS.find((s) => s.id === selectedScenarioId) ||
      DEFAULT_SCENARIOS[0]
    );
  }, [customScenario, selectedScenarioId]);

  // Video Timeline & Playback state (duration = 5.0 seconds)
  const DURATION = 5.0;
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1.0);
  const [isAudioMuted, setIsAudioMuted] = useState<boolean>(false);
  const [showTelestrator, setShowTelestrator] = useState<boolean>(true);
  const [showScanlines, setShowScanlines] = useState<boolean>(true);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [hasTriggeredImpact, setHasTriggeredImpact] = useState<boolean>(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const lastTimeRef = useRef<number>(performance.now());
  const animationFrameRef = useRef<number | null>(null);

  // Play audio commentary on impact
  const triggerImpactAudio = (scenario: HighlightClipScenario) => {
    if (isAudioMuted) return;
    sfx.playHeavyImpact();
    setTimeout(() => {
      sfx.playSportsCenterJingle();
      boomerVoice.speak(scenario.boomerCall, {
        speaker: 'Boomer "Overclock" Hayes',
        playJingle: false,
      });
    }, 180);
  };

  // Main playback loop
  useEffect(() => {
    if (!isPlaying) {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      return;
    }

    lastTimeRef.current = performance.now();

    const loop = (now: number) => {
      const delta = (now - lastTimeRef.current) / 1000;
      lastTimeRef.current = now;

      setCurrentTime((prev) => {
        const next = prev + delta * playbackSpeed;

        // Check for impact trigger at t = 2.5s
        if (prev < 2.5 && next >= 2.5 && !hasTriggeredImpact) {
          setHasTriggeredImpact(true);
          triggerImpactAudio(activeScenario);
          confetti({
            particleCount: 45,
            spread: 70,
            origin: { x: 0.55, y: 0.5 },
          });
        }

        if (next >= DURATION) {
          setIsPlaying(false);
          return DURATION;
        }
        return next;
      });

      animationFrameRef.current = requestAnimationFrame(loop);
    };

    animationFrameRef.current = requestAnimationFrame(loop);

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [isPlaying, playbackSpeed, hasTriggeredImpact, activeScenario, isAudioMuted]);

  // Restart / Scrubber handler
  const handleSeek = (newTime: number) => {
    setCurrentTime(newTime);
    if (newTime < 2.4) {
      setHasTriggeredImpact(false);
    }
  };

  const handleRestart = () => {
    setCurrentTime(0);
    setHasTriggeredImpact(false);
    setIsPlaying(true);
    boomerVoice.stop();
  };

  const handleTogglePlay = () => {
    if (currentTime >= DURATION) {
      handleRestart();
    } else {
      setIsPlaying(!isPlaying);
    }
  };

  const handleScenarioChange = (id: string) => {
    setSelectedScenarioId(id);
    setCurrentTime(0);
    setHasTriggeredImpact(false);
    setIsPlaying(true);
    boomerVoice.stop();
  };

  // Timeline Phase Calculations
  // 0.0s - 1.8s: Approach / Standoff
  // 1.8s - 2.5s: Strike Acceleration & Speed Streaks
  // 2.5s - 3.2s: Climax Impact & Screen Freeze / Shake
  // 3.2s - 5.0s: Recoil, Telestrator Vectors & Lower Third Ticker
  const progress = currentTime / DURATION;
  const isApproaching = currentTime < 1.8;
  const isAccelerating = currentTime >= 1.8 && currentTime < 2.5;
  const isImpact = currentTime >= 2.5 && currentTime < 3.2;
  const isAftermath = currentTime >= 3.2;

  // Screen shake calculation on impact
  const shakeX = isImpact ? (Math.random() - 0.5) * 8 : 0;
  const shakeY = isImpact ? (Math.random() - 0.5) * 8 : 0;

  // Attacker 2.5D position: moves forward into the strike
  const attackerTranslateX = isApproaching
    ? currentTime * 12
    : isAccelerating
    ? 21.6 + (currentTime - 1.8) * 85
    : 81; // locked at strike point

  const attackerScale = isApproaching ? 1.0 : isAccelerating ? 1.08 : isImpact ? 1.15 : 1.05;

  // Defender 2.5D position: takes the hit and reels back
  const defenderTranslateX = isImpact
    ? (currentTime - 2.5) * 45
    : isAftermath
    ? 31.5 + (currentTime - 3.2) * 8
    : 0;

  const defenderRotate = isImpact
    ? (currentTime - 2.5) * 18
    : isAftermath
    ? 12.6
    : 0;

  return (
    <div
      ref={containerRef}
      className={`bg-[#0a0d14] border-2 border-amber-500/50 rounded-2xl overflow-hidden shadow-2xl flex flex-col ${
        isFullscreen ? 'fixed inset-0 z-50 rounded-none' : 'relative max-w-6xl mx-auto my-6'
      }`}
    >
      {/* Top Broadcast Studio Bar */}
      <div className="bg-[#10141f] border-b border-white/10 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 rounded-lg bg-red-600 flex items-center justify-center font-['Oswald'] font-black text-white text-sm tracking-wider shadow">
            AISPN
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="font-['Oswald'] text-xs font-bold text-white uppercase tracking-wider">
                OPTION 3 DEMO // 2.5D SPORTSCENTER MOTION REEL
              </span>
              <span className="text-[10px] font-mono bg-red-500/20 text-red-400 border border-red-500/40 px-2 py-0.2 rounded-full uppercase flex items-center gap-1 font-bold">
                <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
                INSTANT REPLAY
              </span>
            </div>
            <p className="text-[11px] text-gray-400 font-mono">
              Programmatic 2.5D parallax, hit-pause freeze frames, dynamic telestrators, &amp; Boomer voice
            </p>
          </div>
        </div>

        {/* Highlight Scenario Switcher Pills */}
        <div className="flex items-center gap-1.5 bg-[#090b10] p-1 rounded-xl border border-white/10">
          {DEFAULT_SCENARIOS.map((sc) => (
            <button
              key={sc.id}
              onClick={() => handleScenarioChange(sc.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-['Oswald'] uppercase font-bold tracking-wider flex items-center space-x-1.5 transition ${
                selectedScenarioId === sc.id
                  ? 'bg-amber-500 text-black shadow'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <span>{sc.sportIcon}</span>
              <span>{sc.sportLabel}</span>
            </button>
          ))}
        </div>

        {onClose && (
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white font-mono text-xs px-2 py-1 bg-white/5 rounded"
          >
            ✕ Close
          </button>
        )}
      </div>

      {/* =================================================================== */}
      {/* 16:9 DYNAMIC BROADCAST REEL STAGE                                    */}
      {/* =================================================================== */}
      <div
        className="relative w-full aspect-video bg-[#05070c] overflow-hidden select-none"
        style={{
          transform: `translate(${shakeX}px, ${shakeY}px)`,
          transition: isImpact ? 'none' : 'transform 0.1s ease-out',
        }}
      >
        {/* Dynamic Stadium Arena Backdrop with sweep spotlights */}
        <div
          className="absolute inset-0 bg-cover bg-center pointer-events-none opacity-40 mix-blend-screen scale-105"
          style={{
            backgroundImage: `url('./assets/sportscenter_reel_frame.jpg')`,
            filter: 'contrast(1.2) brightness(0.7) blur(2px)',
          }}
        />

        {/* Ambient Stadium Lighting Mesh */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: `radial-gradient(circle at 50% 40%, ${activeScenario.p1.accentColor}25 0%, transparent 60%), radial-gradient(circle at 80% 50%, ${activeScenario.p2.accentColor}20 0%, transparent 55%), radial-gradient(circle at 50% 100%, #000000 0%, transparent 70%)`,
          }}
        />

        {/* Diagonal Split-Screen Electric Clash Line */}
        <div
          className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-1 bg-gradient-to-b from-transparent via-amber-400 to-transparent pointer-events-none opacity-60"
          style={{
            transform: `translateX(-50%) rotate(-12deg)`,
            boxShadow: `0 0 25px #fbbf24`,
          }}
        />

        {/* High-Speed Action Streaks (Visible during acceleration & strike) */}
        {(isAccelerating || isImpact) && (
          <div className="absolute inset-0 pointer-events-none overflow-hidden opacity-50">
            {[...Array(6)].map((_, i) => (
              <div
                key={i}
                className="absolute h-0.5 bg-gradient-to-r from-transparent via-white to-transparent"
                style={{
                  top: `${18 + i * 14}%`,
                  left: '-10%',
                  width: '120%',
                  transform: `scaleX(${isImpact ? 1.5 : 1}) skewX(-25deg)`,
                  opacity: 0.4 + Math.random() * 0.4,
                }}
              />
            ))}
          </div>
        )}

        {/* ================================================================= */}
        {/* 2.5D CONTENDER LAYER 1: ATTACKER (CLAUDE / DEEPSEEK / GROK)       */}
        {/* ================================================================= */}
        <div
          className="absolute top-1/2 -translate-y-1/2 z-10 transition-transform duration-75"
          style={{
            left: '12%',
            transform: `translate(${attackerTranslateX}px, -50%) scale(${attackerScale})`,
          }}
        >
          <div className="relative w-56 sm:w-72 md:w-80 aspect-[4/5] rounded-2xl overflow-hidden border-2 border-amber-400/80 shadow-[0_15px_45px_rgba(0,0,0,0.9)]">
            <img
              src={activeScenario.p1.image}
              alt={activeScenario.p1.name}
              className="w-full h-full object-cover object-center"
            />
            {/* Glow Aura */}
            <div
              className="absolute inset-0 pointer-events-none mix-blend-screen"
              style={{
                background: `linear-gradient(135deg, ${activeScenario.p1.accentColor}40 0%, transparent 60%)`,
              }}
            />
            {/* Card Badge */}
            <div className="absolute top-2 left-2 bg-black/80 backdrop-blur-sm border border-white/20 px-2 py-0.5 rounded font-mono text-[9px] text-white font-bold">
              #{activeScenario.p1.developer}
            </div>
          </div>
        </div>

        {/* ================================================================= */}
        {/* 2.5D CONTENDER LAYER 2: DEFENDER (GPT-4O / GEMINI / LLAMA)        */}
        {/* ================================================================= */}
        <div
          className="absolute top-1/2 -translate-y-1/2 z-10 transition-transform duration-75"
          style={{
            right: '12%',
            transform: `translate(${defenderTranslateX}px, -50%) rotate(${defenderRotate}deg) scale(${
              isImpact ? 0.95 : 1.0
            })`,
          }}
        >
          <div className="relative w-56 sm:w-72 md:w-80 aspect-[4/5] rounded-2xl overflow-hidden border-2 border-sky-400/80 shadow-[0_15px_45px_rgba(0,0,0,0.9)]">
            <img
              src={activeScenario.p2.image}
              alt={activeScenario.p2.name}
              className="w-full h-full object-cover object-center"
            />
            {/* Glow Aura */}
            <div
              className="absolute inset-0 pointer-events-none mix-blend-screen"
              style={{
                background: `linear-gradient(225deg, ${activeScenario.p2.accentColor}40 0%, transparent 60%)`,
              }}
            />
            {/* Card Badge */}
            <div className="absolute top-2 right-2 bg-black/80 backdrop-blur-sm border border-white/20 px-2 py-0.5 rounded font-mono text-[9px] text-white font-bold">
              #{activeScenario.p2.developer}
            </div>
          </div>
        </div>

        {/* ================================================================= */}
        {/* CLIMAX HIT EFFECT: IMPACT SHOCKWAVE + COMIC HIT TYPOGRAPHY       */}
        {/* ================================================================= */}
        {isImpact && (
          <div className="absolute inset-0 z-30 flex items-center justify-center pointer-events-none">
            {/* Screen Flash Strobe */}
            <div className="absolute inset-0 bg-white/20 mix-blend-overlay animate-pulse" />

            {/* Shockwave Energy Ring */}
            <div
              className="w-72 h-72 rounded-full border-4 border-amber-300 animate-ping"
              style={{
                boxShadow: `0 0 60px ${activeScenario.impactColor}`,
              }}
            />

            {/* Kinetic Hit Typography */}
            <div
              className="font-['Oswald'] text-5xl sm:text-7xl font-black italic text-yellow-300 uppercase tracking-wider drop-shadow-[0_8px_0_#000000] rotate-[-6deg] animate-bounce"
              style={{
                textShadow: `0 0 25px ${activeScenario.impactColor}, 3px 3px 0 #000, -3px -3px 0 #000`,
              }}
            >
              {activeScenario.impactWord}
            </div>
          </div>
        )}

        {/* ================================================================= */}
        {/* TELESTRATOR HUD VECTOR OVERLAYS (Tactical Pen Lines)              */}
        {/* ================================================================= */}
        {showTelestrator && (
          <svg className="absolute inset-0 w-full h-full pointer-events-none z-20">
            <defs>
              <marker
                id="telestratorArrow"
                viewBox="0 0 10 10"
                refX="5"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 0 L 10 5 L 0 10 z" fill="#facc15" />
              </marker>
            </defs>

            {/* Telestrator Vector Arc tracing strike trajectory */}
            <path
              d="M 320 220 Q 480 140 600 240"
              fill="none"
              stroke="#facc15"
              strokeWidth="4"
              strokeDasharray="8,6"
              markerEnd="url(#telestratorArrow)"
              className="opacity-90"
            />

            {/* Strike Bullseye Target */}
            <circle
              cx="600"
              cy="240"
              r={isImpact ? '28' : '18'}
              fill="none"
              stroke="#facc15"
              strokeWidth="2.5"
              className="animate-pulse"
            />
            <circle cx="600" cy="240" r="4" fill="#facc15" />

            {/* Telestrator Text Annotation */}
            <text
              x="360"
              y="155"
              fill="#facc15"
              fontSize="12"
              fontFamily="monospace"
              fontWeight="bold"
            >
              ⚡ {activeScenario.telemetry.routeOrStrike}
            </text>
          </svg>
        )}

        {/* ================================================================= */}
        {/* TOP BROADCAST OVERLAYS (Score Bug + Telemetry Gauge)              */}
        {/* ================================================================= */}
        {/* Top-Left: Live Replay Watermark */}
        <div className="absolute top-4 left-4 z-20 flex items-center space-x-2 bg-black/85 backdrop-blur-md border border-white/20 px-3 py-1.5 rounded-lg text-white font-mono text-xs">
          <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-ping" />
          <span className="font-bold text-red-400">AISPN REPLAY</span>
          <span className="text-gray-400">|</span>
          <span className="text-amber-300 font-bold">
            {playbackSpeed === 0.25 ? '0.25x SLOW-MO' : `${playbackSpeed}x SPEED`}
          </span>
          <span className="text-gray-400">|</span>
          <span>CAM 02 [HIGH-SPEED]</span>
        </div>

        {/* Top-Right: Telestrator Velocity Gauge */}
        <div className="absolute top-4 right-4 z-20 bg-black/85 backdrop-blur-md border border-amber-500/40 px-3 py-1.5 rounded-lg text-right font-mono text-xs space-y-0.5">
          <div className="text-[10px] text-gray-400 uppercase tracking-widest flex items-center justify-end gap-1">
            <Activity className="w-3 h-3 text-amber-400" />
            <span>TELESTRATOR TELEMETRY</span>
          </div>
          <div className="text-white font-bold">
            <span className="text-amber-300">{activeScenario.telemetry.statVal1}</span>{' '}
            <span className="text-gray-400 text-[10px]">({activeScenario.telemetry.statLabel1})</span>
          </div>
          <div className="text-sky-300 text-[11px] font-semibold">
            {activeScenario.telemetry.statVal2}{' '}
            <span className="text-gray-400 text-[9px]">({activeScenario.telemetry.statLabel2})</span>
          </div>
        </div>

        {/* ================================================================= */}
        {/* BOTTOM: AUTHENTIC SPORTSCENTER LOWER-THIRD SCOREBOARD BANNER      */}
        {/* ================================================================= */}
        <div className="absolute bottom-0 inset-x-0 z-20 bg-gradient-to-t from-black via-black/95 to-transparent pt-8 pb-3 px-4">
          <div className="bg-[#12141f]/95 border-2 border-red-600/80 rounded-xl overflow-hidden shadow-2xl backdrop-blur-md">
            {/* Red Metallic Header Bar */}
            <div className="bg-gradient-to-r from-red-700 via-red-600 to-red-800 px-3 py-1 flex items-center justify-between text-white font-['Oswald'] text-xs font-bold uppercase tracking-wider">
              <div className="flex items-center space-x-2">
                <span className="bg-black/40 px-2 py-0.5 rounded text-[10px]">
                  {activeScenario.quarterOrRound} ({activeScenario.timestamp})
                </span>
                <span>{activeScenario.title}</span>
              </div>
              <div className="flex items-center space-x-2 text-[11px] font-mono">
                <span className="text-amber-300 font-bold">DECISIVE PLAY OF THE MATCH</span>
                <span className="bg-emerald-500/30 text-emerald-300 border border-emerald-500/50 px-1.5 rounded">
                  ELO {activeScenario.p1.eloDelta > 0 ? `+${activeScenario.p1.eloDelta}` : activeScenario.p1.eloDelta}
                </span>
              </div>
            </div>

            {/* Matchup & Boomer Voice Ticker Body */}
            <div className="p-3 flex flex-wrap items-center justify-between gap-3">
              {/* Contender 1 (Winner) */}
              <div className="flex items-center space-x-2.5">
                <div
                  className="w-8 h-8 rounded-lg flex items-center justify-center font-bold text-black text-xs font-['Oswald'] shadow"
                  style={{ backgroundColor: activeScenario.p1.accentColor }}
                >
                  WIN
                </div>
                <div>
                  <div className="text-xs font-['Oswald'] font-bold text-white uppercase tracking-wide">
                    {activeScenario.p1.name}
                  </div>
                  <div className="text-[10px] font-mono text-gray-400">
                    {activeScenario.p1.developer} • {activeScenario.p1.role}
                  </div>
                </div>
              </div>

              {/* Middle Play Call / Boomer Hayes Take */}
              <div className="flex-1 max-w-xl bg-black/50 border border-white/10 rounded-lg px-3 py-1.5 text-xs">
                <div className="text-[10px] font-mono text-amber-400 uppercase font-bold flex items-center gap-1.5 mb-0.5">
                  <Volume2 className="w-3 h-3 text-amber-400" />
                  <span>BOOMER HAYES ON THE CALL:</span>
                </div>
                <p className="text-white text-xs italic font-serif leading-tight">
                  &ldquo;{activeScenario.boomerCall}&rdquo;
                </p>
              </div>

              {/* Contender 2 (Defeated) */}
              <div className="flex items-center space-x-2.5 opacity-75">
                <div className="text-right">
                  <div className="text-xs font-['Oswald'] font-bold text-white uppercase tracking-wide">
                    {activeScenario.p2.name}
                  </div>
                  <div className="text-[10px] font-mono text-gray-400">
                    {activeScenario.p2.developer}
                  </div>
                </div>
                <div
                  className="w-8 h-8 rounded-lg flex items-center justify-center font-bold text-white text-xs font-['Oswald'] bg-[#1e2335] border border-white/20"
                >
                  DEF
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Retro CRT Scanline Texture Overlay */}
        {showScanlines && (
          <div
            className="absolute inset-0 pointer-events-none opacity-15"
            style={{
              backgroundImage:
                'repeating-linear-gradient(0deg, #000 0px, #000 2px, transparent 2px, transparent 4px)',
            }}
          />
        )}
      </div>

      {/* =================================================================== */}
      {/* TIMELINE SCRUBBER & BROADCAST CONTROLS BAR                          */}
      {/* =================================================================== */}
      <div className="bg-[#0e111a] border-t border-white/10 p-4 space-y-3">
        {/* Scrubber Bar */}
        <div className="flex items-center space-x-3">
          <span className="font-mono text-xs text-amber-400 font-bold w-12 text-right">
            {currentTime.toFixed(2)}s
          </span>

          <div
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const clickPos = (e.clientX - rect.left) / rect.width;
              handleSeek(clickPos * DURATION);
            }}
            className="flex-1 h-2.5 bg-white/10 rounded-full relative cursor-pointer group"
          >
            {/* Impact Marker Pin at t = 2.5s */}
            <div
              className="absolute top-0 bottom-0 w-1 bg-red-500 z-10"
              style={{ left: '50%' }}
              title="Impact Climax Point (2.50s)"
            >
              <div className="absolute -top-3 -translate-x-1/2 text-[9px] font-mono font-bold text-red-400 uppercase">
                HIT
              </div>
            </div>

            {/* Filled Progress */}
            <div
              className="h-full bg-gradient-to-r from-red-600 via-amber-500 to-yellow-400 rounded-full relative"
              style={{ width: `${progress * 100}%` }}
            >
              <div className="absolute right-0 top-1/2 -translate-y-1/2 w-3.5 h-3.5 bg-white rounded-full shadow border-2 border-amber-500 scale-100 group-hover:scale-125 transition-transform" />
            </div>
          </div>

          <span className="font-mono text-xs text-gray-500 w-12">
            {DURATION.toFixed(2)}s
          </span>
        </div>

        {/* Buttons Row */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          {/* Play / Restart Controls */}
          <div className="flex items-center space-x-2">
            <button
              onClick={handleTogglePlay}
              className="bg-amber-500 hover:bg-amber-400 text-black font-['Oswald'] text-xs font-black uppercase tracking-wider px-4 py-2 rounded-xl flex items-center space-x-1.5 shadow transition"
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span>{isPlaying ? 'PAUSE' : 'PLAY CLIP'}</span>
            </button>

            <button
              onClick={handleRestart}
              className="bg-[#1b1f2e] hover:bg-[#252b40] text-gray-300 hover:text-white border border-white/15 px-3 py-2 rounded-xl text-xs font-mono flex items-center space-x-1.5 transition"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>REPLAY</span>
            </button>
          </div>

          {/* Speed Selector (Slow-Mo) */}
          <div className="flex items-center space-x-1 bg-[#121520] p-1 rounded-xl border border-white/10 font-mono text-xs">
            <span className="text-[10px] text-gray-400 px-2 uppercase font-bold">SPEED:</span>
            {[
              { val: 0.25, label: '0.25x' },
              { val: 0.5, label: '0.5x' },
              { val: 1.0, label: '1.0x' },
            ].map((spd) => (
              <button
                key={spd.val}
                onClick={() => setPlaybackSpeed(spd.val)}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition ${
                  playbackSpeed === spd.val
                    ? 'bg-red-600 text-white shadow'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                {spd.label}
              </button>
            ))}
          </div>

          {/* Toggles (Telestrator, CRT, Audio, Fullscreen) */}
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setShowTelestrator(!showTelestrator)}
              className={`px-3 py-1.5 rounded-xl text-xs font-mono border transition flex items-center space-x-1 ${
                showTelestrator
                  ? 'bg-amber-500/20 border-amber-400 text-amber-300'
                  : 'bg-[#151824] border-white/10 text-gray-400'
              }`}
            >
              <Zap className="w-3.5 h-3.5" />
              <span>Telestrator</span>
            </button>

            <button
              onClick={() => setShowScanlines(!showScanlines)}
              className={`px-3 py-1.5 rounded-xl text-xs font-mono border transition flex items-center space-x-1 ${
                showScanlines
                  ? 'bg-sky-500/20 border-sky-400 text-sky-300'
                  : 'bg-[#151824] border-white/10 text-gray-400'
              }`}
            >
              <Tv className="w-3.5 h-3.5" />
              <span>CRT Scan</span>
            </button>

            <button
              onClick={() => {
                const nextMuted = !isAudioMuted;
                setIsAudioMuted(nextMuted);
                if (nextMuted) {
                  boomerVoice.stop();
                }
              }}
              className={`p-2 rounded-xl text-xs font-mono border transition ${
                !isAudioMuted
                  ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300'
                  : 'bg-[#151824] border-white/10 text-gray-400'
              }`}
              title={isAudioMuted ? 'Unmute Audio' : 'Mute Audio'}
            >
              {isAudioMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
            </button>

            <button
              onClick={() => setIsFullscreen(!isFullscreen)}
              className="p-2 rounded-xl text-xs font-mono border border-white/10 bg-[#151824] text-gray-300 hover:text-white transition"
              title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
            >
              {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
