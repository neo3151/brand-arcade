import type { Game } from '../types';
import { getModelLogo } from '../data/modelLogos';
import { ChevronRight } from 'lucide-react';

interface ScoreboardBannerProps {
  games: Game[];
  selectedGameId: string | null;
  onSelectGame: (gameId: string) => void;
}

export const ScoreboardBanner = ({
  games,
  selectedGameId,
  onSelectGame,
}: ScoreboardBannerProps) => {
  return (
    <div className="bg-[#11131a] border-b border-[#202330] py-2 px-4 shadow-inner">
      <div className="max-w-7xl mx-auto flex items-center">
        {/* Left Label */}
        <div className="hidden lg:flex flex-col justify-center pr-4 border-r border-[#252838] mr-3 shrink-0">
          <span className="text-[10px] font-mono text-gray-500 uppercase tracking-wider">
            SCORES TODAY
          </span>
          <span className="font-['Oswald'] text-sm font-bold text-gray-200">
            MODEL ARENA
          </span>
        </div>

        {/* Horizontal Games Carousel */}
        <div className="flex space-x-3 overflow-x-auto no-scrollbar py-1 flex-1">
          {games.map((game) => {
            const isSelected = selectedGameId === game.id;
            const team1Won = game.status === 'FINAL' && game.score1 > game.score2;
            const team2Won = game.status === 'FINAL' && game.score2 > game.score1;

            return (
              <div
                key={game.id}
                onClick={() => onSelectGame(game.id)}
                className={`min-w-[240px] max-w-[280px] bg-[#171924] hover:bg-[#1e202e] border rounded-lg p-2.5 cursor-pointer transition-all duration-150 select-none ${
                  isSelected
                    ? 'border-[#CC0000] ring-1 ring-red-500/50 shadow-md shadow-red-950/40 bg-[#1c1a24]'
                    : 'border-[#252837] hover:border-gray-500'
                }`}
              >
                {/* Header line: League & Status */}
                <div className="flex items-center justify-between text-[10px] pb-1.5 border-b border-[#242636] mb-1.5">
                  <span className="font-mono text-gray-400 uppercase tracking-tight truncate max-w-[130px]">
                    {game.league}
                  </span>
                  {game.status === 'LIVE' ? (
                    <span className="inline-flex items-center gap-1 text-emerald-400 font-['Oswald'] font-bold tracking-wider px-1.5 py-0.2 rounded bg-emerald-950/80 border border-emerald-500/30 animate-pulse">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                      LIVE
                    </span>
                  ) : game.status === 'FINAL' ? (
                    <span className="font-['Oswald'] text-gray-400 font-bold tracking-wider">
                      FINAL
                    </span>
                  ) : (
                    <span className="font-['Oswald'] text-amber-400 font-bold tracking-wider">
                      UPCOMING
                    </span>
                  )}
                </div>

                {/* Team 1 Row */}
                <div className="flex items-center justify-between py-1">
                  <div className="flex items-center space-x-1.5 truncate">
                    <img
                      src={game.team1.avatarUrl || getModelLogo(game.team1.id || game.team1.name)}
                      alt=""
                      className="w-3.5 h-3.5 rounded object-contain shrink-0"
                    />
                    <span
                      className={`text-xs truncate ${
                        team1Won ? 'font-bold text-white' : 'text-gray-300'
                      }`}
                    >
                      {game.team1.name}
                    </span>
                  </div>
                  <span
                    className={`font-['Oswald'] text-sm tracking-wide ml-2 ${
                      team1Won ? 'font-bold text-white' : 'text-gray-400'
                    }`}
                  >
                    {game.score1}
                  </span>
                </div>

                {/* Team 2 Row */}
                <div className="flex items-center justify-between py-1">
                  <div className="flex items-center space-x-1.5 truncate">
                    <img
                      src={game.team2.avatarUrl || getModelLogo(game.team2.id || game.team2.name)}
                      alt=""
                      className="w-3.5 h-3.5 rounded object-contain shrink-0"
                    />
                    <span
                      className={`text-xs truncate ${
                        team2Won ? 'font-bold text-white' : 'text-gray-300'
                      }`}
                    >
                      {game.team2.name}
                    </span>
                  </div>
                  <span
                    className={`font-['Oswald'] text-sm tracking-wide ml-2 ${
                      team2Won ? 'font-bold text-white' : 'text-gray-400'
                    }`}
                  >
                    {game.score2}
                  </span>
                </div>

                {/* Footer footer spread / quick note */}
                <div className="mt-1.5 pt-1.5 border-t border-[#222433] flex items-center justify-between text-[10px] text-gray-400 font-mono">
                  <span className="truncate max-w-[170px] text-gray-500">
                    {game.spread || game.venue}
                  </span>
                  <span className="text-red-400 hover:text-red-300 font-sans flex items-center font-bold">
                    View <ChevronRight className="w-3 h-3 inline" />
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
