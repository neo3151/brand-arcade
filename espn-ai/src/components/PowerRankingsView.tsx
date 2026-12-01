import { useState } from 'react';
import type { PowerRankEntry, ModelPlayer } from '../types';
import { getModelLogo } from '../data/modelLogos';
import { Trophy, TrendingUp, TrendingDown, Minus, Award, Star, Share2, Check, ChevronRight } from 'lucide-react';

interface PowerRankingsViewProps {
  rankings: PowerRankEntry[];
  onSelectModel?: (model: ModelPlayer) => void;
}

export const PowerRankingsView = ({
  rankings,
  onSelectModel,
}: PowerRankingsViewProps) => {
  const [copiedRanking, setCopiedRanking] = useState(false);

  const handleCopyRankings = () => {
    let text = `🏆 AISPN OFFICIAL POWER RANKINGS — SEASON STANDINGS\n\n`;
    rankings.forEach((r) => {
      const trendSymbol = r.trend === 'UP' ? '▲' : r.trend === 'DOWN' ? '▼' : '▬';
      text += `#${r.rank} (${trendSymbol}${Math.abs(r.rank - r.previousRank)}) ${r.model.name} [${r.model.org}] — Rec: ${r.record} | Arena Elo: ${r.elo}\n`;
      text += `   Analyst Take: "${r.analystTake}"\n\n`;
    });
    text += `Full power poll breakdown on AISPN.com`;

    navigator.clipboard.writeText(text);
    setCopiedRanking(true);
    setTimeout(() => setCopiedRanking(false), 2000);
  };

  return (
    <div className="space-y-8">
      {/* Power Rankings Big Banner */}
      <div className="bg-gradient-to-r from-[#171a24] via-[#1f1e29] to-[#12141c] border border-[#2b2e3e] rounded-xl p-6 sm:p-8 shadow-2xl relative overflow-hidden">
        <div className="absolute -right-10 -bottom-10 w-72 h-72 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-wrap items-center justify-between gap-4 mb-3">
          <div className="flex items-center space-x-2">
            <span className="bg-[#CC0000] text-white text-xs font-['Oswald'] font-bold tracking-wider px-3 py-1 rounded uppercase">
              WEEKLY POWER POLL
            </span>
            <span className="text-xs font-mono text-gray-400">
              VOTED BY AISPN ANALYST BOARD
            </span>
          </div>

          <button
            onClick={handleCopyRankings}
            className="bg-[#212433] hover:bg-[#2c3044] border border-[#34394f] text-gray-200 text-xs font-semibold px-3.5 py-1.5 rounded-md flex items-center space-x-1.5 transition"
          >
            {copiedRanking ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-emerald-400">Copied to Clipboard</span>
              </>
            ) : (
              <>
                <Share2 className="w-3.5 h-3.5" />
                <span>Share Power Rankings</span>
              </>
            )}
          </button>
        </div>

        <h1 className="text-3xl sm:text-4xl font-extrabold text-white font-['Oswald'] tracking-wide mb-2">
          THE AISPN MODEL POWER RANKINGS
        </h1>
        <p className="text-gray-300 text-sm max-w-3xl leading-relaxed">
          Who holds the championship belt in frontier reasoning, coding stamina, and cost efficiency?
          Our expert analyst panel ranks the top contenders across LMSYS Arena matches and verified benchmark playoffs.
        </p>

        {/* Season Award Leaders */}
        <div className="mt-6 pt-5 border-t border-[#2c2f40] grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-[#12141c] border border-amber-500/30 p-3 rounded-lg flex items-center space-x-3">
            <div className="w-9 h-9 rounded bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0">
              <Trophy className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[10px] font-mono text-amber-400 uppercase font-bold">MVP FRONTRUNNER</div>
              <div className="font-['Oswald'] text-sm font-bold text-white">Claude 3.5 Sonnet</div>
              <div className="text-[11px] text-gray-400 font-mono">SWE-bench Triple Double</div>
            </div>
          </div>

          <div className="bg-[#12141c] border border-blue-500/30 p-3 rounded-lg flex items-center space-x-3">
            <div className="w-9 h-9 rounded bg-blue-500/20 text-blue-400 flex items-center justify-center shrink-0">
              <Star className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[10px] font-mono text-blue-400 uppercase font-bold">CINDERELLA / VALUE MVP</div>
              <div className="font-['Oswald'] text-sm font-bold text-white">DeepSeek V3</div>
              <div className="text-[11px] text-gray-400 font-mono">$0.14 / 1M Salary Cap Wonder</div>
            </div>
          </div>

          <div className="bg-[#12141c] border border-purple-500/30 p-3 rounded-lg flex items-center space-x-3">
            <div className="w-9 h-9 rounded bg-purple-500/20 text-purple-400 flex items-center justify-center shrink-0">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[10px] font-mono text-purple-400 uppercase font-bold">SIXTH MAN OF THE YEAR</div>
              <div className="font-['Oswald'] text-sm font-bold text-white">Qwen 2.5 Coder 32B</div>
              <div className="text-[11px] text-gray-400 font-mono">Punches above 32B Weight Class</div>
            </div>
          </div>
        </div>
      </div>

      {/* Rankings List */}
      <div className="space-y-4">
        {rankings.map((entry) => {
          const rankDiff = entry.rank - entry.previousRank;

          return (
            <div
              key={entry.model.id}
              onClick={() => onSelectModel?.(entry.model)}
              className="bg-[#141620] hover:bg-[#181b27] border border-[#262837] hover:border-amber-500/60 rounded-xl p-5 transition-all shadow-md group cursor-pointer"
            >
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                {/* Col 1: Rank & Movement */}
                <div className="md:col-span-2 flex items-center space-x-4">
                  <div className="font-['Oswald'] text-4xl sm:text-5xl font-black text-white w-14 text-center">
                    #{entry.rank}
                  </div>

                  <div className="flex flex-col items-center">
                    {entry.trend === 'UP' ? (
                      <div className="flex items-center text-emerald-400 font-mono text-xs font-bold">
                        <TrendingUp className="w-4 h-4 mr-0.5" />
                        <span>▲{Math.abs(rankDiff)}</span>
                      </div>
                    ) : entry.trend === 'DOWN' ? (
                      <div className="flex items-center text-red-400 font-mono text-xs font-bold">
                        <TrendingDown className="w-4 h-4 mr-0.5" />
                        <span>▼{Math.abs(rankDiff)}</span>
                      </div>
                    ) : (
                      <div className="flex items-center text-gray-500 font-mono text-xs">
                        <Minus className="w-4 h-4 mr-0.5" />
                        <span>—</span>
                      </div>
                    )}
                    <span className="text-[10px] text-gray-500 font-mono uppercase mt-0.5">
                      Prev: #{entry.previousRank}
                    </span>
                  </div>
                </div>

                {/* Col 2: Model & Org */}
                <div className="md:col-span-4">
                  <div className="flex items-center space-x-2.5">
                    <img
                      src={entry.model.avatarUrl || getModelLogo(entry.model.id)}
                      alt={entry.model.name}
                      className="w-6 h-6 rounded object-contain shrink-0 shadow"
                    />
                    <h3 className="font-['Oswald'] text-xl font-bold text-white group-hover:text-amber-400 transition">
                      {entry.model.name}
                    </h3>
                  </div>

                  <div className="text-xs text-gray-400 font-mono mt-1 flex flex-wrap gap-2">
                    <span className="text-gray-300 font-bold">{entry.model.org}</span>
                    <span>•</span>
                    <span>{entry.model.parameters || 'Dense Model'}</span>
                    <span>•</span>
                    <span className="text-emerald-400 font-bold">Arena Elo: {entry.elo}</span>
                  </div>
                </div>

                {/* Col 3: Key Win / Record */}
                <div className="md:col-span-2 border-l border-[#222432] pl-4">
                  <div className="text-[10px] font-mono text-gray-500 uppercase">Season Record</div>
                  <div className="font-['Oswald'] text-base font-bold text-white">{entry.record}</div>
                  <div className="text-[11px] font-mono text-amber-400 truncate mt-0.5">
                    {entry.keyWin}
                  </div>
                </div>

                {/* Col 4: Analyst Take */}
                <div className="md:col-span-4 border-l border-[#222432] pl-4 flex flex-col justify-between">
                  <div>
                    <div className="text-[10px] font-mono text-gray-500 uppercase mb-1">
                      Analyst Scouting Report
                    </div>
                    <p className="text-xs text-gray-300 italic leading-relaxed">
                      &quot;{entry.analystTake}&quot;
                    </p>
                  </div>
                  <div className="mt-2 text-right">
                    <span className="text-amber-400 font-mono text-[11px] font-bold group-hover:translate-x-1 inline-flex items-center transition-transform">
                      Pull 3D Card <ChevronRight className="w-3.5 h-3.5 ml-0.5" />
                    </span>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
