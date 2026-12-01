import { useState } from 'react';
import type { Game, TickerItem } from '../types';
import { getModelLogo } from '../data/modelLogos';
import { sfx } from '../utils/audioBroadcast';
import { SlidersHorizontal, Volume2, VolumeX } from 'lucide-react';

interface ScoresAndWireBarProps {
  games: Game[];
  selectedGameId: string | null;
  onSelectGame: (gameId: string) => void;
  tickerItems: TickerItem[];
  onOpenVoiceStudio: () => void;
}

export const ScoresAndWireBar = ({
  games,
  selectedGameId,
  onSelectGame,
  tickerItems,
  onOpenVoiceStudio,
}: ScoresAndWireBarProps) => {
  const [activeView, setActiveView] = useState<'scores' | 'ticker'>('scores');
  const [isMuted, setIsMuted] = useState(sfx.getIsMuted());

  const toggleMute = () => {
    const next = !isMuted;
    sfx.setMuted(next);
    setIsMuted(next);
  };

  return (
    <div className="bg-[#0a0a0e] border-b border-white/[0.08]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center h-9">
        {/* Left: Scores / Wire switch */}
        <div className="flex items-center shrink-0 pr-4 border-r border-white/[0.08] h-full">
          {(['scores', 'ticker'] as const).map((view) => (
            <button
              key={view}
              onClick={() => setActiveView(view)}
              className={`text-[10px] font-mono uppercase tracking-[0.18em] px-3 h-full transition ${
                activeView === view
                  ? 'text-white border-b border-[#CC0000]'
                  : 'text-zinc-600 hover:text-zinc-300'
              }`}
            >
              {view === 'scores' ? 'Scores' : 'Wire'}
            </button>
          ))}
        </div>

        {/* Center */}
        <div className="flex-1 overflow-hidden px-4">
          {activeView === 'scores' ? (
            <div className="flex items-center divide-x divide-white/[0.07] overflow-x-auto no-scrollbar">
              {games.slice(0, 6).map((game) => {
                const isSelected = selectedGameId === game.id;
                const t1 = game.score1 > game.score2;
                const t2 = game.score2 > game.score1;

                return (
                  <button
                    key={game.id}
                    onClick={() => onSelectGame(game.id)}
                    className={`flex items-center space-x-2 px-4 h-9 shrink-0 whitespace-nowrap transition ${
                      isSelected ? 'bg-white/[0.04] text-white' : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    {game.status === 'LIVE' ? (
                      <span className="text-[8px] font-mono tracking-[0.15em] text-emerald-400 flex items-center gap-1">
                        <span className="w-1 h-1 rounded-full bg-emerald-400 animate-pulse" />
                        LIVE
                      </span>
                    ) : (
                      <span className="text-[8px] font-mono tracking-[0.15em] text-zinc-600">F</span>
                    )}
                    <img
                      src={game.team1.avatarUrl || getModelLogo(game.team1.id)}
                      alt=""
                      className="w-3.5 h-3.5 rounded-sm object-contain"
                    />
                    <span className={`text-[11px] ${t1 ? 'text-white font-semibold' : 'text-zinc-500'}`}>
                      {game.team1.name.split(' ')[0]}
                    </span>
                    <span className={`font-['Oswald'] text-xs ${t1 ? 'text-amber-400' : 'text-zinc-600'}`}>
                      {game.score1}
                    </span>
                    <span className="text-zinc-700 text-[10px]">·</span>
                    <span className={`font-['Oswald'] text-xs ${t2 ? 'text-amber-400' : 'text-zinc-600'}`}>
                      {game.score2}
                    </span>
                    <span className={`text-[11px] ${t2 ? 'text-white font-semibold' : 'text-zinc-500'}`}>
                      {game.team2.name.split(' ')[0]}
                    </span>
                    <img
                      src={game.team2.avatarUrl || getModelLogo(game.team2.id)}
                      alt=""
                      className="w-3.5 h-3.5 rounded-sm object-contain"
                    />
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="overflow-hidden relative flex-1">
              <div className="animate-marquee flex items-center h-9">
                {[...tickerItems, ...tickerItems].map((item, idx) => (
                  <button
                    key={`${item.id}-${idx}`}
                    onClick={() => item.linkGameId && onSelectGame(item.linkGameId)}
                    className="inline-flex items-center space-x-2.5 mx-6 whitespace-nowrap group"
                  >
                    <span className="text-[9px] font-mono uppercase tracking-[0.15em] text-[#CC0000]">
                      {item.tag}
                    </span>
                    <span className="text-[11px] text-zinc-400 group-hover:text-zinc-100 transition">
                      {item.headline}
                    </span>
                    <span className="text-zinc-800">◆</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right: audio controls as ghost icons */}
        <div className="flex items-center space-x-1 pl-4 border-l border-white/[0.08] shrink-0">
          <button
            onClick={() => sfx.playSportsCenterJingle()}
            className="p-1.5 text-zinc-600 hover:text-amber-400 transition"
            title="Theme Fanfare"
          >
            🎺
          </button>
          <button
            onClick={() => sfx.playCrowdCheer()}
            className="p-1.5 text-zinc-600 hover:text-amber-400 transition hidden md:inline"
            title="Crowd Roar"
          >
            🏟️
          </button>
          <button
            onClick={onOpenVoiceStudio}
            className="p-1.5 text-zinc-600 hover:text-amber-400 transition"
            title="Voice Studio"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={toggleMute}
            className={`p-1.5 transition ${isMuted ? 'text-red-400' : 'text-zinc-600 hover:text-white'}`}
            title={isMuted ? 'Unmute' : 'Mute'}
          >
            {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>
    </div>
  );
};
