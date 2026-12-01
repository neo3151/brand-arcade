import { useState } from 'react';
import type { Game } from '../types';
import { Trophy, Award, Flame, Copy, Check, MessageSquare, Code2, Sparkles, ExternalLink, Volume2 } from 'lucide-react';
import { boomerVoice, sfx } from '../utils/audioBroadcast';
import confetti from 'canvas-confetti';

interface BenchmarkRecapViewProps {
  game: Game;
  onOpenPublisherWithTemplate?: (game: Game) => void;
}

export const BenchmarkRecapView = ({
  game,
}: BenchmarkRecapViewProps) => {
  const [copiedBoxScore, setCopiedBoxScore] = useState(false);
  const [activeHighlightTab, setActiveHighlightTab] = useState<string>(
    game.highlights?.[0]?.id || 'none'
  );

  const team1Won = game.score1 > game.score2;
  const team2Won = game.score2 > game.score1;

  const handleCopyBoxScore = () => {
    let text = `🏆 AISPN FINAL BOX SCORE: ${game.title}\n`;
    text += `Venue: ${game.venue} | Date: ${game.date}\n\n`;
    text += `FINAL: ${game.team1.name} [${game.score1}] - ${game.team2.name} [${game.score2}]\n`;
    if (game.mvp) {
      text += `🌟 MVP: ${game.mvp.modelName} (${game.mvp.statline})\n\n`;
    }
    text += `STAT SHEET:\n`;
    game.benchmarkStats?.forEach((stat) => {
      text += `- ${stat.category}: ${game.team1.name} ${stat.team1Score} vs ${game.team2.name} ${stat.team2Score}\n`;
    });
    text += `\nFull Recap on AISPN (The Worldwide Leader in AI Model Sports)`;

    navigator.clipboard.writeText(text);
    setCopiedBoxScore(true);
    setTimeout(() => setCopiedBoxScore(false), 2000);
  };

  const triggerCelebration = () => {
    sfx.playBuzzerHorn();
    sfx.playCrowdCheer();
    confetti({
      particleCount: 70,
      spread: 70,
      origin: { y: 0.6 },
    });
  };

  return (
    <div className="space-y-8">
      {/* ESPN Game Day Header */}
      <div className="bg-[#12141c] border border-[#252837] rounded-xl overflow-hidden shadow-2xl">
        {/* Top Info Bar */}
        <div className="bg-[#181a25] px-6 py-2.5 border-b border-[#242736] flex flex-wrap items-center justify-between text-xs text-gray-400 font-mono">
          <div className="flex items-center space-x-3">
            <span className="font-['Oswald'] text-red-500 font-bold uppercase tracking-wider">
              {game.league}
            </span>
            <span>•</span>
            <span>{game.venue}</span>
            <span>•</span>
            <span>{game.date}</span>
          </div>

          <div className="flex items-center space-x-3">
            <button
              onClick={triggerCelebration}
              className="hover:text-amber-400 flex items-center space-x-1.5 transition text-gray-300 mr-2"
              title="Launch championship confetti"
            >
              <Trophy className="w-3.5 h-3.5 text-amber-400" />
              <span>Championship Confetti</span>
            </button>

            <button
              onClick={handleCopyBoxScore}
              className="hover:text-white flex items-center space-x-1.5 transition text-gray-300"
            >
              {copiedBoxScore ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-emerald-400">Box Score Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy Box Score</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Big Score Header */}
        <div className="p-6 sm:p-8">
          <div className="grid grid-cols-1 md:grid-cols-7 items-center gap-6">
            {/* Team 1 Card */}
            <div className={`md:col-span-3 p-4 rounded-xl border transition ${
              team1Won ? 'bg-[#1a1824] border-amber-500/50 shadow-lg shadow-amber-950/20' : 'bg-[#151722] border-[#252837]'
            }`}>
              <div className="flex items-center justify-between mb-3">
                <span
                  className="px-2.5 py-0.5 rounded text-xs font-['Oswald'] font-bold text-white shadow"
                  style={{ backgroundColor: game.team1.logoColor }}
                >
                  {game.team1.orgShort}
                </span>
                <span className="text-xs font-mono text-gray-400">
                  REC: {game.team1.record || 'SOTA'}
                </span>
              </div>

              <div className="flex items-baseline justify-between">
                <div>
                  <h2 className="text-xl sm:text-2xl font-bold font-['Oswald'] text-white">
                    {game.team1.name}
                  </h2>
                  <div className="text-xs text-gray-400 font-mono mt-0.5">
                    {game.team1.org} • {game.team1.version}
                  </div>
                </div>

                <div className={`text-4xl sm:text-5xl font-['Oswald'] font-black ml-4 ${
                  team1Won ? 'text-amber-400' : 'text-gray-400'
                }`}>
                  {game.score1}
                </div>
              </div>

              {team1Won && (
                <div className="mt-3 pt-2 border-t border-[#2a273b] flex items-center text-xs font-bold text-amber-400 font-['Oswald'] uppercase tracking-wider">
                  <Trophy className="w-3.5 h-3.5 mr-1.5" />
                  WINNER • CONQUERED ARENA
                </div>
              )}
            </div>

            {/* Center VS / Status */}
            <div className="md:col-span-1 text-center flex flex-col items-center justify-center">
              <span className="font-['Oswald'] text-xs font-bold tracking-widest text-gray-500 uppercase">
                FINAL
              </span>
              <span className="font-['Oswald'] text-3xl font-black text-gray-600 my-1">
                VS
              </span>
              <span className="text-[11px] font-mono text-gray-400">
                {game.readTime}
              </span>
            </div>

            {/* Team 2 Card */}
            <div className={`md:col-span-3 p-4 rounded-xl border transition ${
              team2Won ? 'bg-[#1a1824] border-amber-500/50 shadow-lg shadow-amber-950/20' : 'bg-[#151722] border-[#252837]'
            }`}>
              <div className="flex items-center justify-between mb-3">
                <span
                  className="px-2.5 py-0.5 rounded text-xs font-['Oswald'] font-bold text-white shadow"
                  style={{ backgroundColor: game.team2.logoColor }}
                >
                  {game.team2.orgShort}
                </span>
                <span className="text-xs font-mono text-gray-400">
                  REC: {game.team2.record || 'SOTA'}
                </span>
              </div>

              <div className="flex items-baseline justify-between">
                <div>
                  <h2 className="text-xl sm:text-2xl font-bold font-['Oswald'] text-white">
                    {game.team2.name}
                  </h2>
                  <div className="text-xs text-gray-400 font-mono mt-0.5">
                    {game.team2.org} • {game.team2.version}
                  </div>
                </div>

                <div className={`text-4xl sm:text-5xl font-['Oswald'] font-black ml-4 ${
                  team2Won ? 'text-amber-400' : 'text-gray-400'
                }`}>
                  {game.score2}
                </div>
              </div>

              {team2Won && (
                <div className="mt-3 pt-2 border-t border-[#2a273b] flex items-center text-xs font-bold text-amber-400 font-['Oswald'] uppercase tracking-wider">
                  <Trophy className="w-3.5 h-3.5 mr-1.5" />
                  WINNER • CONQUERED ARENA
                </div>
              )}
            </div>
          </div>
        </div>

        {/* MVP Ribbon */}
        {game.mvp && (
          <div className="bg-gradient-to-r from-amber-950/50 via-[#1b1c28] to-amber-950/40 border-t border-b border-amber-500/30 px-6 py-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center space-x-3">
              <div className="w-9 h-9 rounded-full bg-amber-500/20 border border-amber-400/60 flex items-center justify-center text-amber-400 shadow">
                <Award className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-amber-400">
                  {game.mvp.title}
                </div>
                <div className="font-['Oswald'] text-base font-bold text-white">
                  {game.mvp.modelName}
                </div>
              </div>
            </div>

            <div className="text-xs font-mono text-gray-300 bg-[#12131b] px-3 py-1 rounded border border-[#2b2e40]">
              {game.mvp.statline}
            </div>
          </div>
        )}
      </div>

      {/* Editorial Game Story & Box Score Table */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Full Editorial Recap */}
        <div className="lg:col-span-2 space-y-6">
          {/* Main Article Byline & Content */}
          <div className="bg-[#14161f] border border-[#252838] rounded-xl p-6 shadow-lg">
            <div className="flex items-center space-x-3 pb-4 mb-4 border-b border-[#222432]">
              <img
                src={game.author.avatar}
                alt={game.author.name}
                className="w-11 h-11 rounded-full border border-red-500/40 object-cover"
              />
              <div>
                <div className="font-['Oswald'] text-base font-bold text-white">{game.author.name}</div>
                <div className="text-xs text-gray-400 font-mono">
                  {game.author.title} • {game.author.handle}
                </div>
              </div>
            </div>

            <h3 className="text-xl sm:text-2xl font-bold font-['Oswald'] text-white tracking-wide mb-4 leading-snug">
              {game.title}
            </h3>

            <div className="prose prose-invert max-w-none text-gray-300 text-sm leading-relaxed whitespace-pre-line space-y-4">
              {game.recapSummary}
            </div>
          </div>

          {/* OFFICIAL BENCHMARK BOX SCORE TABLE */}
          {game.benchmarkStats && game.benchmarkStats.length > 0 && (
            <div className="bg-[#14161f] border border-[#252838] rounded-xl overflow-hidden shadow-lg">
              <div className="bg-[#1b1e2a] px-5 py-3 border-b border-[#252838] flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Flame className="w-4 h-4 text-red-500" />
                  <h4 className="font-['Oswald'] text-base font-bold text-white uppercase tracking-wider">
                    Official Benchmark Stat Sheet & Box Score
                  </h4>
                </div>
                <span className="text-[11px] font-mono text-gray-400">
                  STANDARD HARNESS (TEMP 0.0)
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[#11131a] text-[11px] font-mono text-gray-400 uppercase border-b border-[#242738]">
                      <th className="py-3 px-4 font-semibold">Category / Test Drill</th>
                      <th className="py-3 px-4 font-semibold text-center">{game.team1.name}</th>
                      <th className="py-3 px-4 font-semibold text-center">{game.team2.name}</th>
                      <th className="py-3 px-4 font-semibold text-right">Edge / Scouting Tape</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#202230] text-xs">
                    {game.benchmarkStats.map((stat, idx) => (
                      <tr key={idx} className="hover:bg-[#1a1d29] transition">
                        <td className="py-3 px-4 font-medium text-gray-200">
                          {stat.category}
                        </td>
                        <td className={`py-3 px-4 text-center font-mono font-bold ${
                          stat.winner === 1 ? 'text-emerald-400 bg-emerald-950/20' : 'text-gray-400'
                        }`}>
                          {stat.team1Score}
                          {stat.winner === 1 && <span className="ml-1 text-[10px]">★</span>}
                        </td>
                        <td className={`py-3 px-4 text-center font-mono font-bold ${
                          stat.winner === 2 ? 'text-emerald-400 bg-emerald-950/20' : 'text-gray-400'
                        }`}>
                          {stat.team2Score}
                          {stat.winner === 2 && <span className="ml-1 text-[10px]">★</span>}
                        </td>
                        <td className="py-3 px-4 text-right text-gray-400 text-[11px] max-w-xs truncate">
                          {stat.highlight || (stat.winner === 1 ? `${game.team1.name} advantage` : `${game.team2.name} advantage`)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* HIGHLIGHT REELS / TAPE STUDY */}
          {game.highlights && game.highlights.length > 0 && (
            <div className="bg-[#14161f] border border-[#252838] rounded-xl p-5 shadow-lg space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-[#222432]">
                <div className="flex items-center space-x-2">
                  <Code2 className="w-4 h-4 text-amber-400" />
                  <h4 className="font-['Oswald'] text-base font-bold text-white uppercase tracking-wider">
                    Game Film Study & Highlight Clips
                  </h4>
                </div>
                <span className="text-[11px] font-mono text-gray-500">
                  {game.highlights.length} REVIEWS
                </span>
              </div>

              {/* Tabs for clips */}
              <div className="flex space-x-2 overflow-x-auto no-scrollbar">
                {game.highlights.map((clip) => (
                  <button
                    key={clip.id}
                    onClick={() => setActiveHighlightTab(clip.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition ${
                      activeHighlightTab === clip.id
                        ? 'bg-[#CC0000] text-white'
                        : 'bg-[#1b1d28] text-gray-400 hover:text-white'
                    }`}
                  >
                    {clip.tagline}
                  </button>
                ))}
              </div>

              {/* Active Clip Card */}
              {(() => {
                const clip = game.highlights.find((c) => c.id === activeHighlightTab) || game.highlights[0];
                if (!clip) return null;

                const isFumble = clip.category === 'FUMBLE_OF_THE_NIGHT';

                return (
                  <div className="bg-[#10121a] border border-[#26293a] rounded-lg p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <h5 className="font-['Oswald'] text-base font-bold text-white">
                        {clip.title}
                      </h5>
                      <span className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold ${
                        isFumble ? 'bg-red-950 text-red-400 border border-red-700' : 'bg-emerald-950 text-emerald-300 border border-emerald-700'
                      }`}>
                        {clip.category}
                      </span>
                    </div>

                    {clip.promptText && (
                      <div className="text-xs text-gray-400 bg-[#161823] p-2.5 rounded border border-[#222432]">
                        <span className="font-mono text-gray-500 uppercase text-[10px] block mb-1">
                          Coach Prompt / Game Situation:
                        </span>
                        {clip.promptText}
                      </div>
                    )}

                    {clip.snippetCode && (
                      <div className="rounded-lg overflow-hidden border border-[#2b2e40] bg-[#0c0d12]">
                        <div className="bg-[#161822] px-3 py-1 text-[10px] font-mono text-gray-400 flex items-center justify-between">
                          <span>Execution Code Snapshot</span>
                          <span>SYNTAX HARNESS</span>
                        </div>
                        <pre className="p-3 text-xs font-mono text-emerald-300 overflow-x-auto leading-relaxed">
                          <code>{clip.snippetCode}</code>
                        </pre>
                      </div>
                    )}

                    <div className="text-xs text-amber-200/90 italic bg-amber-950/20 border-l-2 border-amber-500 pl-3 py-1.5">
                      {clip.commentary}
                    </div>
                  </div>
                );
              })()}
            </div>
          )}
        </div>

        {/* Right Column: Press Conference Quotes & Contract Cap Specs */}
        <div className="space-y-6">
          {/* Boomer "Overclock" Hayes Anchor Commentary Card */}
          {game.boomerDesk && (
            <div className="bg-gradient-to-r from-red-950/40 via-[#181a26] to-[#12141c] border-2 border-red-600/70 rounded-xl p-5 shadow-xl space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-[#2d3044]">
                <div className="flex items-center space-x-2">
                  <Flame className="w-4 h-4 text-red-500 animate-pulse" />
                  <span className="font-['Oswald'] text-sm font-bold text-white uppercase tracking-wider">
                    BOOMER HAYES&apos; ANCHOR DESK TAKE
                  </span>
                </div>
                <div className="flex items-center space-x-2">
                  <button
                    type="button"
                    onClick={() => boomerVoice.speak(game.boomerDesk!.body, { speaker: 'Boomer "Overclock" Hayes' })}
                    className="bg-[#CC0000] hover:bg-red-700 text-white font-['Oswald'] text-[11px] uppercase font-bold tracking-wider px-2.5 py-1 rounded flex items-center space-x-1 shadow"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>Listen 🎙️</span>
                  </button>
                  <span className="text-[10px] font-mono bg-red-900/60 text-red-200 px-2 py-0.5 rounded border border-red-500/30">
                    ON AIR
                  </span>
                </div>
              </div>

              <div className="text-xs font-['Oswald'] font-bold text-amber-400 uppercase tracking-wide flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span>&quot;{game.boomerDesk.catchphrase}&quot;</span>
              </div>

              <p className="text-xs text-gray-200 font-sans leading-relaxed">
                {game.boomerDesk.body}
              </p>

              {game.boomerDesk.keysToTheGame && game.boomerDesk.keysToTheGame.length > 0 && (
                <div className="pt-2 border-t border-[#262838] space-y-1">
                  <span className="text-[10px] font-mono text-gray-400 uppercase font-bold block">
                    Boomer&apos;s Keys to the Match:
                  </span>
                  {game.boomerDesk.keysToTheGame.map((key, kIdx) => (
                    <div key={kIdx} className="text-[11px] text-gray-300 flex items-start gap-1.5">
                      <span className="text-red-400 font-bold">•</span>
                      <span>{key}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Post-Game Press Conference with Actual Leader Quotes */}
          {game.pressQuotes && game.pressQuotes.length > 0 && (
            <div className="bg-[#14161f] border border-[#252838] rounded-xl p-5 shadow-lg space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-[#242738]">
                <div className="flex items-center space-x-2 text-red-400">
                  <MessageSquare className="w-4 h-4" />
                  <h4 className="font-['Oswald'] text-base font-bold text-white uppercase tracking-wider">
                    Post-Game Press Conference Quotes
                  </h4>
                </div>
                <span className="text-[10px] font-mono text-emerald-400">
                  VERIFIED STATEMENTS
                </span>
              </div>

              <div className="space-y-4">
                {game.pressQuotes.map((quote, idx) => (
                  <div key={idx} className="bg-[#10121a] border border-[#222534] p-3.5 rounded-lg space-y-2.5">
                    <div className="flex items-center justify-between text-xs">
                      <div>
                        <span className="font-bold text-white block">{quote.speaker}</span>
                        <span className="text-gray-400 text-[11px]">{quote.role}, {quote.org}</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        {quote.realSourceUrl && (
                          <a
                            href={quote.realSourceUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="text-[10px] font-mono text-gray-400 hover:text-white flex items-center gap-1"
                          >
                            <span>Source</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                        <span className={`text-[10px] font-mono px-2 py-0.5 rounded ${
                          quote.tone === 'Confident' ? 'bg-emerald-950 text-emerald-300' : 'bg-red-950 text-red-300'
                        }`}>
                          {quote.tone}
                        </span>
                      </div>
                    </div>

                    <blockquote className="text-xs text-gray-200 italic border-l-2 border-red-600 pl-2.5 py-0.5 bg-red-950/10">
                      &quot;{quote.quote}&quot;
                    </blockquote>

                    {quote.boomerTake && (
                      <div className="mt-2 bg-[#171924] border border-amber-500/30 rounded p-2.5 text-[11px] text-amber-200 font-sans leading-relaxed space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="font-['Oswald'] font-bold text-amber-400 uppercase tracking-wide">
                            🎙️ Boomer Hayes Take:
                          </span>
                          <button
                            type="button"
                            onClick={() => boomerVoice.speak(quote.boomerTake!, { speaker: 'Boomer "Overclock" Hayes' })}
                            className="text-[10px] text-red-400 hover:text-white flex items-center gap-1 font-mono"
                          >
                            <Volume2 className="w-3 h-3" />
                            <span>Listen</span>
                          </button>
                        </div>
                        <p>{quote.boomerTake}</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Franchise Contract & Specs Sheet */}
          <div className="bg-[#14161f] border border-[#252838] rounded-xl p-5 shadow-lg space-y-3 font-mono text-xs">
            <div className="text-[11px] font-mono uppercase text-gray-400 pb-2 border-b border-[#222432] font-bold">
              FRANCHISE SALARY CAP & SPECS
            </div>

            <div className="space-y-3">
              <div className="bg-[#10121a] p-3 rounded-lg border border-[#202230]">
                <div className="font-['Oswald'] font-bold text-white text-sm mb-1">{game.team1.name}</div>
                <div className="text-gray-400 space-y-1 text-[11px]">
                  <div className="flex justify-between">
                    <span>Context Wingspan:</span>
                    <span className="text-gray-200">{game.team1.contextWindow || '128k'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Input Cap Hit:</span>
                    <span className="text-emerald-400">${game.team1.pricePerMIn ?? '3.00'} / 1M</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Output Cap Hit:</span>
                    <span className="text-emerald-400">${game.team1.pricePerMOut ?? '15.00'} / 1M</span>
                  </div>
                </div>
              </div>

              <div className="bg-[#10121a] p-3 rounded-lg border border-[#202230]">
                <div className="font-['Oswald'] font-bold text-white text-sm mb-1">{game.team2.name}</div>
                <div className="text-gray-400 space-y-1 text-[11px]">
                  <div className="flex justify-between">
                    <span>Context Wingspan:</span>
                    <span className="text-gray-200">{game.team2.contextWindow || '128k'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Input Cap Hit:</span>
                    <span className="text-emerald-400">${game.team2.pricePerMIn ?? '2.50'} / 1M</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Output Cap Hit:</span>
                    <span className="text-emerald-400">${game.team2.pricePerMOut ?? '10.00'} / 1M</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
