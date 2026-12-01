import { useState, type FormEvent } from 'react';
import type { Game, GameFormat, LeagueCategory, BenchmarkStat } from '../types';
import { Sparkles, Send, Copy, Check, Share2, Radio, BarChart3, Plus, Trash2 } from 'lucide-react';
import confetti from 'canvas-confetti';

interface PublishingStudioProps {
  onPublishGame: (game: Game) => void;
  onCancel?: () => void;
  initialTemplate?: Partial<Game>;
}

export const PublishingStudio = ({
  onPublishGame,
  onCancel,
  initialTemplate,
}: PublishingStudioProps) => {
  const [selectedFormat, setSelectedFormat] = useState<GameFormat>(
    initialTemplate?.format || 'BENCHMARK_RECAP'
  );

  // Form Fields
  const [title, setTitle] = useState(
    initialTemplate?.title || 'GAME RECAP: Gemini 2.0 Flash Sprints Past GPT-4o Mini in Speed Trials'
  );
  const [subtitle, setSubtitle] = useState(
    initialTemplate?.subtitle || 'Google’s lightweight sprinter clocks 180 tok/s with sub-200ms latency to dominate the Edge Division'
  );
  const [league, setLeague] = useState<LeagueCategory>(
    initialTemplate?.league || 'Frontier Heavyweights'
  );
  const [status, setStatus] = useState<'LIVE' | 'FINAL' | 'UPCOMING'>(
    initialTemplate?.status || 'FINAL'
  );
  const [venue, setVenue] = useState(
    initialTemplate?.venue || 'LMSYS Latency & Tool Coliseum'
  );

  // Teams / Players
  const [team1Name, setTeam1Name] = useState(initialTemplate?.team1?.name || 'Gemini 2.0 Flash');
  const [team1Org, setTeam1Org] = useState(initialTemplate?.team1?.org || 'Google DeepMind');
  const [team1OrgShort, setTeam1OrgShort] = useState(initialTemplate?.team1?.orgShort || 'GOOG');
  const [team1Color, setTeam1Color] = useState(initialTemplate?.team1?.logoColor || '#4285F4');
  const [score1, setScore1] = useState<number>(initialTemplate?.score1 ?? 95);

  const [team2Name, setTeam2Name] = useState(initialTemplate?.team2?.name || 'GPT-4o Mini');
  const [team2Org, setTeam2Org] = useState(initialTemplate?.team2?.org || 'OpenAI');
  const [team2OrgShort, setTeam2OrgShort] = useState(initialTemplate?.team2?.orgShort || 'OAI');
  const [team2Color, setTeam2Color] = useState(initialTemplate?.team2?.logoColor || '#10A37F');
  const [score2, setScore2] = useState<number>(initialTemplate?.score2 ?? 88);

  const [spread, setSpread] = useState(initialTemplate?.spread || 'GOOG -3.5 on Latency');
  const [mvpModel, setMvpModel] = useState(initialTemplate?.mvp?.modelName || 'Gemini 2.0 Flash');
  const [mvpStatline, setMvpStatline] = useState(
    initialTemplate?.mvp?.statline || '185 tok/s | 190ms TTFT | $0.10/1M input'
  );
  const [recapSummary, setRecapSummary] = useState(
    initialTemplate?.recapSummary ||
      `In a scintillating track-and-field showcase at the Latency Coliseum, Google's Gemini 2.0 Flash put on an absolute clinic in fast-break inference speed, defeating OpenAI's GPT-4o Mini 95-88.\n\nFrom the opening bell, Gemini Flash flashed superior multimodal streaming, resolving live camera tool-calls before 4o Mini could establish its first token buffer. While OpenAI made a fourth-quarter push in JSON validation accuracy, Google answered with blazing 180+ tokens per second velocity.`
  );

  // Benchmark stats
  const [stats, setStats] = useState<BenchmarkStat[]>(
    initialTemplate?.benchmarkStats || [
      {
        category: 'Inference Speed (Tokens / Sec)',
        team1Score: '185 tok/s',
        team2Score: '112 tok/s',
        winner: 1,
        highlight: 'Gemini blows by defenders with generational streaming pipeline',
      },
      {
        category: 'Time to First Token (TTFT)',
        team1Score: '190ms',
        team2Score: '280ms',
        winner: 1,
        highlight: 'Fastest reaction time off the starting blocks',
      },
      {
        category: 'MMLU-Pro (% Score)',
        team1Score: '68.4%',
        team2Score: '69.1%',
        winner: 2,
        highlight: 'OpenAI holds defensive line in academic multiple choice',
      },
      {
        category: 'Salary Cap Hit ($/1M tokens)',
        team1Score: '$0.10 / $0.40',
        team2Score: '$0.15 / $0.60',
        winner: 1,
        highlight: 'Friendly luxury tax discount for developers',
      },
    ]
  );

  // Social Draft Generator State
  const [socialTab, setSocialTab] = useState<'twitter' | 'newsletter' | 'linkedin' | 'chyron'>('twitter');
  const [copiedDraft, setCopiedDraft] = useState<string | null>(null);

  // Quick Template Loader
  const handleLoadTemplate = (format: GameFormat) => {
    setSelectedFormat(format);
    if (format === 'LIVE_BLOG') {
      setTitle('LIVE BLOG: Anthropic Keynote — Claude 3.7 Sonnet & Hybrid Reasoning Launch');
      setSubtitle('Real-time play-by-play as Anthropic unveils adaptive thinking compute on the center stage');
      setStatus('LIVE');
      setVenue('Anthropic Arena (San Francisco)');
      setTeam1Name('Claude 3.7 Sonnet');
      setTeam1Org('Anthropic');
      setTeam1OrgShort('ANT');
      setTeam1Color('#D97706');
      setScore1(98);
      setTeam2Name('Frontier Field');
      setTeam2Org('Consortium');
      setTeam2OrgShort('FLD');
      setTeam2Color('#6B7280');
      setScore2(86);
      setSpread('ANT -5.5 on Hybrid Reasoning');
    } else if (format === 'BENCHMARK_RECAP') {
      setTitle('THE CODING CLASSIC: Claude 3.5 Sonnet Edges GPT-4o in SWE-bench Championship Thriller');
      setSubtitle('Anthropic drops 49.0% on verified Github bug bounties to capture the Software Engineering Belt');
      setStatus('FINAL');
      setLeague('Frontier Heavyweights');
      setTeam1Name('Claude 3.5 Sonnet');
      setTeam1Org('Anthropic');
      setTeam1OrgShort('ANT');
      setTeam1Color('#D97706');
      setScore1(94);
      setTeam2Name('GPT-4o');
      setTeam2Org('OpenAI');
      setTeam2OrgShort('OAI');
      setTeam2Color('#10A37F');
      setScore2(89);
      setSpread('ANT -2.5 on Coding Efficiency');
    }
  };

  const handleAddStatRow = () => {
    setStats([
      ...stats,
      {
        category: 'New Benchmark Category',
        team1Score: '0.0%',
        team2Score: '0.0%',
        winner: 1,
        highlight: 'Competitive edge',
      },
    ]);
  };

  const handleRemoveStat = (idx: number) => {
    setStats(stats.filter((_, i) => i !== idx));
  };

  // Generate Social Media Drafts
  const getTwitterDraft = () => {
    return `🚨 FINAL SCORE: ${team1Name} (${score1}) defeats ${team2Name} (${score2}) in the ${league} Championship!

🏆 MVP: ${mvpModel} (${mvpStatline})

📊 KEY STATLINE:
${stats.map((s) => `• ${s.category}: ${s.team1Score} vs ${s.team2Score}`).join('\n')}

Vegas Line: ${spread}
🏟️ Venue: ${venue}

Catch the full play-by-play recap and box score tape on @AISPN: The Worldwide Leader in AI Sports 📺⚡️ #AISports #LLMBenchmarks #TechGameDay`;
  };

  const getChyronDraft = () => {
    return `[SPORTSCENTER CHYRON] 🔴 BREAKING: ${team1Name.toUpperCase()} TAKES DOWN ${team2Name.toUpperCase()} ${score1}-${score2} IN ${league.toUpperCase()} SHOWDOWN • STEPHEN A. SMITH CALLS IT "MVP-CALIBER LATENCY" • BOX SCORE CONFIRMS ${stats[0]?.team1Score || 'SOTA'} STATLINE`;
  };

  const getNewsletterDraft = () => {
    return `Subject: 🏀 AI GameDay: Why ${team1Name} Just Pulled Off the Win of the Year

Hey AI Sports Fans,

The whistles blew, the weights loaded, and what we just witnessed at ${venue} was an instant classic.

THE BOX SCORE:
• ${team1Name} [${score1}] - ${team2Name} [${score2}]
• Finals MVP: ${mvpModel}
• Key Statline: ${mvpStatline}

THE TURNING POINT:
${recapSummary}

THE FILM STUDY:
Here is how the numbers shook out on the official test harness:
${stats.map((s) => `| ${s.category} | ${team1Name}: ${s.team1Score} | ${team2Name}: ${s.team2Score} |`).join('\n')}

THE AISPN VERDICT:
Does ${team2Name} have an answer before the next major weights release? Head over to AISPN.com to cast your vote in today's fan poll.

— The AISPN Sports Desk`;
  };

  const getLinkedInDraft = () => {
    return `Big tech launches are no longer boring PR keynotes—they are playoff games.

Today, ${team1Name} faced off against ${team2Name} at ${venue}, and the final box score (${score1}-${score2}) tells a fascinating story for engineering leaders:

1. Latency & Execution: ${stats[0]?.category} reached ${stats[0]?.team1Score}, separating the contenders from the pretenders.
2. Unit Economics: Salary-cap space matters. As model performance converges, cost per million tokens is the new luxury tax.
3. MVP Performance: ${mvpModel} demonstrated that consistent harness rigor beats cherrypicked benchmarks every time.

What does this mean for your production AI stack? Full breakdown covered on AISPN.

#ArtificialIntelligence #Engineering #MachineLearning #TechLeadership`;
  };

  const handleCopyDraft = (text: string, type: string) => {
    navigator.clipboard.writeText(text);
    setCopiedDraft(type);
    setTimeout(() => setCopiedDraft(null), 2000);
  };

  const handlePublish = (e: FormEvent) => {
    e.preventDefault();

    const newGame: Game = {
      id: `game-${Date.now()}`,
      title,
      subtitle,
      format: selectedFormat,
      status,
      league,
      venue,
      date: new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }).toUpperCase(),
      readTime: selectedFormat === 'LIVE_BLOG' ? 'LIVE FEED' : '5 MIN READ',
      author: {
        name: 'Stephen "GPU" Smith',
        handle: '@StephenaAI',
        title: 'AISPN Senior Frontier Analyst',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      },
      team1: {
        id: `m1-${Date.now()}`,
        name: team1Name,
        version: 'Production Release',
        org: team1Org,
        orgShort: team1OrgShort,
        logoColor: team1Color,
        record: '20-3',
      },
      team2: {
        id: `m2-${Date.now()}`,
        name: team2Name,
        version: 'Standard Release',
        org: team2Org,
        orgShort: team2OrgShort,
        logoColor: team2Color,
        record: '18-5',
      },
      score1,
      score2,
      spread,
      mvp: {
        modelName: mvpModel,
        title: 'Game MVP',
        statline: mvpStatline,
      },
      recapSummary,
      benchmarkStats: stats,
      liveUpdates: selectedFormat === 'LIVE_BLOG' ? [
        {
          id: `up-${Date.now()}-1`,
          timestamp: '11:00 AM PST',
          quarter: 'Q3 - Live Benchmarks',
          badge: 'TOUCHDOWN',
          headline: `${team1Name} drops monster numbers in verified benchmark drill`,
          body: `${team1Name} outscored ${team2Name} in real-time inference speed and accuracy on the arena floor.`,
          author: 'AISPN Desk',
          likes: 420,
        },
      ] : undefined,
    };

    confetti({
      particleCount: 100,
      spread: 90,
      origin: { y: 0.5 },
    });

    onPublishGame(newGame);
  };

  return (
    <div className="space-y-8">
      {/* Studio Header */}
      <div className="bg-gradient-to-r from-[#171a25] via-[#212433] to-[#141620] border border-[#2b2e40] rounded-xl p-6 shadow-2xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2 text-red-500 font-['Oswald'] text-xs font-bold uppercase tracking-wider mb-1">
              <Sparkles className="w-4 h-4" />
              <span>AISPN PUBLISHING WORKFLOW & SOCIAL DESK</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-['Oswald'] tracking-wide">
              Cover a Model Launch or Benchmark Game
            </h1>
            <p className="text-gray-400 text-xs mt-1">
              Select a format template, fill in the box score stats, and instantly generate sports-grade social copy & newsletter blasts.
            </p>
          </div>

          {/* Quick Format Templates */}
          <div className="flex items-center space-x-2">
            <button
              type="button"
              onClick={() => handleLoadTemplate('BENCHMARK_RECAP')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center space-x-1.5 transition ${
                selectedFormat === 'BENCHMARK_RECAP'
                  ? 'bg-[#CC0000] text-white shadow'
                  : 'bg-[#181a24] text-gray-300 border border-[#282a3b] hover:text-white'
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5" />
              <span>Benchmark Box Score</span>
            </button>

            <button
              type="button"
              onClick={() => handleLoadTemplate('LIVE_BLOG')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center space-x-1.5 transition ${
                selectedFormat === 'LIVE_BLOG'
                  ? 'bg-[#CC0000] text-white shadow'
                  : 'bg-[#181a24] text-gray-300 border border-[#282a3b] hover:text-white'
              }`}
            >
              <Radio className="w-3.5 h-3.5" />
              <span>Launch Live Blog</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Publishing Grid: Left is Form (3 cols), Right is Live Social Draft Generator (2 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Editor Form */}
        <form onSubmit={handlePublish} className="lg:col-span-7 space-y-6">
          <div className="bg-[#141620] border border-[#252837] rounded-xl p-6 shadow-lg space-y-5">
            <h3 className="font-['Oswald'] text-lg font-bold text-white uppercase tracking-wider pb-2 border-b border-[#222432]">
              1. Game Story & Matchup Details
            </h3>

            <div>
              <label className="block text-xs font-mono text-gray-300 mb-1">Headline / Game Title</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full bg-[#10121a] border border-[#2a2d3e] rounded-lg px-3 py-2 text-sm text-white font-medium focus:outline-none focus:border-red-500"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-mono text-gray-300 mb-1">Subtitle / Subhead</label>
              <input
                type="text"
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                className="w-full bg-[#10121a] border border-[#2a2d3e] rounded-lg px-3 py-2 text-xs text-gray-300 focus:outline-none focus:border-red-500"
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-mono text-gray-300 mb-1">Division / League</label>
                <select
                  value={league}
                  onChange={(e) => setLeague(e.target.value as LeagueCategory)}
                  className="w-full bg-[#10121a] border border-[#2a2d3e] rounded-lg px-3 py-2 text-xs text-white"
                >
                  <option value="Frontier Heavyweights">Frontier Heavyweights</option>
                  <option value="Reasoning & Math">Reasoning & Math</option>
                  <option value="Autonomous Coding">Autonomous Coding</option>
                  <option value="Open Source Cup">Open Source Cup</option>
                  <option value="Edge & Local">Edge & Local</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-mono text-gray-300 mb-1">Status</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as 'LIVE' | 'FINAL' | 'UPCOMING')}
                  className="w-full bg-[#10121a] border border-[#2a2d3e] rounded-lg px-3 py-2 text-xs text-white"
                >
                  <option value="FINAL">FINAL</option>
                  <option value="LIVE">LIVE (On Air)</option>
                  <option value="UPCOMING">UPCOMING</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-mono text-gray-300 mb-1">Vegas Spread / Line</label>
                <input
                  type="text"
                  value={spread}
                  onChange={(e) => setSpread(e.target.value)}
                  className="w-full bg-[#10121a] border border-[#2a2d3e] rounded-lg px-3 py-2 text-xs text-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-mono text-gray-300 mb-1">Arena / Venue / Harness</label>
              <input
                type="text"
                value={venue}
                onChange={(e) => setVenue(e.target.value)}
                className="w-full bg-[#10121a] border border-[#2a2d3e] rounded-lg px-3 py-2 text-xs text-white"
              />
            </div>
          </div>

          {/* Teams / Box Score Inputs */}
          <div className="bg-[#141620] border border-[#252837] rounded-xl p-6 shadow-lg space-y-5">
            <h3 className="font-['Oswald'] text-lg font-bold text-white uppercase tracking-wider pb-2 border-b border-[#222432]">
              2. Teams & Final Box Score
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {/* Team 1 */}
              <div className="bg-[#10121b] border border-[#26293a] rounded-lg p-4 space-y-3">
                <div className="text-xs font-mono text-amber-400 font-bold uppercase">TEAM 1 (HOME)</div>
                <div>
                  <label className="block text-[11px] font-mono text-gray-400 mb-1">Model Name</label>
                  <input
                    type="text"
                    value={team1Name}
                    onChange={(e) => setTeam1Name(e.target.value)}
                    className="w-full bg-[#161824] border border-[#2b2e40] rounded px-2.5 py-1.5 text-xs text-white"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[11px] font-mono text-gray-400 mb-1">Org / Lab</label>
                    <input
                      type="text"
                      value={team1Org}
                      onChange={(e) => setTeam1Org(e.target.value)}
                      className="w-full bg-[#161824] border border-[#2b2e40] rounded px-2.5 py-1.5 text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-mono text-gray-400 mb-1">Abbr</label>
                    <input
                      type="text"
                      value={team1OrgShort}
                      onChange={(e) => setTeam1OrgShort(e.target.value)}
                      className="w-full bg-[#161824] border border-[#2b2e40] rounded px-2.5 py-1.5 text-xs text-white"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[11px] font-mono text-gray-400 mb-1">Final Score</label>
                  <input
                    type="number"
                    value={score1}
                    onChange={(e) => setScore1(Number(e.target.value))}
                    className="w-full bg-[#161824] border border-[#2b2e40] rounded px-2.5 py-1.5 text-sm font-['Oswald'] font-bold text-white"
                  />
                </div>
              </div>

              {/* Team 2 */}
              <div className="bg-[#10121b] border border-[#26293a] rounded-lg p-4 space-y-3">
                <div className="text-xs font-mono text-blue-400 font-bold uppercase">TEAM 2 (AWAY)</div>
                <div>
                  <label className="block text-[11px] font-mono text-gray-400 mb-1">Model Name</label>
                  <input
                    type="text"
                    value={team2Name}
                    onChange={(e) => setTeam2Name(e.target.value)}
                    className="w-full bg-[#161824] border border-[#2b2e40] rounded px-2.5 py-1.5 text-xs text-white"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[11px] font-mono text-gray-400 mb-1">Org / Lab</label>
                    <input
                      type="text"
                      value={team2Org}
                      onChange={(e) => setTeam2Org(e.target.value)}
                      className="w-full bg-[#161824] border border-[#2b2e40] rounded px-2.5 py-1.5 text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-mono text-gray-400 mb-1">Abbr</label>
                    <input
                      type="text"
                      value={team2OrgShort}
                      onChange={(e) => setTeam2OrgShort(e.target.value)}
                      className="w-full bg-[#161824] border border-[#2b2e40] rounded px-2.5 py-1.5 text-xs text-white"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[11px] font-mono text-gray-400 mb-1">Final Score</label>
                  <input
                    type="number"
                    value={score2}
                    onChange={(e) => setScore2(Number(e.target.value))}
                    className="w-full bg-[#161824] border border-[#2b2e40] rounded px-2.5 py-1.5 text-sm font-['Oswald'] font-bold text-white"
                  />
                </div>
              </div>
            </div>

            {/* MVP selection */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div>
                <label className="block text-xs font-mono text-gray-300 mb-1">Game MVP Model</label>
                <input
                  type="text"
                  value={mvpModel}
                  onChange={(e) => setMvpModel(e.target.value)}
                  className="w-full bg-[#10121a] border border-[#2a2d3e] rounded-lg px-3 py-1.5 text-xs text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-mono text-gray-300 mb-1">MVP Statline</label>
                <input
                  type="text"
                  value={mvpStatline}
                  onChange={(e) => setMvpStatline(e.target.value)}
                  className="w-full bg-[#10121a] border border-[#2a2d3e] rounded-lg px-3 py-1.5 text-xs text-white"
                />
              </div>
            </div>
          </div>

          {/* Benchmark Stat Matrix Builder */}
          <div className="bg-[#141620] border border-[#252837] rounded-xl p-6 shadow-lg space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-[#222432]">
              <h3 className="font-['Oswald'] text-lg font-bold text-white uppercase tracking-wider">
                3. Benchmark Box Score Rows
              </h3>
              <button
                type="button"
                onClick={handleAddStatRow}
                className="text-xs bg-[#222534] hover:bg-[#2c3044] text-gray-200 px-2.5 py-1 rounded flex items-center space-x-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Metric</span>
              </button>
            </div>

            <div className="space-y-3">
              {stats.map((s, idx) => (
                <div key={idx} className="bg-[#10121a] border border-[#242738] p-3 rounded-lg grid grid-cols-1 sm:grid-cols-12 gap-2 items-center text-xs">
                  <div className="sm:col-span-4">
                    <input
                      type="text"
                      value={s.category}
                      onChange={(e) => {
                        const copy = [...stats];
                        copy[idx].category = e.target.value;
                        setStats(copy);
                      }}
                      className="w-full bg-[#161822] border border-[#292c3d] rounded px-2 py-1 text-white text-[11px]"
                      placeholder="Category"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <input
                      type="text"
                      value={s.team1Score}
                      onChange={(e) => {
                        const copy = [...stats];
                        copy[idx].team1Score = e.target.value;
                        setStats(copy);
                      }}
                      className="w-full bg-[#161822] border border-[#292c3d] rounded px-2 py-1 text-emerald-400 font-mono text-[11px]"
                      placeholder="Team 1"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <input
                      type="text"
                      value={s.team2Score}
                      onChange={(e) => {
                        const copy = [...stats];
                        copy[idx].team2Score = e.target.value;
                        setStats(copy);
                      }}
                      className="w-full bg-[#161822] border border-[#292c3d] rounded px-2 py-1 text-gray-300 font-mono text-[11px]"
                      placeholder="Team 2"
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <input
                      type="text"
                      value={s.highlight || ''}
                      onChange={(e) => {
                        const copy = [...stats];
                        copy[idx].highlight = e.target.value;
                        setStats(copy);
                      }}
                      className="w-full bg-[#161822] border border-[#292c3d] rounded px-2 py-1 text-gray-400 text-[11px]"
                      placeholder="Film study note"
                    />
                  </div>
                  <div className="sm:col-span-1 text-right">
                    <button
                      type="button"
                      onClick={() => handleRemoveStat(idx)}
                      className="text-red-400 hover:text-red-300 p-1"
                    >
                      <Trash2 className="w-4 h-4 inline" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Narrative / Recap */}
          <div className="bg-[#141620] border border-[#252837] rounded-xl p-6 shadow-lg space-y-4">
            <h3 className="font-['Oswald'] text-lg font-bold text-white uppercase tracking-wider pb-2 border-b border-[#222432]">
              4. Game Story & Analyst Narrative
            </h3>
            <textarea
              rows={5}
              value={recapSummary}
              onChange={(e) => setRecapSummary(e.target.value)}
              className="w-full bg-[#10121a] border border-[#2a2d3e] rounded-lg p-3 text-xs text-white leading-relaxed focus:outline-none focus:border-red-500"
              placeholder="Write the game breakdown..."
            />
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end space-x-3">
            {onCancel && (
              <button
                type="button"
                onClick={onCancel}
                className="bg-[#1c1e2a] hover:bg-[#252837] text-gray-300 font-semibold px-4 py-2.5 rounded-lg text-xs"
              >
                Cancel
              </button>
            )}

            <button
              type="submit"
              className="bg-[#CC0000] hover:bg-red-700 text-white font-['Oswald'] text-base tracking-wide font-bold px-6 py-2.5 rounded-lg shadow-lg flex items-center space-x-2"
            >
              <Send className="w-4 h-4" />
              <span>Publish Game to AISPN Feed</span>
            </button>
          </div>
        </form>

        {/* Right Column: Sports Social Draft Generator */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-[#141620] border border-[#262939] rounded-xl p-6 shadow-2xl sticky top-28 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#222534]">
              <div className="flex items-center space-x-2">
                <Share2 className="w-4 h-4 text-purple-400" />
                <h3 className="font-['Oswald'] text-base font-bold text-white uppercase tracking-wider">
                  Live Social Draft Generator
                </h3>
              </div>
              <span className="text-[10px] font-mono text-purple-400 bg-purple-950/40 px-2 py-0.5 rounded border border-purple-500/30">
                REAL-TIME AUTO-SYNC
              </span>
            </div>

            {/* Social Platform Tabs */}
            <div className="grid grid-cols-4 gap-1 p-1 bg-[#0f1118] rounded-lg border border-[#202230] text-[11px] font-['Oswald'] font-bold uppercase">
              <button
                type="button"
                onClick={() => setSocialTab('twitter')}
                className={`py-1.5 rounded transition ${
                  socialTab === 'twitter' ? 'bg-[#CC0000] text-white' : 'text-gray-400 hover:text-white'
                }`}
              >
                𝕏 / Twitter
              </button>
              <button
                type="button"
                onClick={() => setSocialTab('newsletter')}
                className={`py-1.5 rounded transition ${
                  socialTab === 'newsletter' ? 'bg-[#CC0000] text-white' : 'text-gray-400 hover:text-white'
                }`}
              >
                Substack
              </button>
              <button
                type="button"
                onClick={() => setSocialTab('linkedin')}
                className={`py-1.5 rounded transition ${
                  socialTab === 'linkedin' ? 'bg-[#CC0000] text-white' : 'text-gray-400 hover:text-white'
                }`}
              >
                LinkedIn
              </button>
              <button
                type="button"
                onClick={() => setSocialTab('chyron')}
                className={`py-1.5 rounded transition ${
                  socialTab === 'chyron' ? 'bg-[#CC0000] text-white' : 'text-gray-400 hover:text-white'
                }`}
              >
                TV Chyron
              </button>
            </div>

            {/* Content Output Box */}
            <div className="space-y-3">
              <div className="relative">
                <textarea
                  readOnly
                  rows={14}
                  value={
                    socialTab === 'twitter'
                      ? getTwitterDraft()
                      : socialTab === 'newsletter'
                      ? getNewsletterDraft()
                      : socialTab === 'linkedin'
                      ? getLinkedInDraft()
                      : getChyronDraft()
                  }
                  className="w-full bg-[#0d0e14] border border-[#262837] rounded-lg p-3 text-xs font-mono text-gray-200 leading-relaxed selection:bg-purple-600 resize-none"
                />
              </div>

              {/* Copy Draft Button */}
              <button
                type="button"
                onClick={() => {
                  const text =
                    socialTab === 'twitter'
                      ? getTwitterDraft()
                      : socialTab === 'newsletter'
                      ? getNewsletterDraft()
                      : socialTab === 'linkedin'
                      ? getLinkedInDraft()
                      : getChyronDraft();
                  handleCopyDraft(text, socialTab);
                }}
                className="w-full bg-[#202332] hover:bg-[#2b2f42] text-white font-['Oswald'] text-xs font-bold uppercase tracking-wider py-2.5 rounded-lg border border-[#31364b] flex items-center justify-center space-x-2 transition"
              >
                {copiedDraft === socialTab ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-400" />
                    <span className="text-emerald-400">Copied to Clipboard!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 text-gray-300" />
                    <span>Copy {socialTab.toUpperCase()} Copy</span>
                  </>
                )}
              </button>
            </div>

            <div className="text-[11px] font-mono text-gray-500 pt-2 border-t border-[#222432]">
              💡 Pro Tip: AISPN automatically calculates box-score differentials and sports betting spreads for multi-platform distribution.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
