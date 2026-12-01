import { Radio, Search, PenLine } from 'lucide-react';

interface HeaderProps {
  currentTab: 'home' | 'live' | 'boxscores' | 'rankings' | 'brackets' | 'matchup' | 'equalizer' | 'highlights' | 'publisher' | 'frontoffice' | 'combine' | 'boomer' | 'newsroom' | 'statcards';
  setCurrentTab: (tab: 'home' | 'live' | 'boxscores' | 'rankings' | 'brackets' | 'matchup' | 'equalizer' | 'highlights' | 'publisher' | 'frontoffice' | 'combine' | 'boomer' | 'newsroom' | 'statcards') => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  onOpenPublisher: () => void;
  liveGamesCount: number;
}

type Tab = HeaderProps['currentTab'];

const NAV_SECTIONS: { tab: Tab; label: string }[] = [
  { tab: 'home', label: 'Front Page' },
  { tab: 'boxscores', label: 'Scores & Recaps' },
  { tab: 'live', label: 'Live Blogs' },
  { tab: 'brackets', label: 'Playoffs' },
  { tab: 'matchup', label: 'Matchup Arena' },
  { tab: 'equalizer', label: '⚡ Equalizer' },
  { tab: 'highlights', label: '🎬 Highlights' },
  { tab: 'boomer', label: "Boomer's Desk" },
  { tab: 'combine', label: 'Combine' },
  { tab: 'statcards', label: 'Stat Cards' },
  { tab: 'newsroom', label: 'Newsroom' },
  { tab: 'frontoffice', label: 'GM Desk' },
  { tab: 'publisher', label: 'Publishing' },
];

export const Header = ({
  currentTab,
  setCurrentTab,
  searchQuery,
  setSearchQuery,
  onOpenPublisher,
  liveGamesCount,
}: HeaderProps) => {
  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <header className="sticky top-0 z-40 bg-[#0a0a0e]/90 backdrop-blur-md border-b border-white/[0.08]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Masthead Row */}
        <div className="flex items-center justify-between h-[60px]">
          {/* Wordmark */}
          <div
            className="flex items-center space-x-4 cursor-pointer shrink-0"
            onClick={() => setCurrentTab('home')}
          >
            <span className="font-editorial text-[26px] font-black text-white tracking-tight leading-none">
              AI<span className="text-[#CC0000]">SPN</span>
            </span>
            <div className="hidden md:flex flex-col leading-none border-l border-white/10 pl-4">
              <span className="kicker !text-zinc-400">Model GameDay</span>
              <span className="text-[9px] font-mono text-zinc-600 tracking-[0.15em] uppercase mt-0.5">
                The Worldwide Leader in AI Sports
              </span>
            </div>
          </div>

          {/* Center: Date + Live Badge */}
          <div className="hidden lg:flex items-center space-x-4">
            <span className="kicker">{today}</span>
            {liveGamesCount > 0 && (
              <button
                onClick={() => setCurrentTab('live')}
                className="flex items-center space-x-1.5 text-[10px] font-mono uppercase tracking-[0.18em] text-red-400 hover:text-red-300 transition"
              >
                <span className="relative flex h-1.5 w-1.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-500 opacity-75" />
                  <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-red-500" />
                </span>
                <Radio className="w-3 h-3" />
                <span>{liveGamesCount} On Air</span>
              </button>
            )}
          </div>

          {/* Right: Search + Publish */}
          <div className="flex items-center space-x-5">
            <div className="hidden md:block relative w-52 group">
              <Search className="absolute left-0 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-500 group-focus-within:text-zinc-300 transition" />
              <input
                type="text"
                placeholder="Search models, benchmarks…"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-transparent border-b border-white/10 focus:border-white/30 pl-6 pr-6 py-1.5 text-xs text-zinc-200 placeholder-zinc-600 focus:outline-none transition"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-0 top-1/2 -translate-y-1/2 text-xs text-zinc-600 hover:text-zinc-300"
                >
                  ✕
                </button>
              )}
            </div>

            <button
              onClick={onOpenPublisher}
              className="flex items-center space-x-2 text-[11px] font-mono uppercase tracking-[0.15em] text-white bg-[#CC0000] hover:bg-[#e00] px-4 py-2 rounded transition"
            >
              <PenLine className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Cover a Launch</span>
              <span className="sm:hidden">Publish</span>
            </button>
          </div>
        </div>
      </div>

      {/* Section Nav — text only, underline indicator */}
      <nav className="border-t border-white/[0.06]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center overflow-x-auto no-scrollbar">
          {NAV_SECTIONS.map(({ tab, label }) => {
            const isActive = currentTab === tab;
            return (
              <button
                key={tab}
                onClick={() => setCurrentTab(tab)}
                className={`relative px-4 py-3 text-[11px] font-medium uppercase tracking-[0.14em] whitespace-nowrap transition first:pl-0 ${
                  isActive ? 'text-white' : 'text-zinc-500 hover:text-zinc-200'
                }`}
              >
                {label}
                <span
                  className={`absolute bottom-0 left-0 right-0 h-[2px] transition-all ${
                    isActive ? 'bg-[#CC0000] opacity-100' : 'opacity-0'
                  }`}
                />
              </button>
            );
          })}
        </div>
      </nav>
    </header>
  );
};
