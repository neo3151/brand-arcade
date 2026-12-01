import { useState, useEffect, useCallback } from 'react';
import type { Game, PowerRankEntry, TickerItem, PlayByPlayEvent } from './types';
import type { ModelEntity, RankingWeights, ExternalSourceSyncLog } from '../server/types';
import { INITIAL_GAMES, INITIAL_POWER_RANKINGS, INITIAL_TICKER_ITEMS } from './data/mockGames';
import { Header } from './components/Header';
import { ScoresAndWireBar } from './components/ScoresAndWireBar';
import { EditorialCenterDesk } from './components/EditorialCenterDesk';
import { VoiceStudioModal } from './components/VoiceStudioModal';
import { GameCard } from './components/GameCard';
import { LiveBlogView } from './components/LiveBlogView';
import { BenchmarkRecapView } from './components/BenchmarkRecapView';
import { PowerRankingsView } from './components/PowerRankingsView';
import { PublishingStudio } from './components/PublishingStudio';
import { FrontOfficeDesk } from './components/FrontOfficeDesk';
import { ScoutingCombine } from './components/ScoutingCombine';
import { BoomerAnchorDesk } from './components/BoomerAnchorDesk';
import { TournamentBrackets } from './components/TournamentBrackets';
import { TaleOfTheTapeArena } from './components/TaleOfTheTapeArena';
import { ModelTradingCard } from './components/ModelTradingCard';
import { ExecutiveNewsroom } from './components/ExecutiveNewsroom';
import { StatCardGenerator } from './components/StatCardGenerator';
import { EqualizerArena } from './components/EqualizerArena';
import { SportsCenterClipPlayer } from './components/SportsCenterClipPlayer';
import type { CombineSessionReport } from '../server/combineEngine';
import type { ModelPlayer } from './types';
import { Radio, BarChart3, ArrowLeft } from 'lucide-react';

const API_BASE = 'http://localhost:3001';

