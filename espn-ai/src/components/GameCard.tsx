import type { Game } from '../types';
import { getModelLogo } from '../data/modelLogos';
import { Radio, ChevronRight, Award } from 'lucide-react';

interface GameCardProps {
  game: Game;
  onSelectGame: (gameId: string) => void;
}

export const GameCard = ({ game, onSelectGame }: GameCardProps) => {
  const isLive = game.status === 'LIVE';
  const team1Won = game.score1 > game.score2;
  const team2Won = game.score2 > game.score1;

  return (
    <div
      onClick={() => onSelectGame(game.id)}
      className="bg-[#141620] hover:bg-[#191c28] border border-[#262837] hover:border-gray-500 rounded-xl overflow-hidden cursor-pointer transition-all duration-200 shadow-md group flex flex-col justify-between"
    >
      {/* Card Header */}
      <div>
        <div className="bg-[#11131a] px-4 py-2 border-b border-[#212330] flex items-center justify-between text-xs font-mono">
          <span className="text-red-400 font-bold uppercase tracking-wider text-[11px]">
            {game.league}
          </span>

          <div className="flex items-center space-x-2">
            {isLive ? (
              <span className="inline-flex items-center gap-1 text-emerald-400 font-['Oswald'] font-bold tracking-wider px-2 py-0.5 rounded bg-emerald-950/80 border border-emerald-500/30 animate-pulse text-[11px]">
                <Radio className="w-3 h-3 text-emerald-400" />
                LIVE STREAM
              </span>
            ) : (
              <span className="text-gray-400 font-['Oswald'] text-[11px] font-bold">
                FINAL
              </span>
            )}
          </div>
        </div>

        {/* Matchup Banner */}
        <div className="p-4 sm:p-5 border-b border-[#212330]">
          <div className="flex items-center justify-between mb-3">
            {/* Team 1 */}
            <div className="flex items-center space-x-2">
              <img
                src={game.team1.avatarUrl || getModelLogo(game.team1.id || game.team1.name)}
                alt=""
                className="w-5 h-5 rounded object-contain shrink-0 shadow"
              />
              <span className={`font-['Oswald'] text-base font-bold ${
                team1Won && !isLive ? 'text-white' : 'text-gray-300'
              }`}>
                {game.team1.name}
              </span>
            </div>
            <span className={`font-['Oswald'] text-xl font-black ${
              team1Won && !isLive ? 'text-amber-400' : 'text-gray-400'
            }`}>
              {game.score1}
            </span>
          </div>

          <div className="flex items-center justify-between">
            {/* Team 2 */}
            <div className="flex items-center space-x-2">
              <img
                src={game.team2.avatarUrl || getModelLogo(game.team2.id || game.team2.name)}
                alt=""
                className="w-5 h-5 rounded object-contain shrink-0 shadow"
              />
              <span className={`font-['Oswald'] text-base font-bold ${
                team2Won && !isLive ? 'text-white' : 'text-gray-300'
              }`}>
                {game.team2.name}
              </span>
            </div>
            <span className={`font-['Oswald'] text-xl font-black ${
              team2Won && !isLive ? 'text-amber-400' : 'text-gray-400'
            }`}>
              {game.score2}
            </span>
          </div>
        </div>

        {/* Content Preview */}
        <div className="p-4 sm:p-5 space-y-2">
          <h3 className="font-['Oswald'] text-lg font-bold text-white group-hover:text-red-400 transition leading-snug">
            {game.title}
          </h3>
          <p className="text-xs text-gray-400 line-clamp-2 leading-relaxed">
            {game.subtitle}
          </p>
        </div>
      </div>

      {/* Card Footer */}
      <div className="p-4 pt-0">
        {game.mvp && (
          <div className="mb-3 px-3 py-1.5 rounded bg-[#10121b] border border-[#212330] flex items-center justify-between text-[11px] font-mono text-gray-300">
            <span className="flex items-center text-amber-400 font-bold">
              <Award className="w-3.5 h-3.5 mr-1" />
              MVP: {game.mvp.modelName}
            </span>
            <span className="text-gray-500 truncate max-w-[140px]">{game.mvp.statline}</span>
          </div>
        )}

        <div className="pt-3 border-t border-[#202230] flex items-center justify-between text-[11px] text-gray-400 font-mono">
          <span>{game.venue}</span>
          <span className="text-red-400 font-semibold group-hover:translate-x-1 transition-transform flex items-center">
            {isLive ? 'Open Live Thread' : 'Full Box Score'}
            <ChevronRight className="w-3.5 h-3.5 ml-0.5 inline" />
          </span>
        </div>
      </div>
    </div>
  );
};
