import type { Game, PowerRankEntry, ModelPlayer } from '../types';
import { getModelLogo } from '../data/modelLogos';
import { boomerVoice } from '../utils/audioBroadcast';
import { Volume2, ArrowUpRight, ArrowRight } from 'lucide-react';

interface EditorialCenterDeskProps {
  games: Game[];
  powerRankings: PowerRankEntry[];
  onSelectGame: (gameId: string) => void;
  onSelectModelCard: (model: ModelPlayer) => void;
  onNavigateTab: (tab: any) => void;
}

export const EditorialCenterDesk = ({
  games,
  powerRankings,
  onSelectGame,
  onSelectModelCard,
  onNavigateTab,
}: EditorialCenterDeskProps) => {
  const leadStory = games[0];
  const rundown = games.slice(1);
  const topRankings = powerRankings.slice(0, 5);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-x-12">
      {/* ============================================================ */}
      {/* LEAD COLUMN — Front page editorial                            */}
      {/* ============================================================ */}
      <div className="lg:col-span-8 space-y-10">
        {leadStory && (
          <article className="group">
            {/* Kicker */}
            <div className="flex items-baseline justify-between gap-6">
              <div className="kicker !text-[#CC0000] font-bold shrink-0">
                The Lead — {leadStory.league}
              </div>
              <div className="kicker truncate">
                {leadStory.venue} {leadStory.spread ? `· ${leadStory.spread}` : ''}
              </div>
            </div>

            {/* Serif hero headline */}
            <h1
              onClick={() => onSelectGame(leadStory.id)}
              className="font-editorial text-4xl sm:text-[44px] leading-[1.08] font-semibold text-[#f2f2f5] mt-4 cursor-pointer group-hover:text-amber-200/90 transition-colors"
            >
              {leadStory.title}
            </h1>

            {/* Dek */}
            <p className="text-[15px] leading-relaxed text-zinc-400 mt-4 max-w-2xl">
              {leadStory.subtitle}
            </p>

            {/* Elegant scoreline */}
            <div className="flex items-center justify-between mt-8 py-5 border-y border-white/[0.08]">
              {[
                { team: leadStory.team1, score: leadStory.score1 },
                { team: leadStory.team2, score: leadStory.score2 },
              ].map(({ team, score }, i) => (
                <div key={i} className="flex items-center space-x-4">
                  {i === 1 && (
                    <span className="kicker !text-zinc-600 mr-4 hidden sm:inline">
                      {leadStory.status === 'LIVE' ? 'LIVE' : 'FINAL'}
                    </span>
                  )}
                  <button
                    onClick={() => onSelectModelCard(team)}
                    className="flex items-center space-x-3 hover:opacity-80 transition"
                  >
                    <img
                      src={team.avatarUrl || getModelLogo(team.id)}
                      alt=""
                      className="w-9 h-9 rounded-md object-contain"
                    />
                    <span className="text-left">
                      <span className="block text-sm font-semibold text-white">{team.name}</span>
                      <span className="block text-[10px] font-mono uppercase tracking-[0.15em] text-zinc-500">
                        {team.org}
                      </span>
                    </span>
                  </button>
                  <span
                    className={`font-['Oswald'] text-4xl font-semibold ${
                      (i === 0 ? leadStory.score1 > leadStory.score2 : leadStory.score2 > leadStory.score1)
                        ? 'text-white'
                        : 'text-zinc-600'
                    }`}
                  >
                    {score}
                  </span>
                </div>
              ))}
            </div>

            {/* Pull quote + meta row */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mt-6">
              {leadStory.boomerDesk && (
                <blockquote className="border-l-2 border-[#CC0000] pl-4 max-w-xl">
                  <p className="font-editorial text-[15px] italic text-zinc-300 leading-relaxed">
                    &ldquo;{leadStory.boomerDesk.catchphrase}&rdquo;
                  </p>
                  <footer className="flex items-center space-x-3 mt-2">
                    <cite className="kicker !text-zinc-500 not-italic">
                      — Boomer &ldquo;Overclock&rdquo; Hayes
                    </cite>
                    <button
                      type="button"
                      onClick={() => boomerVoice.speak(leadStory.boomerDesk!.body)}
                      className="text-zinc-500 hover:text-amber-400 transition"
                      title="Listen to Boomer's call"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                    </button>
                  </footer>
                </blockquote>
              )}

              <button
                onClick={() => onSelectGame(leadStory.id)}
                className="shrink-0 inline-flex items-center space-x-2 text-[11px] font-mono uppercase tracking-[0.15em] text-white border-b-2 border-[#CC0000] pb-1 hover:text-amber-300 hover:border-amber-400 transition"
              >
                <span>Full box score</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </article>
        )}

        {/* The Rundown — hairline-divided story list */}
        <section>
          <div className="flex items-baseline justify-between pb-3 border-b border-white/[0.12]">
            <h2 className="font-editorial text-xl font-semibold text-white">The Rundown</h2>
            <span className="kicker">{rundown.length} games on the slate</span>
          </div>

          <div className="divide-y divide-white/[0.07]">
            {rundown.map((game) => {
              const t1 = game.score1 > game.score2;
              const t2 = game.score2 > game.score1;
              const isLive = game.status === 'LIVE';

              return (
                <article
                  key={game.id}
                  onClick={() => onSelectGame(game.id)}
                  className="py-5 flex items-start justify-between gap-6 cursor-pointer group"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center space-x-3">
                      <span className="kicker">{game.league}</span>
                      {isLive ? (
                        <span className="text-[9px] font-mono uppercase tracking-[0.15em] text-emerald-400 flex items-center gap-1.5">
                          <span className="w-1 h-1 rounded-full bg-emerald-400 animate-pulse" />
                          Live
                        </span>
                      ) : (
                        <span className="text-[9px] font-mono uppercase tracking-[0.15em] text-zinc-600">
                          Final
                        </span>
                      )}
                    </div>
                    <h3 className="font-editorial text-lg font-medium text-zinc-100 mt-2 leading-snug group-hover:text-amber-200/90 transition-colors">
                      {game.title}
                    </h3>
                    <p className="text-[11px] font-mono text-zinc-600 mt-1.5">{game.venue}</p>
                  </div>

                  {/* Compact score column */}
                  <div className="shrink-0 w-44 hidden sm:block">
                    {[
                      { team: game.team1, score: game.score1, won: t1 },
                      { team: game.team2, score: game.score2, won: t2 },
                    ].map(({ team, score, won }, i) => (
                      <div key={i} className="flex items-center justify-between py-1.5">
                        <div className="flex items-center space-x-2 min-w-0">
                          <img
                            src={team.avatarUrl || getModelLogo(team.id)}
                            alt=""
                            className="w-4 h-4 rounded-sm object-contain shrink-0"
                          />
                          <span
                            className={`text-xs truncate ${won ? 'text-white font-semibold' : 'text-zinc-500'}`}
                          >
                            {team.name}
                          </span>
                        </div>
                        <span
                          className={`font-['Oswald'] text-sm ml-3 ${
                            won ? 'text-amber-400' : 'text-zinc-600'
                          }`}
                        >
                          {score}
                        </span>
                      </div>
                    ))}
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </div>

      {/* ============================================================ */}
      {/* RIGHT RAIL — hairline power poll, Boomer pull-quote, promo    */}
      {/* ============================================================ */}
      <aside className="lg:col-span-4 lg:border-l lg:border-white/[0.08] lg:pl-10 mt-12 lg:mt-0 space-y-10">
        {/* Power Poll */}
        <section>
          <div className="flex items-baseline justify-between pb-3 border-b border-white/[0.12]">
            <h2 className="font-editorial text-xl font-semibold text-white">Power Poll</h2>
            <button
              onClick={() => onNavigateTab('brackets')}
              className="kicker hover:text-white transition flex items-center gap-1"
            >
              All rankings <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          <ol className="divide-y divide-white/[0.07]">
            {topRankings.map((r) => (
              <li key={r.model.id}>
                <button
                  onClick={() => onSelectModelCard(r.model)}
                  className="w-full flex items-center justify-between py-3.5 group text-left"
                >
                  <div className="flex items-center space-x-3 min-w-0">
                    <span className="font-editorial text-lg text-zinc-600 w-5 text-right shrink-0">
                      {r.rank}
                    </span>
                    <img
                      src={r.model.avatarUrl || getModelLogo(r.model.id)}
                      alt=""
                      className="w-5 h-5 rounded-sm object-contain shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-zinc-100 truncate group-hover:text-amber-200/90 transition-colors">
                        {r.model.name}
                      </div>
                      <div className="text-[10px] font-mono text-zinc-600">{r.model.org}</div>
                    </div>
                  </div>
                  <div className="text-right shrink-0 ml-3">
                    <div className="text-xs font-mono text-zinc-300">{r.record}</div>
                    <div className="text-[10px] font-mono text-emerald-500/80">{r.elo}</div>
                  </div>
                </button>
              </li>
            ))}
          </ol>
          <p className="text-[10px] font-mono text-zinc-700 mt-3">
            Tap a model for its Topps card
          </p>
        </section>

        {/* Boomer pull-quote block */}
        <section>
          <div className="flex items-baseline justify-between pb-3 border-b border-white/[0.12]">
            <h2 className="font-editorial text-xl font-semibold text-white">The Anchor</h2>
            <button
              onClick={() => onNavigateTab('boomer')}
              className="kicker hover:text-white transition flex items-center gap-1"
            >
              Full desk <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          <blockquote className="mt-5">
            <p className="font-editorial text-lg italic leading-relaxed text-zinc-200">
              &ldquo;Can&apos;t guard him on the perimeter, can&apos;t guard him in the event loop!
              When Claude 3.5 Sonnet drops 49% on SWE-bench, that is pure MVP basketball!&rdquo;
            </p>
            <footer className="flex items-center space-x-3 mt-4">
              <img
                src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&auto=format&fit=crop&q=80"
                alt="Boomer Hayes"
                className="w-9 h-9 rounded-full object-cover grayscale-[30%]"
              />
              <div className="leading-tight">
                <div className="text-xs font-semibold text-zinc-200">
                  Boomer &ldquo;Overclock&rdquo; Hayes
                </div>
                <div className="text-[10px] font-mono text-zinc-600 uppercase tracking-[0.15em]">
                  Lead Anchor, AISPN
                </div>
              </div>
              <button
                onClick={() =>
                  boomerVoice.speak(
                    "Can't guard him on the perimeter, can't guard him in the event loop! When Claude 3.5 Sonnet drops 49 percent on SWE-bench, that is prime championship basketball! Boo-yah!"
                  )
                }
                className="ml-auto text-zinc-500 hover:text-amber-400 transition"
                title="Hear the call"
              >
                <Volume2 className="w-4 h-4" />
              </button>
            </footer>
          </blockquote>
        </section>

        {/* Playoffs promo — minimal text block */}
        <section>
          <button
            onClick={() => onNavigateTab('brackets')}
            className="w-full text-left py-5 border-y border-amber-400/20 group"
          >
            <div className="kicker !text-amber-500/80">Postseason</div>
            <div className="flex items-center justify-between mt-2">
              <h3 className="font-editorial text-lg font-semibold text-white group-hover:text-amber-200/90 transition-colors">
                8-Team Championship Playoffs
              </h3>
              <ArrowRight className="w-4 h-4 text-amber-400 group-hover:translate-x-1 transition-transform shrink-0" />
            </div>
            <p className="text-xs text-zinc-500 mt-1.5">
              Single-elimination bracket · records, seeds &amp; trading cards
            </p>
          </button>
        </section>
      </aside>
    </div>
  );
};
