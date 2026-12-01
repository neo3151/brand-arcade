import type { TickerItem } from '../types';
import { Activity } from 'lucide-react';

interface TickerProps {
  items: TickerItem[];
  onSelectGame: (gameId: string) => void;
}

export const Ticker = ({ items, onSelectGame }: TickerProps) => {
  return (
    <div className="bg-[#08090d] border-b border-[#1b1c24] text-xs text-gray-300 overflow-hidden select-none">
      <div className="flex items-center">
        {/* Ticker Lead Tag */}
        <div className="bg-[#CC0000] text-white px-3 py-1.5 flex items-center gap-1.5 font-['Oswald'] tracking-wider text-xs font-bold uppercase shrink-0 z-10 shadow-lg">
          <Activity className="w-3.5 h-3.5 animate-pulse" />
          <span>SCORES & TICKER</span>
        </div>

        {/* Scrolling items */}
        <div className="overflow-hidden relative flex-1">
          <div className="animate-marquee flex items-center py-1">
            {/* Duplicated for seamless loop */}
            {[...items, ...items].map((item, idx) => (
              <div
                key={`${item.id}-${idx}`}
                onClick={() => item.linkGameId && onSelectGame(item.linkGameId)}
                className={`inline-flex items-center space-x-2 mx-6 text-xs whitespace-nowrap cursor-pointer transition ${
                  item.linkGameId ? 'hover:text-red-400' : ''
                }`}
              >
                <span
                  className={`px-1.5 py-0.5 rounded text-[10px] font-['Oswald'] font-bold tracking-wide uppercase ${
                    item.tag === 'LIVE'
                      ? 'bg-emerald-950 text-emerald-400 border border-emerald-600/40 animate-pulse'
                      : item.tag === 'FINAL'
                      ? 'bg-blue-950 text-blue-300 border border-blue-600/40'
                      : item.tag === 'BREAKING'
                      ? 'bg-red-950 text-red-300 border border-red-600/40'
                      : 'bg-amber-950 text-amber-300 border border-amber-600/40'
                  }`}
                >
                  {item.tag}
                </span>

                <span className="font-semibold text-gray-200">{item.headline}</span>

                {item.subhead && (
                  <span className="text-gray-400 text-[11px] font-mono">
                    [{item.subhead}]
                  </span>
                )}

                <span className="text-gray-600 px-2">•</span>
              </div>
            ))}
          </div>
        </div>

        {/* Right audio / status badge */}
        <div className="hidden sm:flex items-center px-3 py-1.5 bg-[#12131a] text-gray-400 text-[11px] font-mono border-l border-[#1e202b] shrink-0">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mr-2"></span>
          <span>GPU CLUSTER SYNC: ACTIVE</span>
        </div>
      </div>
    </div>
  );
};