export function App() {
  const [games, setGames] = useState<Game[]>(() => {
    const saved = localStorage.getItem('aispn_games');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Failed to parse saved games', e);
      }
    }
    return INITIAL_GAMES;
  });

  const [tickerItems, setTickerItems] = useState<TickerItem[]>(INITIAL_TICKER_ITEMS);
  const [powerRankings, setPowerRankings] = useState<PowerRankEntry[]>(INITIAL_POWER_RANKINGS);

  // Backend state
  const [backendModels, setBackendModels] = useState<ModelEntity[]>([]);
  const [rankingWeights, setRankingWeights] = useState<RankingWeights>({
    coding: 0.35,
    reasoning: 0.25,
    knowledge: 0.15,
    arenaElo: 0.15,
    efficiency: 0.10,
  });
  const [syncLogs, setSyncLogs] = useState<ExternalSourceSyncLog[]>([]);
  const [isSyncing, setIsSyncing] = useState(false);

  const [currentTab, setCurrentTab] = useState<'home' | 'live' | 'boxscores' | 'rankings' | 'brackets' | 'matchup' | 'equalizer' | 'highlights' | 'publisher' | 'frontoffice' | 'combine' | 'boomer' | 'newsroom' | 'statcards'>('home');
  const [selectedGameId, setSelectedGameId] = useState<string | null>(null);
  const [activeTradingCardModel, setActiveTradingCardModel] = useState<ModelPlayer | null>(null);
  const [showVoiceStudioModal, setShowVoiceStudioModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedLeague] = useState<string>('All Leagues');

  // Load from backend API on mount (or static database.json in production)
  const loadBackendData = useCallback(async () => {
    const isLocal =
      typeof window !== 'undefined' &&
      (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');
    try {
      if (!isLocal) throw new Error('Static production mode');
      const [modelsRes, rankingsRes, logsRes] = await Promise.all([
        fetch(`${API_BASE}/api/models`),
        fetch(`${API_BASE}/api/rankings`),
        fetch(`${API_BASE}/api/sync-logs`),
      ]);

      if (modelsRes.ok && rankingsRes.ok) {
        const modelsData = await modelsRes.json();
        const rankingsData = await rankingsRes.json();
        setBackendModels(modelsData.models || []);
        if (rankingsData.weights) {
          setRankingWeights(rankingsData.weights);
        }
        if (rankingsData.rankings) {
          // Convert backend rank items to frontend PowerRankEntry format
          const mappedRankings: PowerRankEntry[] = rankingsData.rankings.map((r: any) => ({
            rank: r.rank,
            previousRank: r.previousRank,
            trend: r.trend,
            record: r.record,
            elo: r.model.benchmarks?.arenaElo || 1300,
            analystTake: r.analystTake,
            keyWin: r.keyWin,
            model: {
              id: r.model.id,
              name: r.model.name,
              version: r.model.version,
              org: r.model.org,
              orgShort: r.model.orgShort,
              logoColor: r.model.logoColor,
              record: r.record,
              parameters: r.model.parameters,
              contextWindow: r.model.contextWindow,
              pricePerMIn: r.model.benchmarks?.priceInPerM,
              pricePerMOut: r.model.benchmarks?.priceOutPerM,
            },
          }));
          setPowerRankings(mappedRankings);
        }
      }

      if (logsRes.ok) {
        const logsData = await logsRes.json();
        setSyncLogs(logsData.logs || []);
      }
    } catch (err) {
      try {
        const fallbackRes = await fetch('./database.json');
        if (fallbackRes.ok) {
          const dbData = await fallbackRes.json();
          if (dbData.models) setBackendModels(dbData.models);
          if (dbData.weights) setRankingWeights(dbData.weights);
          if (dbData.syncLogs) setSyncLogs(dbData.syncLogs);
        }
      } catch {
        // ignore static fallback error
      }
      console.warn('Backend not yet ready or unreachable, using pre-seeded state:', err);
    }
  }, []);

  useEffect(() => {
    loadBackendData();

    // Autonomous client sync with background watcher every 30 seconds
    const interval = setInterval(async () => {
      try {
        const watcherRes = await fetch(`${API_BASE}/api/watcher/status`);
        if (watcherRes.ok) {
          const watcherData = await watcherRes.json();
          if (watcherData.events && watcherData.events.length > 0) {
            const latest = watcherData.events[0];
            setTickerItems((prev) => {
              if (prev.some((t) => t.id === latest.id)) return prev;
              const newTick: TickerItem = {
                id: latest.id,
                tag: latest.eventType === 'NEW_MODEL_DROP' ? 'BREAKING' : 'SCOUTING REPORT',
                headline: latest.headline,
                subhead: latest.statCallout,
              };
              return [newTick, ...prev];
            });
          }
        }
        await loadBackendData();
      } catch {
        // quiet background catch
      }
    }, 30000);

    return () => clearInterval(interval);
  }, [loadBackendData]);

  // Handler to update ranking algorithm weights
  const handleUpdateWeights = async (newWeights: RankingWeights) => {
    try {
      const res = await fetch(`${API_BASE}/api/rankings/weights`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newWeights),
      });
      if (res.ok) {
        setRankingWeights(newWeights);
        await loadBackendData();
      }
    } catch (e) {
      console.error('Failed to update weights on backend:', e);
    }
  };

  // Handler to trigger sync from online sources
  const handleSyncSources = async (source?: string) => {
    setIsSyncing(true);
    try {
      const res = await fetch(`${API_BASE}/api/sync-sources`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ source }),
      });
      if (res.ok) {
        const data = await res.json();
        await loadBackendData();
        // Add announcement to ticker
        const syncTicker: TickerItem = {
          id: `sync-tick-${Date.now()}`,
          tag: 'BREAKING',
          headline: `LMSYS Arena & SWE-bench Feeds Synchronized: ${data.results?.length || 3} source datasets updated`,
          subhead: 'Official Elo ratings and Verified resolve % refreshed',
        };
        setTickerItems((prev) => [syncTicker, ...prev]);
      }
    } catch (e) {
      console.error('Failed to sync online sources:', e);
    } finally {
      setIsSyncing(false);
    }
  };

  // Handler to save or edit model in registry
  const handleSaveModel = async (model: Partial<ModelEntity>) => {
    try {
      const res = await fetch(`${API_BASE}/api/models`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(model),
      });
      if (res.ok) {
        await loadBackendData();
      }
    } catch (e) {
      console.error('Failed to save model:', e);
    }
  };

  // Handler to simulate matchup and publish to live feed
  const handleSimulateAndPublish = async (model1Id: string, model2Id: string, venue?: string): Promise<Game | null> => {
    try {
      const res = await fetch(`${API_BASE}/api/simulate-matchup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ model1Id, model2Id, venue }),
      });
      if (res.ok) {
        const data = await res.json();
        const sim = data.matchup;
        const m1 = backendModels.find((m) => m.id === model1Id);
        const m2 = backendModels.find((m) => m.id === model2Id);

        const newGame: Game = {
          id: `sim-game-${Date.now()}`,
          title: sim.title,
          subtitle: sim.subtitle,
          format: 'BENCHMARK_RECAP',
          status: 'FINAL',
          league: sim.league as any,
          venue: sim.venue,
          date: sim.date,
          readTime: '4 MIN READ',
          author: {
            name: 'AISPN Simulation Harness',
            handle: '@AISPN_SimBot',
            title: 'Automated Benchmark Evaluator',
            avatar: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=150&auto=format&fit=crop&q=80',
          },
          team1: {
            id: m1?.id || model1Id,
            name: m1?.name || model1Id,
            version: m1?.version || 'SOTA Release',
            org: m1?.org || 'Lab 1',
            orgShort: m1?.orgShort || 'L1',
            logoColor: m1?.logoColor || '#CC0000',
            record: `${m1?.wins || 15}-${m1?.losses || 3}`,
          },
          team2: {
            id: m2?.id || model2Id,
            name: m2?.name || model2Id,
            version: m2?.version || 'SOTA Release',
            org: m2?.org || 'Lab 2',
            orgShort: m2?.orgShort || 'L2',
            logoColor: m2?.logoColor || '#3B82F6',
            record: `${m2?.wins || 14}-${m2?.losses || 4}`,
          },
          score1: sim.score1,
          score2: sim.score2,
          spread: sim.spread,
          mvp: sim.mvp,
          recapSummary: sim.recapSummary,
          benchmarkStats: sim.benchmarkStats,
        };

        handlePublishGame(newGame);
        return newGame;
      }
    } catch (e) {
      console.error('Failed to simulate matchup:', e);
    }
    return null;
  };

  // Handler to register a scouted combine prospect
  const handleRegisterCombineProspect = async (report: CombineSessionReport) => {
    try {
      const res = await fetch(`${API_BASE}/api/combine/register-prospect`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ report }),
      });
      if (res.ok) {
        await loadBackendData();
        const combineTicker: TickerItem = {
          id: `comb-tick-${Date.now()}`,
          tag: 'SCOUTING REPORT',
          headline: `Combine Verified: ${report.modelName} (${report.runnerType}) posts ${report.scores.compositeCombineGrade}/100 Grade`,
          subhead: `Draft projection: ${report.draftTier}`,
        };
        setTickerItems((prev) => [combineTicker, ...prev]);
      }
    } catch (e) {
      console.error('Failed to register combine prospect:', e);
    }
  };

  // Save to localStorage when games change
  useEffect(() => {
    localStorage.setItem('aispn_games', JSON.stringify(games));
  }, [games]);

  const selectedGame = games.find((g) => g.id === selectedGameId);

  // Live games count
  const liveCount = games.filter((g) => g.status === 'LIVE').length;

  // Filter games based on search and league
  const filteredGames = games.filter((game) => {
    const matchesLeague =
      selectedLeague === 'All Leagues' || game.league === selectedLeague;

    const matchesSearch =
      !searchQuery.trim() ||
      game.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      game.subtitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
      game.team1.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      game.team2.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      game.team1.org.toLowerCase().includes(searchQuery.toLowerCase()) ||
      game.venue.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesLeague && matchesSearch;
  });

  // Handler to add a live update to a game
  const handleAddLiveUpdate = (gameId: string, update: PlayByPlayEvent) => {
    setGames((prev) =>
      prev.map((g) => {
        if (g.id === gameId) {
          const updates = [update, ...(g.liveUpdates || [])];
          return { ...g, liveUpdates: updates };
        }
        return g;
      })
    );
  };

  // Handler for fan poll vote
  const handleVotePoll = (gameId: string, optionIdx: number) => {
    setGames((prev) =>
      prev.map((g) => {
        if (g.id === gameId && g.communityPoll) {
          const poll = g.communityPoll;
          const totalVotes = poll.totalVotes + 1;
          const updatedOptions = poll.options.map((opt, idx) => {
            const votes = idx === optionIdx ? opt.votes + 1 : opt.votes;
            const percentage = Math.round((votes / totalVotes) * 100);
            return { ...opt, votes, percentage };
          });
          return {
            ...g,
            communityPoll: {
              ...poll,
              totalVotes,
              options: updatedOptions,
            },
          };
        }
        return g;
      })
    );
  };

  // Handler to publish a new game
  const handlePublishGame = (newGame: Game) => {
    setGames([newGame, ...games]);

    // Add to ticker
    const newTicker: TickerItem = {
      id: `tick-${Date.now()}`,
      tag: newGame.status === 'LIVE' ? 'LIVE' : 'FINAL',
      headline: `${newGame.title}: ${newGame.team1.name} (${newGame.score1}) vs ${newGame.team2.name} (${newGame.score2})`,
      subhead: newGame.mvp ? `MVP: ${newGame.mvp.modelName}` : undefined,
      linkGameId: newGame.id,
    };
    setTickerItems([newTicker, ...tickerItems]);

    // Open newly published game
    setSelectedGameId(newGame.id);
    setCurrentTab(newGame.format === 'LIVE_BLOG' ? 'live' : 'boxscores');
  };

  const handleSelectGame = (gameId: string) => {
    setSelectedGameId(gameId);
    const targetGame = games.find((g) => g.id === gameId);
    if (targetGame) {
      if (targetGame.format === 'LIVE_BLOG') {
        setCurrentTab('live');
      } else {
        setCurrentTab('boxscores');
      }
    }
  };

  return (
    <div className="min-h-screen bg-[#090a0f] text-gray-100 flex flex-col font-sans">
      {/* 1. Header with Brand, Navigation Tabs, and Quick Actions */}
      <Header
        currentTab={currentTab}
        setCurrentTab={(tab) => {
          setCurrentTab(tab);
          if (tab === 'home') setSelectedGameId(null);
        }}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        onOpenPublisher={() => {
          setSelectedGameId(null);
          setCurrentTab('publisher');
        }}
        liveGamesCount={liveCount}
      />

      {/* Unified Scores & Live Sports Wire Strip */}
      <ScoresAndWireBar
        games={games}
        selectedGameId={selectedGameId}
        onSelectGame={handleSelectGame}
        tickerItems={tickerItems}
        onOpenVoiceStudio={() => setShowVoiceStudioModal(true)}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Detail Game View (If selected) */}
        {selectedGameId && selectedGame ? (
          <div className="space-y-6">
            {/* Back Button */}
            <div className="flex items-center justify-between">
              <button
                onClick={() => setSelectedGameId(null)}
                className="inline-flex items-center space-x-2 text-xs font-mono text-gray-400 hover:text-white bg-[#161824] hover:bg-[#202232] border border-[#27293a] px-3 py-1.5 rounded-lg transition"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Return to Center Desk</span>
              </button>

              <div className="flex items-center space-x-2 text-xs font-mono text-gray-500">
                <span>COVERAGE FORMAT:</span>
                <span className="text-red-400 font-bold uppercase">{selectedGame.format}</span>
              </div>
            </div>

            {/* Render format specific view */}
            {selectedGame.format === 'LIVE_BLOG' ? (
              <LiveBlogView
                game={selectedGame}
                onAddLiveUpdate={handleAddLiveUpdate}
                onVotePoll={handleVotePoll}
              />
            ) : (
              <BenchmarkRecapView
                game={selectedGame}
              />
            )}
          </div>
        ) : (
          /* Tab Specific Views */
          <div>
            {currentTab === 'home' && (
              <EditorialCenterDesk
                games={filteredGames}
                powerRankings={powerRankings}
                onSelectGame={handleSelectGame}
                onSelectModelCard={(model) => setActiveTradingCardModel(model)}
                onNavigateTab={(tab) => setCurrentTab(tab)}
              />
            )}

            {currentTab === 'live' && (
              <div className="space-y-6">
                <div className="flex items-center justify-between pb-3 border-b border-[#202230]">
                  <div className="flex items-center space-x-2">
                    <Radio className="w-5 h-5 text-emerald-400" />
                    <h2 className="font-['Oswald'] text-xl font-bold text-white uppercase tracking-wider">
                      Live Launch Blogs & Real-Time Event Threads
                    </h2>
                  </div>
                  <span className="text-xs font-mono text-emerald-400">
                    ON-AIR BROADCAST ROOM
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {games
                    .filter((g) => g.format === 'LIVE_BLOG' || g.status === 'LIVE')
                    .map((game) => (
                      <GameCard
                        key={game.id}
                        game={game}
                        onSelectGame={handleSelectGame}
                      />
                    ))}
                </div>
              </div>
            )}

            {currentTab === 'boxscores' && (
              <div className="space-y-6">
                <div className="flex items-center justify-between pb-3 border-b border-[#202230]">
                  <div className="flex items-center space-x-2">
                    <BarChart3 className="w-5 h-5 text-amber-400" />
                    <h2 className="font-['Oswald'] text-xl font-bold text-white uppercase tracking-wider">
                      Benchmark Recaps & Official Stat Sheets
                    </h2>
                  </div>
                  <span className="text-xs font-mono text-gray-500">
                    VERIFIED SWE-BENCH & MMLU-PRO REVIEWS
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {games
                    .filter((g) => g.format === 'BENCHMARK_RECAP')
                    .map((game) => (
                      <GameCard
                        key={game.id}
                        game={game}
                        onSelectGame={handleSelectGame}
                      />
                    ))}
                </div>
              </div>
            )}

            {currentTab === 'rankings' && (
              <PowerRankingsView
                rankings={powerRankings}
                onSelectModel={(model) => setActiveTradingCardModel(model)}
              />
            )}

            {currentTab === 'brackets' && (
              <TournamentBrackets
                onSelectModelCard={(model) => setActiveTradingCardModel(model)}
                onSelectGame={handleSelectGame}
              />
            )}

            {currentTab === 'matchup' && (
              <TaleOfTheTapeArena
                onSelectModelCard={(model) => setActiveTradingCardModel(model)}
                onSwitchToEqualizer={() => setCurrentTab('equalizer')}
              />
            )}

            {currentTab === 'equalizer' && (
              <EqualizerArena
                onSelectModelCard={(model) => setActiveTradingCardModel(model)}
              />
            )}

            {currentTab === 'highlights' && (
              <SportsCenterClipPlayer />
            )}

            {currentTab === 'publisher' && (
              <PublishingStudio
                onPublishGame={handlePublishGame}
                onCancel={() => setCurrentTab('home')}
              />
            )}

            {currentTab === 'frontoffice' && (
              <FrontOfficeDesk
                models={backendModels}
                weights={rankingWeights}
                syncLogs={syncLogs}
                onUpdateWeights={handleUpdateWeights}
                onSyncSources={handleSyncSources}
                onSaveModel={handleSaveModel}
                onSimulateAndPublish={handleSimulateAndPublish}
                isSyncing={isSyncing}
              />
            )}

            {currentTab === 'combine' && (
              <ScoutingCombine
                onRegisterProspect={handleRegisterCombineProspect}
              />
            )}

            {currentTab === 'boomer' && (
              <BoomerAnchorDesk />
            )}

            {currentTab === 'newsroom' && (
              <ExecutiveNewsroom
                onPublishGeneratedGame={handlePublishGame}
              />
            )}

            {currentTab === 'statcards' && (
              <StatCardGenerator />
            )}
          </div>
        )}
      </main>

      {/* 3D Model Trading Card Modal (Two-Sided Click to Rotate) */}
      {activeTradingCardModel && (
        <ModelTradingCard
          model={activeTradingCardModel}
          onClose={() => setActiveTradingCardModel(null)}
        />
      )}

      {/* Voice Studio Configuration Modal */}
      <VoiceStudioModal
        isOpen={showVoiceStudioModal}
        onClose={() => setShowVoiceStudioModal(false)}
      />

      {/* AISPN Footer */}
      <footer className="bg-[#0b0c12] border-t border-[#1c1e29] mt-16 py-8 text-xs text-gray-500 font-mono">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center space-x-3">
            <span className="bg-[#CC0000] text-white font-['Oswald'] text-lg font-black px-2 py-0.5 rounded transform -skew-x-6">
              AISPN
            </span>
            <span>The Worldwide Leader in AI Model Sports & Launch Coverage.</span>
          </div>

          <div className="flex items-center space-x-6">
            <span>Standard Harness: LMSYS Arena / SWE-bench / HumanEval</span>
            <span>Referees: Zero Data Contamination Standard</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
