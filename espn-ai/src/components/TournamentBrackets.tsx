import { useState, useMemo } from 'react';
import type { TournamentBracket, ModelPlayer, BracketMatch } from '../types';
import {
  INITIAL_TOURNAMENT_BRACKET,
  INITIAL_LEAGUE_STANDINGS,
  LEAGUE_DIVISIONS,
  TOURNAMENT_REGIONS,
} from '../data/tournamentData';
import {
  Trophy,
  Swords,
  Sparkles,
  ChevronRight,
  ShieldCheck,
  RotateCcw,
  Search,
  Zap,
  Dice5,
  Flame,
  ArrowUpDown,
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface TournamentBracketsProps {
  onSelectModelCard: (model: ModelPlayer) => void;
  onSelectGame?: (gameId: string) => void;
}

type SortField = 'rank' | 'elo' | 'swe' | 'rating' | 'cinderella' | 'winPct' | 'price';

export const TournamentBrackets = ({
  onSelectModelCard,
}: TournamentBracketsProps) => {
  const [activeTab, setActiveTab] = useState<'bracket' | 'standings'>('bracket');
  const [selectedRegion, setSelectedRegion] = useState<string>('National Championship');
  const [selectedDivision, setSelectedDivision] = useState<string>('All Divisions');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortField, setSortField] = useState<SortField>('rank');
  const [sortAsc, setSortAsc] = useState<boolean>(true);

  // Tournament state (allows live simulations)
  const [bracket, setBracket] = useState<TournamentBracket>(INITIAL_TOURNAMENT_BRACKET);
  const [simulating, setSimulating] = useState<boolean>(false);
  const [simulationLog, setSimulationLog] = useState<string>('');

  const triggerChampionConfetti = () => {
    confetti({
      particleCount: 120,
      spread: 100,
      origin: { y: 0.5 },
      colors: ['#F59E0B', '#EF4444', '#10B981', '#3B82F6', '#8B5CF6'],
    });
  };

  // Filter standings based on division and search query
  const filteredStandings = useMemo(() => {
    let result = INITIAL_LEAGUE_STANDINGS;

    if (selectedDivision !== 'All Divisions') {
      result = result.filter((s) => s.division === selectedDivision);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter(
        (s) =>
          s.model.name.toLowerCase().includes(q) ||
          s.model.org.toLowerCase().includes(q) ||
          s.model.version.toLowerCase().includes(q) ||
          (s.model.parameters && s.model.parameters.toLowerCase().includes(q)) ||
          s.division.toLowerCase().includes(q)
      );
    }

    // Sort
    return [...result].sort((a, b) => {
      let valA: number = 0;
      let valB: number = 0;

      if (sortField === 'rank') {
        valA = a.rank;
        valB = b.rank;
      } else if (sortField === 'elo') {
        valA = a.arenaElo;
        valB = b.arenaElo;
      } else if (sortField === 'swe') {
        valA = parseFloat(a.sweBench) || 0;
        valB = parseFloat(b.sweBench) || 0;
      } else if (sortField === 'rating') {
        valA = a.model.overallRating || 0;
        valB = b.model.overallRating || 0;
      } else if (sortField === 'cinderella') {
        valA = a.model.cinderellaFactor || 0;
        valB = b.model.cinderellaFactor || 0;
      } else if (sortField === 'winPct') {
        valA = parseFloat(a.winPct) || 0;
        valB = parseFloat(b.winPct) || 0;
      } else if (sortField === 'price') {
        valA = a.model.pricePerMIn || 0;
        valB = b.model.pricePerMIn || 0;
      }

      return sortAsc ? valA - valB : valB - valA;
    });
  }, [selectedDivision, searchQuery, sortField, sortAsc]);

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortAsc(!sortAsc);
    } else {
      setSortField(field);
      setSortAsc(field === 'rank' ? true : false); // Rank ascending by default, stats descending
    }
  };

  // Reset tournament to initial state
  const resetBracket = () => {
    setBracket(INITIAL_TOURNAMENT_BRACKET);
    setSimulationLog('Tournament bracket reset to initial seeds and outcomes.');
  };

  // Run automated dice-roll simulation for the tournament
  const simulateTournament = () => {
    setSimulating(true);
    setSimulationLog('Running AI SOTA March Madness simulation across 64 models...');

    setTimeout(() => {
      // Create a fresh clone of matches
      const updatedMatches: BracketMatch[] = JSON.parse(JSON.stringify(bracket.matches));

      // Simulate outcomes with Elo & Cinderella weights
      let upsetCount = 0;
      updatedMatches.forEach((m) => {
        const eloDiff = (m.team1.overallRating || 90) - (m.team2.overallRating || 88);
        const cinderella = m.cinderellaChance || 30;

        // Random roll weighted by elo and cinderella factor
        const roll = Math.random() * 100;
        const upsetThreshold = cinderella * 0.45;
        const isUpset = roll < upsetThreshold;

        let winner: 1 | 2;
        let score1: number;
        let score2: number;

        if (isUpset) {
          winner = 2;
          score2 = 92 + Math.floor(Math.random() * 7);
          score1 = score2 - (1 + Math.floor(Math.random() * 5));
          upsetCount++;
        } else {
          winner = eloDiff >= 0 ? 1 : 2;
          const winningScore = 93 + Math.floor(Math.random() * 6);
          const losingScore = winningScore - (2 + Math.floor(Math.random() * 6));
          score1 = winner === 1 ? winningScore : losingScore;
          score2 = winner === 2 ? winningScore : losingScore;
        }

        m.winner = winner;
        m.score1 = score1;
        m.score2 = score2;
        m.status = 'FINAL';
        m.upsetAlert = isUpset;
      });

      // Find national final winner
      const finalMatch = updatedMatches.find((m) => m.round === 'Championship Final');
      const newChamp = finalMatch
        ? finalMatch.winner === 1
          ? finalMatch.team1
          : finalMatch.team2
        : bracket.champion;

      setBracket({
        ...bracket,
        matches: updatedMatches,
        champion: newChamp,
      });

      setSimulating(false);
      setSimulationLog(
        `Simulation Complete! ${upsetCount} Cinderella upsets occurred. ${newChamp?.name} crowned AISPN National Champion!`
      );
      triggerChampionConfetti();
    }, 450);
  };

  // Match Renderer
  const renderMatchCard = (match: BracketMatch) => {
    const team1Won = match.winner === 1;
    const team2Won = match.winner === 2;

    return (
      <div
        key={match.id}
        className={`bg-[#141620] hover:bg-[#181b28] border rounded-xl p-3 shadow-lg transition-all text-xs relative ${
          match.upsetAlert
            ? 'border-amber-500/80 shadow-[0_0_15px_rgba(245,158,11,0.25)]'
            : 'border-[#262838] hover:border-amber-500/60'
        }`}
      >
        <div className="flex items-center justify-between text-[10px] font-mono text-gray-400 pb-1.5 border-b border-[#212332] mb-2">
          <span className="truncate max-w-[170px] uppercase font-bold text-gray-500">
            {match.keyDrill}
          </span>
          <div className="flex items-center space-x-1.5">
            {match.cinderellaChance && match.cinderellaChance >= 45 && (
              <span className="px-1.5 py-0.2 rounded bg-amber-950/80 border border-amber-600/50 text-amber-300 font-bold text-[9px] flex items-center space-x-0.5">
                <Zap className="w-2.5 h-2.5 text-amber-400 shrink-0" />
                <span>{match.cinderellaChance}% UPSET RISK</span>
              </span>
            )}
            <span className="font-['Oswald'] font-bold text-amber-400">
              {match.status}
            </span>
          </div>
        </div>

        {/* Team 1 */}
        <div
          onClick={() => onSelectModelCard(match.team1)}
          className={`flex items-center justify-between py-1.5 px-2 rounded-lg cursor-pointer transition ${
            team1Won
              ? 'bg-[#1e1b2b] text-white font-bold border border-amber-500/30'
              : 'hover:bg-[#1c1e2b] text-gray-300'
          }`}
        >
          <div className="flex items-center space-x-2 truncate">
            {match.team1.avatarUrl && (
              <img
                src={match.team1.avatarUrl}
                alt={match.team1.name}
                className="w-4 h-4 rounded shrink-0 object-contain"
              />
            )}
            <span className="font-mono text-[10px] text-gray-500">#{match.team1.seed || 1}</span>
            <span className="truncate font-['Oswald'] text-sm">{match.team1.name}</span>
          </div>
          <div className="flex items-center space-x-2 shrink-0 ml-2">
            <span className="font-mono text-[10px] text-gray-400">{match.team1.record}</span>
            <span
              className={`font-['Oswald'] text-base ${
                team1Won ? 'text-amber-400 font-bold' : 'text-gray-500'
              }`}
            >
              {match.score1 ?? '-'}
            </span>
          </div>
        </div>

        {/* Team 2 */}
        <div
          onClick={() => onSelectModelCard(match.team2)}
          className={`flex items-center justify-between py-1.5 px-2 rounded-lg cursor-pointer transition mt-0.5 ${
            team2Won
              ? 'bg-[#1e1b2b] text-white font-bold border border-amber-500/30'
              : 'hover:bg-[#1c1e2b] text-gray-300'
          }`}
        >
          <div className="flex items-center space-x-2 truncate">
            {match.team2.avatarUrl && (
              <img
                src={match.team2.avatarUrl}
                alt={match.team2.name}
                className="w-4 h-4 rounded shrink-0 object-contain"
              />
            )}
            <span className="font-mono text-[10px] text-gray-500">#{match.team2.seed || 2}</span>
            <span className="truncate font-['Oswald'] text-sm">{match.team2.name}</span>
          </div>
          <div className="flex items-center space-x-2 shrink-0 ml-2">
            <span className="font-mono text-[10px] text-gray-400">{match.team2.record}</span>
            <span
              className={`font-['Oswald'] text-base ${
                team2Won ? 'text-amber-400 font-bold' : 'text-gray-500'
              }`}
            >
              {match.score2 ?? '-'}
            </span>
          </div>
        </div>

        {match.upsetAlert && (
          <div className="mt-1.5 pt-1 border-t border-amber-950 flex items-center justify-between text-[10px] font-mono text-amber-400">
            <span className="flex items-center space-x-1 font-bold">
              <Flame className="w-3 h-3 text-amber-400" />
              <span>CINDERELLA UPSET RECORDED</span>
            </span>
            <span className="text-gray-400">Token Efficiency Win</span>
          </div>
        )}
      </div>
    );
  };

  // Bracket views
  const isNationalView = selectedRegion === 'National Championship';
  const currentRegionName = selectedRegion.split(' ')[0]; // 'East', 'West', 'Midwest', 'South'

  // Region specific matches
  const regionR64 = bracket.matches.filter(
    (m) => m.region === currentRegionName && m.round === 'Round of 64'
  );
  const regionR32 = bracket.matches.filter(
    (m) => m.region === currentRegionName && m.round === 'Round of 32'
  );
  const regionS16 = bracket.matches.filter(
    (m) => m.region === currentRegionName && m.round === 'Sweet 16'
  );
  const regionE8 = bracket.matches.find(
    (m) => m.region === currentRegionName && m.round === 'Elite 8'
  );

  // National Championship matches
  const finalFourMatches = bracket.matches.filter((m) => m.round === 'Final Four');
  const nationalFinalMatch = bracket.matches.find((m) => m.round === 'Championship Final');

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-[#171924] via-[#1b1c2b] to-[#12131c] border border-[#27293b] rounded-2xl p-6 shadow-2xl relative overflow-hidden">
        <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-[radial-gradient(circle_at_right,rgba(245,158,11,0.12),transparent_70%)] pointer-events-none" />

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="flex items-center space-x-2 text-xs font-mono uppercase text-amber-400 font-bold tracking-wider">
              <Trophy className="w-4 h-4 text-amber-400" />
              <span>AISPN Tournament Headquarters — 100+ Model March Madness Field</span>
            </div>
            <h1 className="font-['Oswald'] text-2xl md:text-3xl font-black text-white mt-1 uppercase tracking-tight">
              {bracket.name}
            </h1>
            <p className="text-xs md:text-sm text-gray-400 font-sans max-w-3xl mt-1">
              {bracket.description}
            </p>
          </div>

          {/* Primary View Toggle */}
          <div className="flex items-center space-x-2 bg-[#0e1017] p-1.5 rounded-xl border border-[#262838] shrink-0">
            <button
              onClick={() => setActiveTab('bracket')}
              className={`flex items-center space-x-1.5 px-4 py-2 rounded-lg font-['Oswald'] text-xs uppercase font-bold tracking-wider transition ${
                activeTab === 'bracket'
                  ? 'bg-amber-500 text-black shadow-lg shadow-amber-500/20'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <Swords className="w-3.5 h-3.5" />
              <span>Championship Brackets</span>
            </button>
            <button
              onClick={() => setActiveTab('standings')}
              className={`flex items-center space-x-1.5 px-4 py-2 rounded-lg font-['Oswald'] text-xs uppercase font-bold tracking-wider transition ${
                activeTab === 'standings'
                  ? 'bg-[#CC0000] text-white shadow-lg shadow-red-900/30'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>All 100+ Standings</span>
            </button>
          </div>
        </div>

        {/* Simulation Bar */}
        <div className="mt-4 pt-3 border-t border-[#262838] flex flex-wrap items-center justify-between gap-3 text-xs font-mono">
          <div className="flex items-center space-x-2">
            <span className="text-gray-400 uppercase text-[11px] font-bold">Simulator Controls:</span>
            <button
              disabled={simulating}
              onClick={simulateTournament}
              className="flex items-center space-x-1 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold transition shadow"
            >
              <Dice5 className="w-3.5 h-3.5" />
              <span>{simulating ? 'Simulating...' : 'Simulate Tournament Rolls'}</span>
            </button>
            <button
              onClick={resetBracket}
              className="flex items-center space-x-1 px-2.5 py-1.5 rounded-lg bg-[#202230] hover:bg-[#282b3d] text-gray-300 font-bold transition"
            >
              <RotateCcw className="w-3 h-3 text-gray-400" />
              <span>Reset Bracket</span>
            </button>
          </div>

          {simulationLog && (
            <div className="text-[11px] text-amber-300 font-mono italic">
              {simulationLog}
            </div>
          )}
        </div>
      </div>

      {/* ============================================================== */}
      {/* 1. BRACKET VIEW WITH REGION TABS */}
      {/* ============================================================== */}
      {activeTab === 'bracket' && (
        <div className="space-y-6">
          {/* Region Tabs */}
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#232536]">
            <div className="flex flex-wrap items-center gap-1.5 text-xs font-mono">
              <span className="text-gray-500 mr-1 uppercase text-[11px]">Conference Bracket:</span>
              {TOURNAMENT_REGIONS.map((reg) => (
                <button
                  key={reg}
                  onClick={() => setSelectedRegion(reg)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-['Oswald'] uppercase font-bold tracking-wider transition ${
                    selectedRegion === reg
                      ? 'bg-amber-500 text-black shadow-md'
                      : 'bg-[#181a25] text-gray-400 hover:text-white border border-[#262838]'
                  }`}
                >
                  {reg}
                </button>
              ))}
            </div>

            <div className="text-[11px] font-mono text-gray-400">
              64-TEAM NCAA SINGLE-ELIMINATION TOURNAMENT
            </div>
          </div>

          {/* NATIONAL CHAMPIONSHIP & FINAL FOUR VIEW */}
          {isNationalView ? (
            <div className="space-y-8">
              {/* Grand Champion Hero Card */}
              {bracket.champion && (
                <div
                  onClick={() => {
                    triggerChampionConfetti();
                    onSelectModelCard(bracket.champion!);
                  }}
                  className="bg-gradient-to-b from-amber-950/60 via-[#1c1928] to-[#12131d] border-2 border-amber-500 rounded-3xl p-8 text-center shadow-[0_0_30px_rgba(245,158,11,0.25)] cursor-pointer hover:scale-[1.02] transition-all group max-w-2xl mx-auto"
                >
                  <div className="w-20 h-20 mx-auto rounded-full bg-amber-500/20 border-2 border-amber-400 flex items-center justify-center text-amber-400 mb-4 shadow-xl group-hover:rotate-12 transition-transform">
                    <Trophy className="w-10 h-10" />
                  </div>

                  <div className="text-xs font-mono uppercase font-black text-amber-400 tracking-widest">
                    REIGNING AISPN NATIONAL CHAMPION
                  </div>
                  <h2 className="font-['Oswald'] text-3xl md:text-4xl font-black text-white mt-1 group-hover:text-amber-400 transition">
                    {bracket.champion.name}
                  </h2>
                  <div className="text-sm font-mono text-gray-300 mt-1">
                    {bracket.champion.org} • {bracket.champion.version}
                  </div>
                  <div className="inline-block mt-3 px-4 py-1 rounded-full bg-amber-500/10 border border-amber-500/40 text-amber-300 font-mono text-xs font-bold">
                    Tournament Record: {bracket.champion.record} • OVR: {bracket.champion.overallRating}
                  </div>

                  <div className="mt-5 pt-4 border-t border-[#3b3447] flex items-center justify-center space-x-1.5 text-xs font-mono text-amber-400">
                    <Sparkles className="w-4 h-4" />
                    <span>Click to Inspect Official Painted Trading Card</span>
                  </div>
                </div>
              )}

              {/* Final Four & National Championship Matchups */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
                {/* Semifinal 1 */}
                <div className="space-y-3">
                  <div className="text-center font-['Oswald'] text-sm font-bold uppercase text-amber-400 pb-2 border-b border-[#242738]">
                    National Semifinal 1 (East vs. West)
                  </div>
                  {finalFourMatches[0] && renderMatchCard(finalFourMatches[0])}
                </div>

                {/* National Championship */}
                <div className="space-y-3 md:scale-105">
                  <div className="text-center font-['Oswald'] text-base font-black uppercase text-amber-400 pb-2 border-b-2 border-amber-500">
                    🏆 AISPN National Grand Final
                  </div>
                  {nationalFinalMatch && renderMatchCard(nationalFinalMatch)}
                </div>

                {/* Semifinal 2 */}
                <div className="space-y-3">
                  <div className="text-center font-['Oswald'] text-sm font-bold uppercase text-amber-400 pb-2 border-b border-[#242738]">
                    National Semifinal 2 (Midwest vs. South)
                  </div>
                  {finalFourMatches[1] && renderMatchCard(finalFourMatches[1])}
                </div>
              </div>

              {/* Regional Champions Summary Grid */}
              <div className="pt-6 border-t border-[#232536]">
                <div className="text-xs font-mono uppercase text-gray-400 font-bold mb-3">
                  Regional Conference Champions
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {[
                    { reg: 'East (Frontier)', name: 'Claude 3.5 Sonnet', seed: '#1' },
                    { reg: 'West (Reasoning)', name: 'DeepSeek R1', seed: '#1' },
                    { reg: 'Midwest (Open Weights)', name: 'DeepSeek V3', seed: '#2' },
                    { reg: 'South (Coding & Agents)', name: 'Devin', seed: '#1' },
                  ].map((rc) => (
                    <div
                      key={rc.reg}
                      onClick={() => setSelectedRegion(rc.reg)}
                      className="bg-[#141620] hover:bg-[#1a1d29] border border-[#252837] rounded-xl p-3 cursor-pointer transition text-left group"
                    >
                      <div className="text-[10px] font-mono text-gray-400 uppercase truncate">
                        {rc.reg}
                      </div>
                      <div className="font-['Oswald'] text-sm font-bold text-white group-hover:text-amber-400 truncate mt-0.5">
                        {rc.name}
                      </div>
                      <div className="text-[10px] font-mono text-amber-400 mt-1">
                        Regional Winner {rc.seed}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            /* REGIONAL 16-TEAM BRACKET VIEW (Round of 64 -> Round of 32 -> Sweet 16 -> Elite 8) */
            <div className="overflow-x-auto pb-4">
              <div className="min-w-[1000px] grid grid-cols-4 gap-6">
                {/* Round 1: Round of 64 (8 Regional Games) */}
                <div className="space-y-4">
                  <div className="text-center pb-2 border-b border-[#222434] font-['Oswald'] text-xs font-bold uppercase tracking-wider text-gray-400">
                    Round of 64 (8 Matches)
                  </div>
                  <div className="space-y-3">
                    {regionR64.map((m) => renderMatchCard(m))}
                  </div>
                </div>

                {/* Round 2: Round of 32 (4 Regional Games) */}
                <div className="space-y-4">
                  <div className="text-center pb-2 border-b border-[#222434] font-['Oswald'] text-xs font-bold uppercase tracking-wider text-gray-400">
                    Round of 32 (4 Matches)
                  </div>
                  <div className="space-y-6 pt-6">
                    {regionR32.map((m) => renderMatchCard(m))}
                  </div>
                </div>

                {/* Round 3: Sweet 16 (2 Regional Semifinals) */}
                <div className="space-y-4">
                  <div className="text-center pb-2 border-b border-[#222434] font-['Oswald'] text-xs font-bold uppercase tracking-wider text-amber-400">
                    Sweet 16 (Regional Semis)
                  </div>
                  <div className="space-y-16 pt-16">
                    {regionS16.map((m) => renderMatchCard(m))}
                  </div>
                </div>

                {/* Round 4: Elite 8 (1 Regional Championship Game) */}
                <div className="space-y-4">
                  <div className="text-center pb-2 border-b-2 border-amber-500 font-['Oswald'] text-xs font-black uppercase tracking-wider text-amber-400">
                    Elite 8: {currentRegionName} Regional Final
                  </div>
                  <div className="pt-28">
                    {regionE8 && renderMatchCard(regionE8)}
                    {regionE8 && (
                      <div className="mt-4 p-3 bg-amber-950/40 border border-amber-500/40 rounded-xl text-center text-xs font-mono text-amber-300">
                        Winner advances to the AISPN Final Four!
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ============================================================== */}
      {/* 2. LEAGUE STANDINGS VIEW ACROSS ALL 100+ MODELS */}
      {/* ============================================================== */}
      {activeTab === 'standings' && (
        <div className="space-y-6">
          {/* Division Filter Pills */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#222432]">
            <div className="flex flex-wrap items-center gap-1.5 text-xs font-mono">
              <span className="text-gray-500 mr-1 uppercase text-[11px]">Division:</span>
              {LEAGUE_DIVISIONS.map((div) => (
                <button
                  key={div}
                  onClick={() => setSelectedDivision(div)}
                  className={`px-3 py-1 rounded text-xs font-semibold transition ${
                    selectedDivision === div
                      ? 'bg-[#CC0000] text-white font-bold'
                      : 'bg-[#181a24] text-gray-400 hover:text-white border border-[#252837]'
                  }`}
                >
                  {div}
                </button>
              ))}
            </div>

            {/* Live Search Input */}
            <div className="relative w-full sm:w-72">
              <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by model, creator, or params..."
                className="w-full bg-[#12141c] border border-[#262838] focus:border-amber-400 rounded-lg pl-8 pr-3 py-1.5 text-xs text-white placeholder-gray-500 outline-none transition font-mono"
              />
            </div>
          </div>

          <div className="flex items-center justify-between text-xs font-mono text-gray-400">
            <div>
              Showing <span className="text-white font-bold">{filteredStandings.length}</span> of {INITIAL_LEAGUE_STANDINGS.length} models
            </div>
            <div className="text-[11px] text-gray-500">
              CLICK ANY ROW TO POP OPEN HIGH-RES 3D TRADING CARD
            </div>
          </div>

          {/* Standings Table */}
          <div className="bg-[#141620] border border-[#252837] rounded-xl overflow-hidden shadow-xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-[#11131a] text-[11px] font-mono text-gray-400 uppercase border-b border-[#242738] select-none">
                    <th
                      className="py-3 px-4 cursor-pointer hover:text-white"
                      onClick={() => toggleSort('rank')}
                    >
                      <div className="flex items-center space-x-1">
                        <span>Rank & Model</span>
                        <ArrowUpDown className="w-3 h-3 text-gray-500" />
                      </div>
                    </th>
                    <th className="py-3 px-3 text-center">Division</th>
                    <th
                      className="py-3 px-3 text-center cursor-pointer hover:text-white"
                      onClick={() => toggleSort('winPct')}
                    >
                      <div className="flex items-center justify-center space-x-1">
                        <span>Record (W-L)</span>
                        <ArrowUpDown className="w-3 h-3 text-gray-500" />
                      </div>
                    </th>
                    <th
                      className="py-3 px-3 text-center cursor-pointer hover:text-white"
                      onClick={() => toggleSort('winPct')}
                    >
                      <span>Win %</span>
                    </th>
                    <th className="py-3 px-3 text-center">Diff</th>
                    <th className="py-3 px-3 text-center">Streak</th>
                    <th
                      className="py-3 px-3 text-center cursor-pointer hover:text-white"
                      onClick={() => toggleSort('swe')}
                    >
                      <div className="flex items-center justify-center space-x-1">
                        <span>SWE-bench</span>
                        <ArrowUpDown className="w-3 h-3 text-gray-500" />
                      </div>
                    </th>
                    <th
                      className="py-3 px-3 text-center cursor-pointer hover:text-white"
                      onClick={() => toggleSort('elo')}
                    >
                      <div className="flex items-center justify-center space-x-1">
                        <span>Arena Elo</span>
                        <ArrowUpDown className="w-3 h-3 text-gray-500" />
                      </div>
                    </th>
                    <th
                      className="py-3 px-3 text-center cursor-pointer hover:text-white"
                      onClick={() => toggleSort('cinderella')}
                    >
                      <div className="flex items-center justify-center space-x-1">
                        <span>Upset Factor</span>
                        <ArrowUpDown className="w-3 h-3 text-gray-500" />
                      </div>
                    </th>
                    <th
                      className="py-3 px-3 text-center cursor-pointer hover:text-white"
                      onClick={() => toggleSort('price')}
                    >
                      <span>$/MTok</span>
                    </th>
                    <th className="py-3 px-4 text-right">Card</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#202230]">
                  {filteredStandings.map((s) => (
                    <tr
                      key={s.model.id}
                      onClick={() => onSelectModelCard(s.model)}
                      className="hover:bg-[#1a1d29] transition cursor-pointer group"
                    >
                      <td className="py-2.5 px-4">
                        <div className="flex items-center space-x-3">
                          <span className="font-['Oswald'] text-base font-bold text-gray-400 w-6">
                            #{s.rank}
                          </span>
                          {s.model.avatarUrl && (
                            <img
                              src={s.model.avatarUrl}
                              alt={s.model.name}
                              className="w-6 h-6 rounded object-contain shrink-0"
                            />
                          )}
                          <div className="truncate max-w-[200px]">
                            <div className="font-['Oswald'] font-bold text-white text-sm group-hover:text-amber-400 transition truncate">
                              {s.model.name}
                            </div>
                            <div className="text-[10px] text-gray-400 font-mono truncate">
                              {s.model.org} • {s.model.parameters || s.model.version}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="py-2.5 px-3 text-center font-mono text-gray-400 text-[11px] truncate max-w-[140px]">
                        {s.division}
                      </td>

                      <td className="py-2.5 px-3 text-center font-mono font-bold text-white">
                        {s.wins}-{s.losses}
                      </td>

                      <td className="py-2.5 px-3 text-center font-mono font-bold text-emerald-400">
                        {s.winPct}
                      </td>

                      <td className="py-2.5 px-3 text-center font-mono text-gray-300">
                        {s.pointDiff}
                      </td>

                      <td className="py-2.5 px-3 text-center font-mono font-bold">
                        <span
                          className={`px-1.5 py-0.5 rounded text-[10px] ${
                            s.streak.startsWith('W')
                              ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                              : 'bg-red-950 text-red-300 border border-red-800'
                          }`}
                        >
                          {s.streak}
                        </span>
                      </td>

                      <td className="py-2.5 px-3 text-center font-mono font-bold text-emerald-400">
                        {s.sweBench}
                      </td>

                      <td className="py-2.5 px-3 text-center font-mono font-bold text-amber-400">
                        {s.arenaElo}
                      </td>

                      <td className="py-2.5 px-3 text-center font-mono font-bold">
                        <span
                          className={`px-1.5 py-0.5 rounded text-[10px] ${
                            (s.model.cinderellaFactor || 0) >= 60
                              ? 'bg-amber-950 text-amber-300 border border-amber-700'
                              : 'text-gray-400'
                          }`}
                        >
                          {s.model.cinderellaFactor || 0}%
                        </span>
                      </td>

                      <td className="py-2.5 px-3 text-center font-mono text-gray-300 text-[10px]">
                        ${s.model.pricePerMIn ?? 0} / ${s.model.pricePerMOut ?? 0}
                      </td>

                      <td className="py-2.5 px-4 text-right">
                        <span className="text-amber-400 font-bold font-mono text-[11px] group-hover:translate-x-1 inline-flex items-center transition-transform">
                          Card <ChevronRight className="w-3.5 h-3.5 ml-0.5" />
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
