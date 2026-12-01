import { useState } from 'react';
import { BOOMER_HAYES_PROFILE, REAL_LEADER_QUOTES, getBoomerCommentary, type BoomerAnchorQuote } from '../data/boomerDesk';
import { boomerVoice } from '../utils/audioBroadcast';
import { Mic, Flame, ExternalLink, Sparkles, Send, Quote, Play, Volume2 } from 'lucide-react';
import confetti from 'canvas-confetti';

interface BoomerAnchorDeskProps {
  onQuoteSelect?: (quote: BoomerAnchorQuote) => void;
}

export const BoomerAnchorDesk = ({
}: BoomerAnchorDeskProps) => {
  const [selectedQuote, setSelectedQuote] = useState<BoomerAnchorQuote>(REAL_LEADER_QUOTES[0]);
  const [customQuoteText, setCustomQuoteText] = useState('');
  const [customSpeaker, setCustomSpeaker] = useState('');
  const [generatedTake, setGeneratedTake] = useState<string | null>(null);

  const handleGenerateTake = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customQuoteText.trim()) return;

    const take = getBoomerCommentary(customQuoteText, customSpeaker || 'Frontier Lab');
    setGeneratedTake(take);
    confetti({
      particleCount: 50,
      spread: 60,
      origin: { y: 0.8 },
    });
  };

  return (
    <div className="space-y-8">
      {/* Anchor Desk Jumbotron Header */}
      <div className="bg-gradient-to-r from-[#171a24] via-[#211e2b] to-[#12141c] border-2 border-red-600/50 rounded-2xl p-6 sm:p-8 shadow-2xl relative overflow-hidden">
        <div className="absolute right-0 top-0 w-96 h-96 bg-red-600/10 rounded-full blur-3xl pointer-events-none" />

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          {/* Boomer Hayes Photo & Title */}
          <div className="md:col-span-4 flex flex-col items-center text-center p-4 bg-[#11131c] border border-[#2b2e42] rounded-xl shadow-lg">
            <div className="relative mb-3">
              <img
                src={BOOMER_HAYES_PROFILE.avatar}
                alt={BOOMER_HAYES_PROFILE.name}
                className="w-24 h-24 sm:w-28 sm:h-28 rounded-full border-4 border-[#CC0000] object-cover shadow-2xl"
              />
              <span className="absolute bottom-1 right-1 bg-red-600 text-white p-1.5 rounded-full shadow animate-pulse">
                <Mic className="w-4 h-4" />
              </span>
            </div>

            <h2 className="font-['Oswald'] text-2xl font-black text-white tracking-wide">
              {BOOMER_HAYES_PROFILE.name}
            </h2>
            <div className="text-xs text-red-400 font-mono font-bold tracking-tight mb-2">
              {BOOMER_HAYES_PROFILE.role}
            </div>
            <p className="text-[11px] text-gray-400 leading-relaxed font-sans">
              &quot;He could... go... all... the... way! Into the repository!&quot;
            </p>
          </div>

          {/* Boomer's Desk Lead Story */}
          <div className="md:col-span-8 space-y-3">
            <div className="flex items-center space-x-2">
              <span className="bg-[#CC0000] text-white text-xs font-['Oswald'] font-black tracking-wider px-3 py-1 rounded uppercase shadow">
                THE BOOMER HAYES SHOW ON AISPN
              </span>
              <span className="text-xs font-mono text-gray-400">
                LIVE COMMENTARY & HIGHLIGHT FILM STUDY
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-['Oswald'] tracking-wide leading-tight">
              &quot;Can&apos;t Guard Him on the Perimeter, Can&apos;t Guard Him in the Event Loop!&quot;
            </h1>
            <p className="text-sm text-gray-300 leading-relaxed">
              Every major model launch and benchmark slugfest broken down with legendary SportsCenter energy, actual executive quotes, and verified frontier stats.
            </p>

            {/* Catchphrase marquee strip */}
            <div className="pt-2 flex flex-wrap gap-2 text-xs font-['Oswald'] uppercase font-bold text-gray-300">
              <span className="bg-[#1a1c27] border border-[#2d3145] px-2.5 py-1 rounded text-red-400">
                ★ &quot;WHOOP!&quot;
              </span>
              <span className="bg-[#1a1c27] border border-[#2d3145] px-2.5 py-1 rounded text-amber-400">
                ★ &quot;He could go all the way!&quot;
              </span>
              <span className="bg-[#1a1c27] border border-[#2d3145] px-2.5 py-1 rounded text-emerald-400">
                ★ &quot;Cool as the liquid-cooled pillow!&quot;
              </span>
              <span className="bg-[#1a1c27] border border-[#2d3145] px-2.5 py-1 rounded text-blue-400">
                ★ &quot;Boo-yah!&quot;
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Actual Executive Quotes & Boomer's SportsCenter Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Quote Selector List */}
        <div className="lg:col-span-5 space-y-3">
          <div className="flex items-center space-x-2 pb-2 border-b border-[#222432]">
            <Quote className="w-4 h-4 text-red-500" />
            <h3 className="font-['Oswald'] text-base font-bold text-white uppercase tracking-wider">
              Actual Tech Leader Quotes ({REAL_LEADER_QUOTES.length})
            </h3>
          </div>

          <div className="space-y-2.5">
            {REAL_LEADER_QUOTES.map((q, idx) => {
              const isSelected = selectedQuote.speaker === q.speaker;

              return (
                <div
                  key={idx}
                  onClick={() => setSelectedQuote(q)}
                  className={`p-4 rounded-xl border cursor-pointer transition-all ${
                    isSelected
                      ? 'bg-[#1b1c28] border-red-500 ring-1 ring-red-500/50 shadow-lg'
                      : 'bg-[#141620] hover:bg-[#181a26] border-[#252837]'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="font-['Oswald'] text-base font-bold text-white">
                      {q.speaker}
                    </span>
                    <span className="text-[11px] font-mono text-gray-400">
                      {q.org}
                    </span>
                  </div>

                  <p className="text-xs text-gray-300 line-clamp-2 italic mb-2">
                    &quot;{q.actualQuote}&quot;
                  </p>

                  <div className="flex items-center justify-between text-[11px] font-mono">
                    <span className="text-emerald-400 font-bold truncate max-w-[200px]">
                      {q.statCallout}
                    </span>
                    <span className="text-red-400 font-sans font-bold flex items-center">
                      Watch Boomer&apos;s Take <Play className="w-3 h-3 ml-1 fill-red-400" />
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Boomer Hayes' On-Air Breakdown Jumbotron */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-[#141620] border border-[#292c3e] rounded-xl p-6 shadow-2xl space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-[#222432]">
              <div className="flex items-center space-x-2">
                <Flame className="w-5 h-5 text-red-500" />
                <h4 className="font-['Oswald'] text-lg font-bold text-white uppercase tracking-wider">
                  Boomer Hayes&apos; Center Desk Breakdown
                </h4>
              </div>
              <span className="bg-red-950 text-red-300 border border-red-600/40 text-[10px] font-['Oswald'] font-bold px-2 py-0.5 rounded uppercase">
                ON AIR • HIGHLIGHT REEL
              </span>
            </div>

            {/* Actual Quote Card */}
            <div className="bg-[#0f1118] border border-[#252837] rounded-xl p-5 space-y-3">
              <div className="flex items-center justify-between text-xs font-mono">
                <div>
                  <span className="text-white font-bold text-sm block font-['Oswald']">{selectedQuote.speaker}</span>
                  <span className="text-gray-400 text-[11px]">{selectedQuote.role}, {selectedQuote.org}</span>
                </div>
                <a
                  href={selectedQuote.sourceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-gray-400 hover:text-white flex items-center gap-1 text-[11px]"
                >
                  <span>Verified Source</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>

              <blockquote className="text-xs text-gray-200 italic leading-relaxed border-l-2 border-red-600 pl-3 py-1 bg-red-950/10 rounded-r">
                &quot;{selectedQuote.actualQuote}&quot;
              </blockquote>

              <div className="text-[11px] font-mono text-gray-500">
                Context: <span className="text-gray-400">{selectedQuote.sourceLabel}</span>
              </div>
            </div>

            {/* Boomer Hayes' Commentary Card */}
            <div className="bg-gradient-to-r from-red-950/40 via-[#181a26] to-[#12141c] border-2 border-red-600/60 rounded-xl p-5 space-y-3 shadow-lg">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center space-x-2 text-xs font-['Oswald'] font-bold text-amber-400 uppercase tracking-wide">
                  <Sparkles className="w-4 h-4" />
                  <span>BOOMER HAYES SAYS: &quot;{selectedQuote.catchphrase}&quot;</span>
                </div>
                <button
                  type="button"
                  onClick={() => boomerVoice.speak(selectedQuote.boomerReaction, { speaker: 'Boomer "Overclock" Hayes' })}
                  className="bg-[#CC0000] hover:bg-red-700 text-white font-['Oswald'] text-xs uppercase font-bold tracking-wider px-3 py-1.5 rounded flex items-center space-x-1.5 shadow"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>Listen to Boomer&apos;s Call 🎙️</span>
                </button>
              </div>

              <p className="text-sm text-gray-100 font-sans leading-relaxed">
                {selectedQuote.boomerReaction}
              </p>

              <div className="pt-2 border-t border-[#2d3042] flex items-center justify-between text-xs font-mono">
                <span className="text-gray-400">Verified Stat Line:</span>
                <span className="text-emerald-400 font-bold">{selectedQuote.statCallout}</span>
              </div>
            </div>
          </div>

          {/* Interactive "Ask Boomer Hayes" Custom Take Generator */}
          <form
            onSubmit={handleGenerateTake}
            className="bg-[#141620] border border-[#252837] rounded-xl p-5 shadow-xl space-y-3"
          >
            <div className="flex items-center space-x-2 pb-2 border-b border-[#222432]">
              <Sparkles className="w-4 h-4 text-purple-400" />
              <h4 className="font-['Oswald'] text-base font-bold text-white uppercase tracking-wider">
                Generate Boomer Take for Any Quote or Benchmark Stat
              </h4>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-mono text-gray-400 mb-1">Speaker / Lab Name</label>
                <input
                  type="text"
                  placeholder="e.g. Ilya Sutskever / SSI"
                  value={customSpeaker}
                  onChange={(e) => setCustomSpeaker(e.target.value)}
                  className="w-full bg-[#10121a] border border-[#2a2d3e] rounded p-2 text-xs text-white font-mono"
                />
              </div>
              <div>
                <label className="block text-[11px] font-mono text-gray-400 mb-1">Quote or Stat Highlight</label>
                <input
                  type="text"
                  placeholder="e.g. Scaling safe superintelligence to 99% accuracy"
                  value={customQuoteText}
                  onChange={(e) => setCustomQuoteText(e.target.value)}
                  className="w-full bg-[#10121a] border border-[#2a2d3e] rounded p-2 text-xs text-white"
                  required
                />
              </div>
            </div>

            <div className="flex justify-end pt-1">
              <button
                type="submit"
                className="bg-[#CC0000] hover:bg-red-700 text-white font-['Oswald'] text-xs uppercase font-bold tracking-wide px-4 py-2 rounded flex items-center space-x-1.5 shadow"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Get Boomer&apos;s On-Air Reaction</span>
              </button>
            </div>

            {generatedTake && (
              <div className="mt-3 bg-red-950/30 border border-red-500/50 p-4 rounded-lg text-xs text-gray-200 leading-relaxed font-sans animate-in fade-in space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-['Oswald'] font-bold text-amber-400 uppercase">
                    🎙️ Boomer Hayes Live Broadcast:
                  </span>
                  <button
                    type="button"
                    onClick={() => boomerVoice.speak(generatedTake, { speaker: 'Boomer "Overclock" Hayes' })}
                    className="text-red-400 hover:text-white flex items-center gap-1 font-mono text-[11px]"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>Speak Take</span>
                  </button>
                </div>
                <p>{generatedTake}</p>
              </div>
            )}
          </form>
        </div>
      </div>
    </div>
  );
};
