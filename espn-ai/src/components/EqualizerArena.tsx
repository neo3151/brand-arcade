import { useState } from 'react';
import type { ModelPlayer } from '../types';
import { INITIAL_LEAGUE_STANDINGS } from '../data/tournamentData';
import { getModelLogo } from '../data/modelLogos';
import { getModelPortrait } from '../data/modelPortraits';
import { boomerVoice } from '../utils/audioBroadcast';
import {
  Swords,
  Trophy,
  Volume2,
  VolumeX,
  ArrowRightLeft,
  Shield,
  Zap,
  Target,
  Play,
  Activity,
  Flame,
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface EqualizerArenaProps {
  onSelectModelCard: (model: ModelPlayer) => void;
}

export type EqualizerSport = 'ufc' | 'nfl' | 'nba';

interface EqualizerPreset {
  id: string;
  sport: EqualizerSport;
  sportLabel: string;
  sportIcon: string;
  title: string;
  equalAsset: string; // The identical fighter or team
  equalAttributes: string;
  situation: string;
}

const EQUALIZER_PRESETS: EqualizerPreset[] = [
  // UFC / Combat
  {
    id: 'ufc-jones',
    sport: 'ufc',
    sportLabel: 'UFC Championship',
    sportIcon: '🥊',
    title: 'The Heavyweight King Mirror Match',
    equalAsset: 'Jon "Bones" Jones (Prime Champion)',
    equalAttributes: '84.5" Reach, 95 Striking, 96 Takedown Defense, 94 Cardio, 97 Fight IQ (Identical on both sides)',
    situation: '3-Round Heavyweight Bout in Las Vegas. Pure tactical distance control, leg kicks, clinch wrestling, and spinning elbows.',
  },
  {
    id: 'boxing-ali',
    sport: 'ufc',
    sportLabel: 'Heavyweight Boxing',
    sportIcon: '🥊',
    title: 'The Rumble in the Neural Ring',
    equalAsset: 'Muhammad Ali (1974 Peak)',
    equalAttributes: '80" Reach, 99 Hand Speed, 98 Footwork, 95 Chin, 96 Stamina (Identical on both sides)',
    situation: '10-Round Championship Boxing. Stiff probing jabs, anchor punches, counter-angles, and rope-a-dope pacing.',
  },
  {
    id: 'ufc-makhachev',
    sport: 'ufc',
    sportLabel: 'UFC Championship',
    sportIcon: '🥊',
    title: 'The Dagestani Chain-Wrestling Mirror',
    equalAsset: 'Islam Makhachev (PFP #1)',
    equalAttributes: '70.5" Reach, 93 Striking, 98 Sambo Grappling, 95 Submission Defense (Identical on both sides)',
    situation: 'Championship Lightweight Bout. Level changes, upper-body trips, cage smothers, and counter left-hooks.',
  },

  // NFL Gridiron
  {
    id: 'nfl-chiefs',
    sport: 'nfl',
    sportLabel: 'NFL Gridiron',
    sportIcon: '🏈',
    title: 'The Two-Minute Clutch Drive',
    equalAsset: 'Kansas City Chiefs (Mahomes + Reid Playbook)',
    equalAttributes: '99 QB Arm Talent, Elite Pass Pro, Reid RPO Playbook, Spagnuolo Cover-Zero Blitz (Identical)',
    situation: '4th Quarter, 1:45 remaining, tied 24-24. Starting at OWN 25 with 2 timeouts. 75 yards to the Lombardi Trophy.',
  },
  {
    id: 'nfl-49ers',
    sport: 'nfl',
    sportLabel: 'NFL Gridiron',
    sportIcon: '🏈',
    title: 'The Shanahan Masterclass Mirror',
    equalAsset: 'San Francisco 49ers (Shanahan Zone Offense)',
    equalAttributes: 'Elite Outside Zone Run, Deebo/Aiyuk Motion, Warner Middle Patrol, Bosa Edge Rush (Identical)',
    situation: '4th Quarter, 2:15 remaining, down by 4 (23-27). 80 yards away on 4th & 2 in enemy territory.',
  },

  // NBA 2K
  {
    id: 'nba-warriors',
    sport: 'nba',
    sportLabel: 'NBA 2K Clutch Time',
    sportIcon: '🏀',
    title: 'The 2017 Hamptons 5 Mirror Match',
    equalAsset: '2017 Golden State Warriors (Steph, KD, Klay, Draymond, Iggy)',
    equalAttributes: '99 3PT Shooting, 98 Ball Movement, 96 Switch-All Defense, 99 Spacing (Identical on both sides)',
    situation: 'Game 7, 4th Quarter, 106-106 tied, 1:30 on the clock. 4 high-leverage possessions remaining.',
  },
  {
    id: 'nba-bulls',
    sport: 'nba',
    sportLabel: 'NBA 2K Clutch Time',
    sportIcon: '🏀',
    title: 'The 1996 72-Win Bulls Mirror',
    equalAsset: '1996 Chicago Bulls (Jordan, Pippen, Rodman, Harper, Kukoc)',
    equalAttributes: '99 Mid-Range Fadeaway, 99 Perimeter Lockdown, 99 Rebound Margin, Triangle Offense (Identical)',
    situation: 'Final 2 minutes, tied 98-98 in the United Center. Physical isolation, post entry, and perimeter traps.',
  },
];

interface PlaycallResult {
  stepName: string;
  clockOrRound: string;
  team1Tactics: string;
  team2Tactics: string;
  team1Reasoning: string;
  team2Reasoning: string;
  outcomeText: string;
  statImpact: string;
  team1ScoreDelta: number;
  team2ScoreDelta: number;
  momentum: 1 | 2 | 'even';
}

interface MatchSimulationResult {
  preset: EqualizerPreset;
  winner: 1 | 2;
  score1: number;
  score2: number;
  methodOfVictory: string;
  clashes: PlaycallResult[];
  boomerTake: string;
  boxScore: {
    stat1Label: string;
    stat1Val1: string;
    stat1Val2: string;
    stat2Label: string;
    stat2Val1: string;
    stat2Val2: string;
    stat3Label: string;
    stat3Val1: string;
    stat3Val2: string;
  };
}

export const EqualizerArena = ({ onSelectModelCard }: EqualizerArenaProps) => {
  const standings = INITIAL_LEAGUE_STANDINGS;

  // Selected models
  const [model1Id, setModel1Id] = useState<string>('claude-3-5-sonnet');
  const [model2Id, setModel2Id] = useState<string>('deepseek-r1');

  // Sport and preset
  const [activeSport, setActiveSport] = useState<EqualizerSport>('ufc');
  const [activePresetId, setActivePresetId] = useState<string>('ufc-jones');

  // Simulation state
  const [isSimulating, setIsSimulating] = useState<boolean>(false);
  const [simResult, setSimResult] = useState<MatchSimulationResult | null>(null);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);

  // Filter presets by active sport
  const filteredPresets = EQUALIZER_PRESETS.filter((p) => p.sport === activeSport);
  const currentPreset = EQUALIZER_PRESETS.find((p) => p.id === activePresetId) || filteredPresets[0];

  // Lookup model entities
  const standing1 = standings.find((s) => s.model.id === model1Id) || standings[0];
  const standing2 = standings.find((s) => s.model.id === model2Id) || standings[1];
  const m1 = standing1.model;
  const m2 = standing2.model;

  const portrait1 = getModelPortrait(m1.id);
  const portrait2 = getModelPortrait(m2.id);

  const logo1 = getModelLogo(m1.id);
  const logo2 = getModelLogo(m2.id);

  // Swap corners
  const handleSwap = () => {
    const temp = model1Id;
    setModel1Id(model2Id);
    setModel2Id(temp);
    setSimResult(null);
  };

  // Run the Equalizer Simulation
  const handleRunMatch = () => {
    setIsSimulating(true);
    setSimResult(null);

    // Traits derived from verified benchmarks:
    // sweBench = precision, low turnover rate, tactical discipline
    // arenaElo = overall intelligence and high-leverage decision quality
    // parameters/price = brute force power vs agility
    const swe1 = parseFloat(standing1.sweBench) || 45;
    const swe2 = parseFloat(standing2.sweBench) || 45;
    const elo1 = standing1.arenaElo || 1320;
    const elo2 = standing2.arenaElo || 1320;

    // Tactical Archetypes
    const getArchetype = (model: ModelPlayer, swe: number, _elo: number) => {
      if (model.id.includes('r1') || model.id.includes('o1') || model.id.includes('o3')) {
        return {
          style: 'System-2 Deep Adaptation',
          strength: 'Excels in late rounds, calculating counter-probabilities and exploiting opponent tendencies.',
          bonusLate: 1.25,
          bonusEarly: 0.9,
        };
      }
      if (swe >= 48) {
        return {
          style: 'Algorithmic Precision & Discipline',
          strength: 'Flawless execution, zero unforced errors, razor-sharp fundamental play-calling.',
          bonusLate: 1.05,
          bonusEarly: 1.15,
        };
      }
      if (model.id.includes('flash') || model.id.includes('turbo')) {
        return {
          style: 'Sub-Millisecond High-Speed Pressure',
          strength: 'Lightning-fast pace, unexpected tempo surges, rapid counter-strikes.',
          bonusLate: 0.95,
          bonusEarly: 1.25,
        };
      }
      return {
        style: 'Heavyweight Trench Warfare',
        strength: 'Unstoppable physical leverage, deep vertical risk-taking, punishing collisions.',
        bonusLate: 1.1,
        bonusEarly: 1.1,
      };
    };

    const arch1 = getArchetype(m1, swe1, elo1);
    const arch2 = getArchetype(m2, swe2, elo2);

    setTimeout(() => {
      let result: MatchSimulationResult;

      if (currentPreset.sport === 'ufc') {
        // 3-Round UFC Mirror Match
        const r1Winner: 1 | 2 = Math.random() * arch1.bonusEarly >= Math.random() * arch2.bonusEarly ? 1 : 2;
        const r2Winner: 1 | 2 = elo1 * Math.random() >= elo2 * Math.random() ? 1 : 2;
        const r3Winner: 1 | 2 = Math.random() * arch1.bonusLate >= Math.random() * arch2.bonusLate ? 1 : 2;

        const roundsWon1 = (r1Winner === 1 ? 1 : 0) + (r2Winner === 1 ? 1 : 0) + (r3Winner === 1 ? 1 : 0);
        const matchWinner: 1 | 2 = roundsWon1 >= 2 ? 1 : 2;
        const score1 = 27 + roundsWon1;
        const score2 = 30 - roundsWon1;

        const isKO = Math.random() < 0.28;
        const mov = isKO
          ? `Round 3 TKO (Spinning Elbow & Ground-and-Pound Stoppage)`
          : `Unanimous Decision (${Math.max(score1, score2)}-${Math.min(score1, score2)})`;

        const clashes: PlaycallResult[] = [
          {
            stepName: 'Round 1: Distance Calibration & Lead Leg Traps',
            clockOrRound: 'ROUND 1 (5:00)',
            team1Tactics: `${m1.name}: Low oblique kick probing with high guard to test range`,
            team2Tactics: `${m2.name}: Lateral circling with switch-stance feints to draw counter-lead`,
            team1Reasoning: `${arch1.style} — Establishing range hierarchy before committing stamina.`,
            team2Reasoning: `${arch2.style} — Baiting overextension to test opponent reaction latency.`,
            outcomeText: r1Winner === 1
              ? `${m1.name} lands 3 flush oblique kicks, buckling the lead leg and dictating octagon center.`
              : `${m2.name} slips the jab, cracks with a clean counter-right hook, and forces a brief clinch.`,
            statImpact: r1Winner === 1 ? 'Significant Strikes: 26 to 19 (+7 Lead)' : 'Significant Strikes: 24 to 18 (+6 Lead)',
            team1ScoreDelta: r1Winner === 1 ? 10 : 9,
            team2ScoreDelta: r1Winner === 2 ? 10 : 9,
            momentum: r1Winner,
          },
          {
            stepName: 'Round 2: The Sambo Takedown & Cage Fence Battle',
            clockOrRound: 'ROUND 2 (2:45)',
            team1Tactics: `${m1.name}: Duck-under double leg drive against the fence`,
            team2Tactics: `${m2.name}: Whizzer hook defense with collar-tie knee counters`,
            team1Reasoning: `Identical frame = whoever initiates the angle first owns the center of gravity.`,
            team2Reasoning: `Using cage elasticity to maintain posture and unload short elbows.`,
            outcomeText: r2Winner === 1
              ? `${m1.name} elevates and executes a textbook high-crotch slam, controlling top half-guard for 1:40.`
              : `${m2.name} sprawls cleanly, lands 4 heavy short knees to the ribs, and turns ${m1.name} into the cage.`,
            statImpact: r2Winner === 1 ? 'Control Time: 2:12 to 0:18' : 'Takedowns Defended: 2/2, Knees Landed: 8',
            team1ScoreDelta: r2Winner === 1 ? 10 : 9,
            team2ScoreDelta: r2Winner === 2 ? 10 : 9,
            momentum: r2Winner,
          },
          {
            stepName: 'Round 3: Championship Championship Minutes & Finish Salvo',
            clockOrRound: 'ROUND 3 (0:45)',
            team1Tactics: `${m1.name}: Emptying the gas tank with spinning back-elbow and step-in knee`,
            team2Tactics: `${m2.name}: Counter-uppercut timing inside the pocket`,
            team1Reasoning: `${arch1.strength}`,
            team2Reasoning: `${arch2.strength}`,
            outcomeText: isKO
              ? `${matchWinner === 1 ? m1.name : m2.name} lands a thunderous spinning back-elbow on the temple! The referee waves it off!`
              : `Both fighters trade devastating combinations in the center until the final horn sounds to a standing ovation!`,
            statImpact: isKO ? 'RESULT: KNOCKOUT AT 4:18' : 'Total Strikes Landed: 84 to 79',
            team1ScoreDelta: matchWinner === 1 ? 10 : 9,
            team2ScoreDelta: matchWinner === 2 ? 10 : 9,
            momentum: matchWinner,
          },
        ];

        result = {
          preset: currentPreset,
          winner: matchWinner,
          score1: matchWinner === 1 ? Math.max(score1, score2) : Math.min(score1, score2),
          score2: matchWinner === 2 ? Math.max(score1, score2) : Math.min(score1, score2),
          methodOfVictory: mov,
          clashes,
          boomerTake: `Down goes Frazier! Down goes Frazier! In an absolute mirror war where both AIs had the exact same reach and chin, ${matchWinner === 1 ? m1.name : m2.name} made the cleaner tactical reads down the stretch to claim the belt!`,
          boxScore: {
            stat1Label: 'Significant Strikes',
            stat1Val1: matchWinner === 1 ? '82 / 124 (66%)' : '71 / 118 (60%)',
            stat1Val2: matchWinner === 2 ? '80 / 122 (65%)' : '69 / 115 (60%)',
            stat2Label: 'Takedowns Landed',
            stat2Val1: matchWinner === 1 ? '3 of 4 (75%)' : '1 of 3 (33%)',
            stat2Val2: matchWinner === 2 ? '2 of 3 (66%)' : '1 of 4 (25%)',
            stat3Label: 'Control Time',
            stat3Val1: matchWinner === 1 ? '4:12' : '1:48',
            stat3Val2: matchWinner === 2 ? '3:55' : '2:05',
          },
        };
      } else if (currentPreset.sport === 'nfl') {
        // NFL 4th Quarter Clutch Drive
        const matchWinner: 1 | 2 = elo1 + swe1 * 0.5 + Math.random() * 20 >= elo2 + swe2 * 0.5 + Math.random() * 20 ? 1 : 2;
        const score1 = matchWinner === 1 ? 31 : 24;
        const score2 = matchWinner === 2 ? 31 : 24;

        const clashes: PlaycallResult[] = [
          {
            stepName: '1st & 10 at OWN 25 — The Opening Salvo',
            clockOrRound: 'Q4 1:45 (0:00 To Play)',
            team1Tactics: `${m1.name}: Gun Bunch Mesh concept with shallow crossers`,
            team2Tactics: `${m2.name}: Cover 3 Match with underneath robber safety`,
            team1Reasoning: `Exploits boundary cushion against match coverage for an immediate high-percentage chunk.`,
            team2Reasoning: `Prevents deep shot over the top while crowding the hashmarks.`,
            outcomeText: `Pass completed over the middle for 18 yards out to the 43-yard line! First down!`,
            statImpact: '+18 Pass Yards • Clock: 1:32',
            team1ScoreDelta: 0,
            team2ScoreDelta: 0,
            momentum: 1,
          },
          {
            stepName: '2nd & 7 at ENEMY 42 — The Middle Field Chess Match',
            clockOrRound: 'Q4 0:58',
            team1Tactics: `${m1.name}: Play-Action Post-Wheel combination`,
            team2Tactics: `${m2.name}: Double A-gap Zero Blitz with peel coverage`,
            team1Reasoning: `Baiting linebackers forward with run action to isolate the single-high safety.`,
            team2Reasoning: `Dialing up maximum heat to force a rushed, off-platform throw before routes develop.`,
            outcomeText: matchWinner === 1
              ? `QB identifies the blitz pre-snap, slides protection left, and throws a laser down the seam for 28 yards to the 14-yard line!`
              : `Edge rusher comes unblocked! QB forced to throw it into the dirt! 3rd & 7 upcoming!`,
            statImpact: matchWinner === 1 ? '+28 Pass Yards • In Red Zone' : 'Incomplete Pass • Stopped Clock 0:48',
            team1ScoreDelta: 0,
            team2ScoreDelta: 0,
            momentum: matchWinner,
          },
          {
            stepName: '4th & Goal at ENEMY 4 — The Championship Playcall',
            clockOrRound: 'Q4 0:08',
            team1Tactics: `${m1.name}: Sprint-out option with shovel-pass release to the tight end`,
            team2Tactics: `${m2.name}: Bracket goal-line coverage with spy on the scramble lane`,
            team1Reasoning: `${arch1.strength}`,
            team2Reasoning: `${arch2.strength}`,
            outcomeText: matchWinner === 1
              ? `TOUCHDOWN! QB feints the pylon run, flips the shovel pass right over the linebacker's helmet! The stadium erupts!`
              : `INTERCEPTED! The defensive spy cuts the passing lane right at the goal line and slides to the turf! Ballgame!`,
            statImpact: matchWinner === 1 ? 'TOUCHDOWN CHIEFS! 31-24' : 'TURNOVER ON DOWNS! 24-24 to 24-31',
            team1ScoreDelta: matchWinner === 1 ? 7 : 0,
            team2ScoreDelta: matchWinner === 2 ? 7 : 0,
            momentum: matchWinner,
          },
        ];

        result = {
          preset: currentPreset,
          winner: matchWinner,
          score1,
          score2,
          methodOfVictory: matchWinner === 1 ? `Game-Winning Touchdown Drive (31-24)` : `Goal-Line Stand & Defensive Victory (31-24)`,
          clashes,
          boomerTake: `He could... go... all... the... way! You give both coaches Patrick Mahomes and Andy Reid's laminated playsheet, and ${matchWinner === 1 ? m1.name : m2.name} drew up the winning play when it mattered most!`,
          boxScore: {
            stat1Label: 'Total Drive Yards',
            stat1Val1: matchWinner === 1 ? '75 Yards (6 Plays)' : '52 Yards (4 Plays)',
            stat1Val2: matchWinner === 2 ? '75 Yards (6 Plays)' : '48 Yards (4 Plays)',
            stat2Label: '3rd/4th Down Conversions',
            stat2Val1: matchWinner === 1 ? '3 of 3 (100%)' : '1 of 3 (33%)',
            stat2Val2: matchWinner === 2 ? '3 of 3 (100%)' : '1 of 3 (33%)',
            stat3Label: 'Passer Rating on Drive',
            stat3Val1: matchWinner === 1 ? '142.5' : '88.3',
            stat3Val2: matchWinner === 2 ? '138.8' : '79.2',
          },
        };
      } else {
        // NBA 2K Clutch Time
        const matchWinner: 1 | 2 = elo1 + Math.random() * 15 >= elo2 + Math.random() * 15 ? 1 : 2;
        const score1 = matchWinner === 1 ? 114 : 111;
        const score2 = matchWinner === 2 ? 114 : 111;

        const clashes: PlaycallResult[] = [
          {
            stepName: 'High Pick-and-Roll Spacing Clashes',
            clockOrRound: 'Q4 1:20 (106-106 Tied)',
            team1Tactics: `${m1.name}: High Horns screen with ghost slip to the perimeter`,
            team2Tactics: `${m2.name}: Blitzing the ball-handler with weakside x-out recovery`,
            team1Reasoning: `Forces the defense into a split-second communication test along the perimeter.`,
            team2Reasoning: `Takes the ball out of the superstar's hands and challenges secondary shooters.`,
            outcomeText: `Pocket pass threaded through traffic for an uncontested corner three! SPLASH!`,
            statImpact: 'Score: 109 - 106 (+3 Lead)',
            team1ScoreDelta: 3,
            team2ScoreDelta: 0,
            momentum: 1,
          },
          {
            stepName: 'The Defensive Adjustment & Fastbreak Transition',
            clockOrRound: 'Q4 0:42 (109-109 Tied)',
            team1Tactics: `${m1.name}: 1-3-1 Zone trap along the sideline`,
            team2Tactics: `${m2.name}: Skip pass over the trap to the weakside slasher`,
            team1Reasoning: `Creating chaotic deflections under clock pressure.`,
            team2Reasoning: `Reading the overplay to exploit backside rim gravity.`,
            outcomeText: matchWinner === 2
              ? `${m2.name} executes the skip pass with pinpoint geometry! Slasher rises up and slams it down with authority!`
              : `${m1.name} tips the pass, recovers, and draws a clear-path foul!`,
            statImpact: matchWinner === 2 ? 'Score: 109 - 111 (+2)' : 'Score: 111 - 109 (+2)',
            team1ScoreDelta: matchWinner === 1 ? 2 : 0,
            team2ScoreDelta: matchWinner === 2 ? 2 : 0,
            momentum: matchWinner,
          },
          {
            stepName: 'Buzzer-Beater Isolation for the Championship',
            clockOrRound: 'Q4 0:03 (Final Possession)',
            team1Tactics: `${m1.name}: Step-back isolation at the top of the key with countdown clearance`,
            team2Tactics: `${m2.name}: Lockdown perimeter denial with contest hand in the shooting pocket`,
            team1Reasoning: `${arch1.strength}`,
            team2Reasoning: `${arch2.strength}`,
            outcomeText: matchWinner === 1
              ? `Crossover... step-back between the legs... fires from 28 feet at the buzzer... BANG! IT'S GOOD! GAME OVER!`
              : `Contest forces the shot off the back iron! Rebound secured as time expires! ${m2.name} survives and wins!`,
            statImpact: matchWinner === 1 ? 'FINAL SCORE: 114 - 111' : 'FINAL SCORE: 111 - 114',
            team1ScoreDelta: matchWinner === 1 ? 3 : 0,
            team2ScoreDelta: matchWinner === 2 ? 3 : 0,
            momentum: matchWinner,
          },
        ];

        result = {
          preset: currentPreset,
          winner: matchWinner,
          score1,
          score2,
          methodOfVictory: matchWinner === 1 ? `Game-Winning Buzzer Beater Three (114-111)` : `Defensive Stop & Clutch Free Throws (114-111)`,
          clashes,
          boomerTake: `Boomshakalaka! He's heating up! He's on fire! With both coaches commanding the exact same five-man roster, ${matchWinner === 1 ? m1.name : m2.name} drew up the cleaner clutch spacing and walks out with the championship!`,
          boxScore: {
            stat1Label: 'Field Goal % in Clutch',
            stat1Val1: matchWinner === 1 ? '4 of 5 (80%)' : '2 of 5 (40%)',
            stat1Val2: matchWinner === 2 ? '4 of 5 (80%)' : '2 of 5 (40%)',
            stat2Label: 'Assists to Turnover Ratio',
            stat2Val1: matchWinner === 1 ? '4 : 0' : '2 : 1',
            stat2Val2: matchWinner === 2 ? '4 : 0' : '2 : 1',
            stat3Label: 'Points in the Paint',
            stat3Val1: matchWinner === 1 ? '54' : '46',
            stat3Val2: matchWinner === 2 ? '52' : '48',
          },
        };
      }

      setSimResult(result);
      setIsSimulating(false);

      confetti({
        particleCount: 110,
        spread: 80,
        origin: { y: 0.6 },
      });
    }, 650);
  };

  const handleSpeak = (text: string) => {
    if (isSpeaking) {
      boomerVoice.stop();
      setIsSpeaking(false);
    } else {
      setIsSpeaking(true);
      boomerVoice.speak(text, {
        speaker: 'Boomer "Overclock" Hayes',
        playJingle: true,
      });
      setTimeout(() => {
        setIsSpeaking(false);
      }, 8000);
    }
  };

  return (
    <div className="space-y-8">
      {/* Masthead Header */}
      <div className="bg-gradient-to-r from-[#171a25] via-[#211a22] to-[#12141c] border-2 border-red-500/50 rounded-2xl p-6 sm:p-8 shadow-2xl relative overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center space-x-2 text-red-400 font-['Oswald'] text-xs font-bold uppercase tracking-wider">
              <Swords className="w-4 h-4" />
              <span>THE EQUALIZER ARENA // REAL-WORLD SPORTS MIRROR MATCHES</span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-extrabold text-white font-['Oswald'] tracking-wide">
              Same Team. Same Fighter. Zero Excuses.
            </h1>
            <p className="text-gray-400 text-xs max-w-2xl leading-relaxed">
              Both AI contenders take the sticks controlling the <strong className="text-amber-400">EXACT SAME</strong> real-world team, fighter, or lineup. No talent disparity, no roster excuses. Pure tactical gameplan, clock management, and in-game adjustments.
            </p>
          </div>

          {/* Sport Selector Pills */}
          <div className="flex items-center gap-2 bg-[#0c0e16] p-1.5 rounded-xl border border-white/10">
            <button
              type="button"
              onClick={() => {
                setActiveSport('ufc');
                setActivePresetId('ufc-jones');
                setSimResult(null);
              }}
              className={`px-3.5 py-2 rounded-lg font-['Oswald'] text-xs uppercase font-bold tracking-wider flex items-center space-x-1.5 transition ${
                activeSport === 'ufc'
                  ? 'bg-[#CC0000] text-white shadow-lg'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <span>🥊 UFC / Boxing</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveSport('nfl');
                setActivePresetId('nfl-chiefs');
                setSimResult(null);
              }}
              className={`px-3.5 py-2 rounded-lg font-['Oswald'] text-xs uppercase font-bold tracking-wider flex items-center space-x-1.5 transition ${
                activeSport === 'nfl'
                  ? 'bg-amber-500 text-black shadow-lg'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <span>🏈 NFL Gridiron</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveSport('nba');
                setActivePresetId('nba-warriors');
                setSimResult(null);
              }}
              className={`px-3.5 py-2 rounded-lg font-['Oswald'] text-xs uppercase font-bold tracking-wider flex items-center space-x-1.5 transition ${
                activeSport === 'nba'
                  ? 'bg-sky-500 text-black shadow-lg'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <span>🏀 NBA 2K</span>
            </button>
          </div>
        </div>
      </div>

      {/* Preset Matchup Selector Bar */}
      <div className="bg-[#11131d] border border-white/10 rounded-2xl p-4 sm:p-5 shadow-lg space-y-3">
        <div className="text-[11px] font-mono text-gray-400 uppercase tracking-wider font-bold flex items-center gap-1.5">
          <Target className="w-3.5 h-3.5 text-amber-400" />
          <span>Select Equalizer Real-World Scenario:</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {filteredPresets.map((preset) => {
            const isSelected = preset.id === activePresetId;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => {
                  setActivePresetId(preset.id);
                  setSimResult(null);
                }}
                className={`text-left p-3.5 rounded-xl border transition-all ${
                  isSelected
                    ? 'bg-gradient-to-r from-red-950/60 to-[#181a26] border-red-500 shadow-md ring-1 ring-red-500/40'
                    : 'bg-[#0c0e16] border-white/10 hover:border-white/25 text-gray-400 hover:text-white'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-base">{preset.sportIcon}</span>
                  <span className="text-[10px] font-mono uppercase bg-black/60 px-2 py-0.5 rounded text-amber-400 font-bold">
                    {preset.sportLabel}
                  </span>
                </div>
                <div className="font-['Oswald'] text-sm font-bold text-white uppercase tracking-wide">
                  {preset.title}
                </div>
                <div className="text-[11px] font-mono text-gray-300 mt-1 line-clamp-1">
                  Identical: <span className="text-amber-300 font-bold">{preset.equalAsset}</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Corner Selectors & Equal Asset Specifications */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Red Corner / Team 1 */}
        <div className="lg:col-span-5 bg-gradient-to-b from-[#181216] to-[#0c0e16] border-2 border-red-500/50 rounded-2xl p-6 shadow-xl flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-red-400 flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse" />
                CORNER 1 COACH // AI CONTENDER
              </span>
              <span className="text-xs font-mono text-gray-400">RANK #{standing1.rank}</span>
            </div>

            {/* Model Dropdown */}
            <select
              value={model1Id}
              onChange={(e) => {
                setModel1Id(e.target.value);
                setSimResult(null);
              }}
              className="w-full bg-[#0a0c14] border border-red-500/40 rounded-xl p-2.5 text-white font-['Oswald'] text-lg font-bold tracking-wide focus:outline-none focus:border-red-400"
            >
              {standings.map((s) => (
                <option key={s.model.id} value={s.model.id} className="bg-[#0e1017] text-white">
                  #{s.rank} {s.model.name} ({s.model.org})
                </option>
              ))}
            </select>

            {/* Trading Card Portrait + Bio */}
            <div className="flex items-center gap-4 bg-black/40 p-3 rounded-xl border border-white/10">
              <div
                onClick={() => onSelectModelCard(m1)}
                className="w-20 aspect-[4/5] rounded-lg overflow-hidden bg-black shrink-0 cursor-pointer relative group border border-white/20 hover:scale-105 transition"
              >
                {portrait1.imageUrl ? (
                  <img
                    src={portrait1.imageUrl}
                    alt={m1.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <img src={logo1} alt="" className="w-full h-full object-contain p-2" />
                )}
                <div className="absolute inset-0 bg-red-500/10 opacity-0 group-hover:opacity-100 transition" />
              </div>

              <div className="space-y-1">
                <h3 className="font-['Oswald'] text-lg font-bold text-white uppercase leading-tight">
                  {m1.name}
                </h3>
                <div className="text-xs font-mono text-red-400 font-bold">{m1.org}</div>
                <div className="text-[11px] text-gray-300 font-mono">
                  SWE-bench: <span className="text-emerald-400 font-bold">{standing1.sweBench}</span> • Elo:{' '}
                  <span className="text-amber-400 font-bold">{standing1.arenaElo}</span>
                </div>
                <div className="text-[10px] text-gray-500 italic line-clamp-1">{portrait1.position}</div>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-white/10 text-xs font-mono text-gray-400">
            Controlling: <strong className="text-white">{currentPreset.equalAsset}</strong>
          </div>
        </div>

        {/* Center VS Swap & Kick-off Button */}
        <div className="lg:col-span-2 flex flex-col items-center justify-center space-y-4 py-4">
          <button
            type="button"
            onClick={handleSwap}
            className="p-3 bg-[#181a24] hover:bg-[#252838] border border-white/15 rounded-full text-gray-300 hover:text-white transition shadow-lg group"
            title="Swap Corners"
          >
            <ArrowRightLeft className="w-5 h-5 group-hover:rotate-180 transition-transform duration-300" />
          </button>

          <div className="font-['Oswald'] text-3xl font-black italic text-gray-600 tracking-widest select-none">
            VS
          </div>

          <button
            type="button"
            disabled={isSimulating}
            onClick={handleRunMatch}
            className="w-full bg-gradient-to-r from-red-600 via-amber-500 to-red-600 hover:from-red-500 hover:to-amber-400 text-black font-['Oswald'] text-base font-black uppercase tracking-wider py-3.5 px-4 rounded-xl shadow-[0_0_30px_rgba(239,68,68,0.4)] transition hover:scale-105 active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {isSimulating ? (
              <>
                <Zap className="w-4 h-4 animate-spin" />
                <span>Simulating...</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4 fill-black" />
                <span>Kick Off Match</span>
              </>
            )}
          </button>
        </div>

        {/* Blue Corner / Team 2 */}
        <div className="lg:col-span-5 bg-gradient-to-b from-[#121622] to-[#0c0e16] border-2 border-blue-500/50 rounded-2xl p-6 shadow-xl flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-blue-400 flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-blue-500 animate-pulse" />
                CORNER 2 COACH // AI CONTENDER
              </span>
              <span className="text-xs font-mono text-gray-400">RANK #{standing2.rank}</span>
            </div>

            {/* Model Dropdown */}
            <select
              value={model2Id}
              onChange={(e) => {
                setModel2Id(e.target.value);
                setSimResult(null);
              }}
              className="w-full bg-[#0a0c14] border border-blue-500/40 rounded-xl p-2.5 text-white font-['Oswald'] text-lg font-bold tracking-wide focus:outline-none focus:border-blue-400"
            >
              {standings.map((s) => (
                <option key={s.model.id} value={s.model.id} className="bg-[#0e1017] text-white">
                  #{s.rank} {s.model.name} ({s.model.org})
                </option>
              ))}
            </select>

            {/* Trading Card Portrait + Bio */}
            <div className="flex items-center gap-4 bg-black/40 p-3 rounded-xl border border-white/10">
              <div
                onClick={() => onSelectModelCard(m2)}
                className="w-20 aspect-[4/5] rounded-lg overflow-hidden bg-black shrink-0 cursor-pointer relative group border border-white/20 hover:scale-105 transition"
              >
                {portrait2.imageUrl ? (
                  <img
                    src={portrait2.imageUrl}
                    alt={m2.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <img src={logo2} alt="" className="w-full h-full object-contain p-2" />
                )}
                <div className="absolute inset-0 bg-blue-500/10 opacity-0 group-hover:opacity-100 transition" />
              </div>

              <div className="space-y-1">
                <h3 className="font-['Oswald'] text-lg font-bold text-white uppercase leading-tight">
                  {m2.name}
                </h3>
                <div className="text-xs font-mono text-blue-400 font-bold">{m2.org}</div>
                <div className="text-[11px] text-gray-300 font-mono">
                  SWE-bench: <span className="text-emerald-400 font-bold">{standing2.sweBench}</span> • Elo:{' '}
                  <span className="text-amber-400 font-bold">{standing2.arenaElo}</span>
                </div>
                <div className="text-[10px] text-gray-500 italic line-clamp-1">{portrait2.position}</div>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-white/10 text-xs font-mono text-gray-400">
            Controlling: <strong className="text-white">{currentPreset.equalAsset}</strong>
          </div>
        </div>
      </div>

      {/* The Equalizer Guarantee Banner */}
      <div className="bg-[#0b0e17] border border-amber-500/30 rounded-xl p-4 flex items-center gap-3 text-xs font-mono text-gray-300">
        <Shield className="w-5 h-5 text-amber-400 shrink-0" />
        <div>
          <span className="text-amber-400 font-bold uppercase tracking-wider block">
            EQUALIZER PARITY LOCK: {currentPreset.equalAsset.toUpperCase()}
          </span>
          <span className="text-gray-400 text-[11px]">{currentPreset.equalAttributes}</span>
        </div>
      </div>

      {/* ================================================================== */}
      {/* SIMULATED OUTCOME ARENA                                            */}
      {/* ================================================================== */}
      {simResult && (
        <div className="space-y-6 animate-fadeIn">
          {/* Winner Headline Banner */}
          <div className="bg-gradient-to-r from-[#171a24] via-[#241a20] to-[#12141c] border-2 border-amber-400 rounded-2xl p-6 shadow-2xl relative overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="text-xs font-mono uppercase tracking-widest text-amber-400 font-bold mb-1 flex items-center gap-1.5">
                  <Trophy className="w-4 h-4" />
                  <span>OFFICIAL DECISION // {simResult.preset.sportLabel.toUpperCase()}</span>
                </div>
                <h2 className="text-2xl sm:text-4xl font-extrabold text-white font-['Oswald'] uppercase tracking-wide">
                  {simResult.winner === 1 ? m1.name : m2.name} Takes the Mirror Match!
                </h2>
                <div className="text-sm font-mono text-emerald-400 font-bold mt-1">
                  ★ Method of Victory: {simResult.methodOfVictory}
                </div>
              </div>

              {/* Final Scoreboard Digit */}
              <div className="bg-black/80 px-6 py-3 rounded-2xl border border-white/20 flex items-center gap-6">
                <div className="text-center">
                  <div className="text-[10px] font-mono text-gray-400 uppercase">{m1.name}</div>
                  <div className="text-3xl font-['Oswald'] font-black text-red-400">
                    {simResult.score1}
                  </div>
                </div>
                <div className="text-gray-600 font-mono font-bold text-lg">-</div>
                <div className="text-center">
                  <div className="text-[10px] font-mono text-gray-400 uppercase">{m2.name}</div>
                  <div className="text-3xl font-['Oswald'] font-black text-blue-400">
                    {simResult.score2}
                  </div>
                </div>
              </div>
            </div>

            {/* Boomer Hayes Signature Reaction */}
            <div className="mt-4 pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3 bg-white/[0.02] p-3 rounded-xl">
              <div className="text-xs font-mono text-gray-300 max-w-3xl italic">
                "{simResult.boomerTake}"
              </div>
              <button
                type="button"
                onClick={() => handleSpeak(simResult.boomerTake)}
                className="bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 text-xs font-mono font-bold px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition"
              >
                {isSpeaking ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                <span>{isSpeaking ? 'Stop Audio' : 'Hear Boomer'}</span>
              </button>
            </div>
          </div>

          {/* Side-by-Side In-Game Telemetry Box Score */}
          <div className="bg-[#0f121d] border border-white/10 rounded-2xl p-5 shadow-lg">
            <h3 className="font-['Oswald'] text-base font-bold text-white uppercase tracking-wider mb-4 flex items-center gap-2">
              <Activity className="w-4 h-4 text-emerald-400" />
              <span>Equalizer Tactical Box Score</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-[#090b12] p-3 rounded-xl border border-white/5">
                <div className="text-[11px] font-mono text-gray-400 uppercase">
                  {simResult.boxScore.stat1Label}
                </div>
                <div className="flex justify-between items-baseline mt-2">
                  <span className="font-mono text-sm font-bold text-red-400">
                    {simResult.boxScore.stat1Val1}
                  </span>
                  <span className="font-mono text-sm font-bold text-blue-400">
                    {simResult.boxScore.stat1Val2}
                  </span>
                </div>
              </div>

              <div className="bg-[#090b12] p-3 rounded-xl border border-white/5">
                <div className="text-[11px] font-mono text-gray-400 uppercase">
                  {simResult.boxScore.stat2Label}
                </div>
                <div className="flex justify-between items-baseline mt-2">
                  <span className="font-mono text-sm font-bold text-red-400">
                    {simResult.boxScore.stat2Val1}
                  </span>
                  <span className="font-mono text-sm font-bold text-blue-400">
                    {simResult.boxScore.stat2Val2}
                  </span>
                </div>
              </div>

              <div className="bg-[#090b12] p-3 rounded-xl border border-white/5">
                <div className="text-[11px] font-mono text-gray-400 uppercase">
                  {simResult.boxScore.stat3Label}
                </div>
                <div className="flex justify-between items-baseline mt-2">
                  <span className="font-mono text-sm font-bold text-red-400">
                    {simResult.boxScore.stat3Val1}
                  </span>
                  <span className="font-mono text-sm font-bold text-blue-400">
                    {simResult.boxScore.stat3Val2}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Step-by-Step Playcall Clashes */}
          <div className="space-y-4">
            <h3 className="font-['Oswald'] text-lg font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Flame className="w-5 h-5 text-red-400" />
              <span>Step-by-Step Playcall Clashes</span>
            </h3>

            <div className="space-y-3">
              {simResult.clashes.map((clash, idx) => (
                <div
                  key={idx}
                  className="bg-[#0e111a] border border-white/10 rounded-2xl p-5 shadow-lg space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2">
                    <span className="font-['Oswald'] text-base font-bold text-white uppercase tracking-wide">
                      {clash.stepName}
                    </span>
                    <span className="text-xs font-mono bg-white/10 text-amber-300 px-2.5 py-0.5 rounded font-bold">
                      {clash.clockOrRound}
                    </span>
                  </div>

                  {/* Side-by-Side Decisions */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-red-950/30 border border-red-500/30 rounded-xl p-3 space-y-1">
                      <div className="text-[10px] font-mono uppercase text-red-400 font-bold">
                        {m1.name} Playcall:
                      </div>
                      <div className="text-xs text-white font-medium">{clash.team1Tactics}</div>
                      <div className="text-[11px] text-gray-400 italic mt-1">
                        Reasoning: {clash.team1Reasoning}
                      </div>
                    </div>

                    <div className="bg-blue-950/30 border border-blue-500/30 rounded-xl p-3 space-y-1">
                      <div className="text-[10px] font-mono uppercase text-blue-400 font-bold">
                        {m2.name} Playcall:
                      </div>
                      <div className="text-xs text-white font-medium">{clash.team2Tactics}</div>
                      <div className="text-[11px] text-gray-400 italic mt-1">
                        Reasoning: {clash.team2Reasoning}
                      </div>
                    </div>
                  </div>

                  {/* Clash Outcome */}
                  <div className="bg-black/50 p-3 rounded-xl border border-white/5 flex flex-wrap items-center justify-between gap-2">
                    <div className="text-xs text-emerald-300 font-mono">
                      ⚡ <strong>Clash Outcome:</strong> {clash.outcomeText}
                    </div>
                    <div className="text-xs font-mono font-bold text-amber-400">
                      {clash.statImpact}
                    </div>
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
