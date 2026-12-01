import { useState, type FormEvent } from 'react';
import type { Game, PlayByPlayEvent } from '../types';
import { Radio, ThumbsUp, Share2, Sparkles, Send, Flame, Trophy, CheckCircle2, Volume2 } from 'lucide-react';
import { boomerVoice } from '../utils/audioBroadcast';
import confetti from 'canvas-confetti';

interface LiveBlogViewProps {
  game: Game;
  onAddLiveUpdate?: (gameId: string, update: PlayByPlayEvent) => void;
  onVotePoll?: (gameId: string, optionIdx: number) => void;
}

export const LiveBlogView = ({
  game,
  onAddLiveUpdate,
  onVotePoll,
}: LiveBlogViewProps) => {
  const [filterQuarter, setFilterQuarter] = useState<string>('ALL');
  const [votedOption, setVotedOption] = useState<number | null>(null);
  const [likedUpdates, setLikedUpdates] = useState<Record<string, boolean>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // New live update form state
  const [showAddModal, setShowAddModal] = useState<boolean>(false);
  const [newQuarter, setNewQuarter] = useState<string>('Q3 - Live Demos');
  const [newBadge, setNewBadge] = useState<PlayByPlayEvent['badge']>('STAT ALERT');
  const [newHeadline, setNewHeadline] = useState<string>('');
  const [newBody, setNewBody] = useState<string>('');
  const [newStatLabel, setNewStatLabel] = useState<string>('');
  const [newStatValue, setNewStatValue] = useState<string>('');

  const liveUpdates = game.liveUpdates || [];

  const filteredUpdates = filterQuarter === 'ALL'
    ? liveUpdates
    : liveUpdates.filter((u) => u.quarter.toLowerCase().includes(filterQuarter.toLowerCase()));

  const quarters = ['ALL', 'Q1', 'Q2', 'Q3', 'Q4'];

  const handleLike = (id: string) => {
    setLikedUpdates((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const handleCopyLink = (update: PlayByPlayEvent) => {
    navigator.clipboard.writeText(`[AISPN LIVE UPDATE - ${update.timestamp}] ${update.headline}: ${update.body}`);
    setCopiedId(update.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleVote = (idx: number) => {
    if (votedOption !== null) return;
    setVotedOption(idx);
    confetti({
      particleCount: 50,
      spread: 60,
      origin: { y: 0.8 },
    });
    if (onVotePoll) {
      onVotePoll(game.id, idx);
    }
  };

  const handleSubmitNewUpdate = (e: FormEvent) => {
    e.preventDefault();
    if (!newHeadline.trim() || !newBody.trim()) return;

    const newEvent: PlayByPlayEvent = {
      id: `up-${Date.now()}`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + ' PST',
      quarter: newQuarter,
      badge: newBadge,
      headline: newHeadline,
      body: newBody,
      author: 'Live Desk Operator',
      likes: 1,
      statCallout: newStatLabel && newStatValue ? { label: newStatLabel, value: newStatValue } : undefined,
    };

    if (onAddLiveUpdate) {
      onAddLiveUpdate(game.id, newEvent);
    }

    setNewHeadline('');
    setNewBody('');
    setNewStatLabel('');
    setNewStatValue('');
    setShowAddModal(false);
  };

  return (
    <div className="space-y-6">
      {/* Broadcast Jumbotron Header */}
      <div className="bg-gradient-to-r from-[#171a24] via-[#1f2230] to-[#12141c] border border-[#2c3042] rounded-xl p-6 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-red-600/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
          <div className="flex items-center space-x-3">
            <span className="flex items-center space-x-1.5 bg-[#CC0000] text-white text-xs font-['Oswald'] font-bold tracking-wider px-3 py-1 rounded shadow-md animate-pulse">
              <Radio className="w-4 h-4" />
              <span>LIVE LAUNCH BLOG</span>
            </span>
            <span className="text-xs font-mono text-gray-400">
              {game.venue}
            </span>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => setShowAddModal(!showAddModal)}
              className="bg-[#242838] hover:bg-[#2d3247] border border-[#3b415a] text-gray-200 text-xs font-semibold px-3 py-1.5 rounded-md flex items-center space-x-1.5 transition"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>Post Live Play</span>
            </button>
          </div>
        </div>

        <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-['Oswald'] tracking-wide mb-2 leading-tight">
          {game.title}
        </h1>
        <p className="text-gray-300 text-sm max-w-4xl leading-relaxed">
          {game.subtitle}
        </p>

        {/* Live Matchup Score Strip */}
        <div className="mt-6 pt-5 border-t border-[#2d3144] grid grid-cols-1 md:grid-cols-3 items-center gap-4">
          {/* Team 1 */}
          <div className="flex items-center space-x-3">
            <div
              className="w-10 h-10 rounded-lg flex items-center justify-center font-['Oswald'] text-lg font-bold text-white shadow"
              style={{ backgroundColor: game.team1.logoColor }}
            >
              {game.team1.orgShort}
            </div>
            <div>
              <div className="font-['Oswald'] text-lg font-bold text-white">{game.team1.name}</div>
              <div className="text-xs text-gray-400 font-mono">{game.team1.version}</div>
            </div>
          </div>

          {/* Center Jumbotron Score */}
          <div className="text-center py-2 px-4 bg-[#11131a] rounded-lg border border-[#272b3b]">
            <div className="flex items-center justify-center space-x-4 font-['Oswald'] text-3xl font-black text-white">
              <span>{game.score1}</span>
              <span className="text-red-500 text-xl font-normal">:</span>
              <span>{game.score2}</span>
            </div>
            <div className="text-[11px] font-mono text-emerald-400 flex items-center justify-center gap-1 mt-0.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>
              {game.status === 'LIVE' ? 'Q3 DELIBERATION • STREAM ACTIVE' : 'FINAL BOX SCORE'}
            </div>
          </div>

          {/* Team 2 */}
          <div className="flex items-center justify-end space-x-3 text-right">
            <div>
              <div className="font-['Oswald'] text-lg font-bold text-white">{game.team2.name}</div>
              <div className="text-xs text-gray-400 font-mono">{game.team2.org}</div>
            </div>
            <div
              className="w-10 h-10 rounded-lg flex items-center justify-center font-['Oswald'] text-lg font-bold text-white shadow"
              style={{ backgroundColor: game.team2.logoColor }}
            >
              {game.team2.orgShort}
            </div>
          </div>
        </div>
      </div>

      {/* Live Play Add Modal / Expandable Box */}
      {showAddModal && (
        <form
          onSubmit={handleSubmitNewUpdate}
          className="bg-[#171a25] border-2 border-red-600/60 rounded-xl p-5 shadow-2xl space-y-4 animate-in fade-in duration-200"
        >
          <div className="flex items-center justify-between pb-3 border-b border-[#282d3f]">
            <div className="flex items-center space-x-2">
              <Flame className="w-5 h-5 text-red-500" />
              <h3 className="font-['Oswald'] text-lg font-bold text-white uppercase tracking-wide">
                Live Broadcast Desk: Submit Play-by-Play
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setShowAddModal(false)}
              className="text-gray-400 hover:text-white text-sm"
            >
              Cancel
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-mono text-gray-300 mb-1">Quarter / Stage</label>
              <select
                value={newQuarter}
                onChange={(e) => setNewQuarter(e.target.value)}
                className="w-full bg-[#10121a] border border-[#2c3144] rounded px-3 py-1.5 text-xs text-white"
              >
                <option value="Q1 - Opening Tip & Keynote">Q1 - Opening Tip & Keynote</option>
                <option value="Q2 - Architecture & Training">Q2 - Architecture & Training</option>
                <option value="Q3 - Live Demos & Benchmarks">Q3 - Live Demos & Benchmarks</option>
                <option value="Q4 - Pricing & API Rollout">Q4 - Pricing & API Rollout</option>
                <option value="OT - Post-Game Press Conference">OT - Post-Game Press Conference</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-mono text-gray-300 mb-1">Play Tag</label>
              <select
                value={newBadge}
                onChange={(e) => setNewBadge(e.target.value as PlayByPlayEvent['badge'])}
                className="w-full bg-[#10121a] border border-[#2c3144] rounded px-3 py-1.5 text-xs text-white"
              >
                <option value="STAT ALERT">STAT ALERT</option>
                <option value="TOUCHDOWN">TOUCHDOWN (Major Breakthrough)</option>
                <option value="HIGHLIGHT">HIGHLIGHT</option>
                <option value="TURNOVER">TURNOVER / FUMBLE (Demo Glitch/Hallucination)</option>
                <option value="BREAKING">BREAKING</option>
                <option value="COMMUNITY REACTION">COMMUNITY REACTION</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-mono text-gray-300 mb-1">Play Headline</label>
            <input
              type="text"
              placeholder="e.g. o3 beats human competitive coders on Codeforces in OT"
              value={newHeadline}
              onChange={(e) => setNewHeadline(e.target.value)}
              className="w-full bg-[#10121a] border border-[#2c3144] rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-red-500"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-mono text-gray-300 mb-1">Play Description & Analyst Breakdown</label>
            <textarea
              rows={3}
              placeholder="Describe what just happened on the arena floor..."
              value={newBody}
              onChange={(e) => setNewBody(e.target.value)}
              className="w-full bg-[#10121a] border border-[#2c3144] rounded px-3 py-2 text-xs text-white focus:outline-none focus:border-red-500"
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-mono text-gray-300 mb-1">Key Stat Label (Optional)</label>
              <input
                type="text"
                placeholder="e.g. Codeforces Rating"
                value={newStatLabel}
                onChange={(e) => setNewStatLabel(e.target.value)}
                className="w-full bg-[#10121a] border border-[#2c3144] rounded px-3 py-1.5 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-mono text-gray-300 mb-1">Stat Value</label>
              <input
                type="text"
                placeholder="e.g. 2727 Grandmaster"
                value={newStatValue}
                onChange={(e) => setNewStatValue(e.target.value)}
                className="w-full bg-[#10121a] border border-[#2c3144] rounded px-3 py-1.5 text-xs text-white"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="bg-[#CC0000] hover:bg-red-700 text-white font-['Oswald'] text-sm tracking-wide font-bold px-5 py-2 rounded shadow flex items-center space-x-1.5"
            >
              <Send className="w-4 h-4" />
              <span>Broadcast Play</span>
            </button>
          </div>
        </form>
      )}

      {/* Main Grid: Live Feed on Left (2/3), Desk Commentary & Poll on Right (1/3) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: The Play-by-Play Live Stream */}
        <div className="lg:col-span-2 space-y-4">
          {/* Quarter filter buttons */}
          <div className="flex items-center justify-between bg-[#14161f] border border-[#252838] p-2.5 rounded-lg">
            <div className="flex items-center space-x-1 text-xs">
              <span className="font-mono text-gray-400 mr-2 text-[11px] uppercase">Period:</span>
              {quarters.map((q) => (
                <button
                  key={q}
                  onClick={() => setFilterQuarter(q)}
                  className={`px-2.5 py-1 rounded text-xs font-semibold transition ${
                    filterQuarter === q
                      ? 'bg-[#CC0000] text-white font-bold'
                      : 'bg-[#1b1e2a] text-gray-400 hover:text-white'
                  }`}
                >
                  {q}
                </button>
              ))}
            </div>

            <span className="text-[11px] font-mono text-gray-500">
              {filteredUpdates.length} PLAYS RECORDED
            </span>
          </div>

          {/* Timeline Feed */}
          <div className="space-y-4 relative before:absolute before:inset-0 before:left-4 before:w-0.5 before:bg-[#252838]">
            {filteredUpdates.map((update) => {
              const isLiked = likedUpdates[update.id];
              const likesCount = (update.likes || 0) + (isLiked ? 1 : 0);

              const badgeColor =
                update.badge === 'TOUCHDOWN'
                  ? 'bg-emerald-950 text-emerald-300 border-emerald-600/40'
                  : update.badge === 'STAT ALERT'
                  ? 'bg-blue-950 text-blue-300 border-blue-600/40'
                  : update.badge === 'TURNOVER' || update.badge === 'FUMBLE'
                  ? 'bg-red-950 text-red-300 border-red-600/40'
                  : update.badge === 'HIGHLIGHT'
                  ? 'bg-amber-950 text-amber-300 border-amber-600/40'
                  : 'bg-purple-950 text-purple-300 border-purple-600/40';

              return (
                <div key={update.id} className="relative pl-10 group">
                  {/* Timeline node */}
                  <div className="absolute left-2.5 top-3 -translate-x-1/2 w-3.5 h-3.5 rounded-full bg-[#CC0000] border-2 border-[#12141c] shadow group-hover:scale-125 transition-transform" />

                  {/* Play Card */}
                  <div className="bg-[#171924] border border-[#272a3b] hover:border-gray-500 rounded-xl p-4 shadow-md transition-all">
                    {/* Timestamp & Quarter */}
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-2 pb-2 border-b border-[#222533]">
                      <div className="flex items-center space-x-2">
                        <span className="font-mono text-xs font-bold text-red-400">
                          {update.timestamp}
                        </span>
                        <span className="text-gray-500">•</span>
                        <span className="text-[11px] font-mono text-gray-400 uppercase">
                          {update.quarter}
                        </span>
                      </div>

                      <span
                        className={`text-[10px] font-['Oswald'] font-bold tracking-wider px-2 py-0.5 rounded border ${badgeColor}`}
                      >
                        {update.badge}
                      </span>
                    </div>

                    {/* Headline */}
                    <h4 className="text-base font-bold text-white font-['Oswald'] tracking-wide mb-1.5">
                      {update.headline}
                    </h4>

                    {/* Body */}
                    <p className="text-xs text-gray-300 leading-relaxed mb-3">
                      {update.body}
                    </p>

                    {/* Stat callout chip if exists */}
                    {update.statCallout && (
                      <div className="mb-3 bg-[#11131a] border border-[#2c3144] rounded-lg p-2.5 flex items-center justify-between">
                        <span className="text-xs font-mono text-gray-400 uppercase">
                          {update.statCallout.label}
                        </span>
                        <span className="font-['Oswald'] text-lg font-bold text-emerald-400">
                          {update.statCallout.value}
                        </span>
                      </div>
                    )}

                    {/* Clip / quote if exists */}
                    {update.clipQuote && (
                      <div className="mb-3 border-l-2 border-amber-500 pl-3 py-1 bg-amber-950/20 text-xs italic text-amber-200">
                        {update.clipQuote}
                      </div>
                    )}

                    {/* Footer: Author & Social Actions */}
                    <div className="flex items-center justify-between pt-2 border-t border-[#202330] text-[11px] text-gray-400">
                      <span className="font-mono text-gray-500">
                        Reported by: <span className="text-gray-300">{update.author}</span>
                      </span>

                      <div className="flex items-center space-x-3">
                        <button
                          onClick={() => handleLike(update.id)}
                          className={`flex items-center space-x-1 hover:text-white transition ${
                            isLiked ? 'text-red-400 font-bold' : ''
                          }`}
                        >
                          <ThumbsUp className="w-3.5 h-3.5" />
                          <span>{likesCount}</span>
                        </button>

                        <button
                          onClick={() => handleCopyLink(update)}
                          className="hover:text-white transition flex items-center space-x-1"
                          title="Copy update to clipboard"
                        >
                          <Share2 className="w-3.5 h-3.5" />
                          {copiedId === update.id && (
                            <span className="text-[10px] text-emerald-400 font-mono">Copied!</span>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Desk Takes & Community Fan Poll */}
        <div className="space-y-6">
          {/* Fan Poll Box */}
          {game.communityPoll && (
            <div className="bg-[#171924] border border-[#2b2e40] rounded-xl p-4 shadow-lg">
              <div className="flex items-center space-x-2 text-xs font-mono text-amber-400 mb-2">
                <Trophy className="w-4 h-4" />
                <span className="font-bold uppercase tracking-wider">AISPN FAN POLL</span>
              </div>
              <h4 className="text-sm font-bold text-white font-['Oswald'] mb-3">
                {game.communityPoll.question}
              </h4>

              <div className="space-y-2.5">
                {game.communityPoll.options.map((opt, idx) => {
                  const isSelected = votedOption === idx;
                  return (
                    <button
                      key={idx}
                      onClick={() => handleVote(idx)}
                      disabled={votedOption !== null}
                      className={`w-full text-left p-2.5 rounded-lg border transition-all text-xs relative overflow-hidden ${
                        isSelected
                          ? 'border-emerald-500 bg-emerald-950/40 text-white font-bold'
                          : 'border-[#282b3d] bg-[#11131a] hover:border-gray-500 text-gray-300'
                      }`}
                    >
                      {/* Percentage background bar */}
                      {votedOption !== null && (
                        <div
                          className="absolute inset-y-0 left-0 bg-red-600/20 pointer-events-none"
                          style={{ width: `${opt.percentage}%` }}
                        />
                      )}

                      <div className="relative flex items-center justify-between">
                        <span className="flex items-center gap-1.5">
                          {isSelected && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />}
                          {opt.label}
                        </span>
                        {votedOption !== null && (
                          <span className="font-mono text-gray-400 font-bold ml-2">
                            {opt.percentage}%
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="mt-3 text-[10px] text-gray-500 font-mono text-right">
                Total votes: {((game.communityPoll.totalVotes || 0) + (votedOption !== null ? 1 : 0)).toLocaleString()}
              </div>
            </div>
          )}

          {/* Boomer "Overclock" Hayes Anchor Take Card */}
          <div className="bg-[#171924] border-2 border-red-600/70 rounded-xl p-4 shadow-lg space-y-2">
            <div className="flex items-center justify-between pb-2 border-b border-[#252838]">
              <div className="flex items-center space-x-2 text-xs font-mono text-amber-400">
                <Sparkles className="w-4 h-4 text-amber-400" />
                <span className="font-bold uppercase tracking-wider font-['Oswald']">BOOMER HAYES ANCHOR DESK</span>
              </div>
              <div className="flex items-center space-x-2">
                <button
                  type="button"
                  onClick={() =>
                    boomerVoice.speak(
                      game.boomerDesk?.body ||
                        'When you see a model scaling test-time deliberation in front of a live crowd, that is championship poise! He could... go... all... the... way! You cannot stop him, you can only hope to rate-limit him! Boo-yah!',
                      { speaker: 'Boomer "Overclock" Hayes' }
                    )
                  }
                  className="bg-[#CC0000] hover:bg-red-700 text-white font-['Oswald'] text-[11px] uppercase font-bold tracking-wider px-2 py-0.5 rounded flex items-center space-x-1 shadow"
                >
                  <Volume2 className="w-3 h-3" />
                  <span>Listen 🎙️</span>
                </button>
                <span className="text-[10px] font-mono bg-red-950 text-red-300 border border-red-600/40 px-2 py-0.5 rounded">
                  LIVE
                </span>
              </div>
            </div>

            <div className="text-xs font-['Oswald'] font-bold text-amber-400 uppercase tracking-wide">
              &quot;{game.boomerDesk?.catchphrase || 'He could... go... all... the... way!'}&quot;
            </div>

            <p className="text-xs text-gray-200 leading-relaxed font-sans">
              {game.boomerDesk?.body ||
                'When you see a model scaling test-time deliberation in front of a live crowd, that is championship poise! He could... go... all... the... way! You cannot stop him, you can only hope to rate-limit him! Boo-yah!'}
            </p>
          </div>

          {/* Stephen A. Smith / Desk Analyst Hot Take Card */}
          <div className="bg-[#171924] border border-[#2b2e40] rounded-xl p-4 shadow-lg">
            <div className="flex items-center space-x-2 text-xs font-mono text-red-400 mb-2 pb-2 border-b border-[#252838]">
              <Flame className="w-4 h-4" />
              <span className="font-bold uppercase tracking-wider">FIRST TAKE: ANALYST DESK</span>
            </div>

            <div className="flex items-start space-x-3 mb-3">
              <img
                src={game.author.avatar}
                alt={game.author.name}
                className="w-10 h-10 rounded-full border border-red-500/50 object-cover shrink-0"
              />
              <div>
                <div className="font-['Oswald'] text-sm font-bold text-white">{game.author.name}</div>
                <div className="text-[11px] text-gray-400 font-mono">{game.author.title}</div>
              </div>
            </div>

            <blockquote className="text-xs text-gray-300 italic border-l-2 border-red-600 pl-3 py-1 bg-red-950/10 rounded-r leading-relaxed">
              &quot;I am telling you right now on national television: If you think test-time compute isn&apos;t changing the entire playoff picture, you do not understand the sport! Look at that reasoning trace! That is pure fundamentals!&quot;
            </blockquote>
          </div>

          {/* Venue & Broadcast Info Card */}
          <div className="bg-[#171924] border border-[#252837] rounded-xl p-4 text-xs font-mono space-y-2 text-gray-400">
            <div className="text-[10px] text-gray-500 uppercase tracking-wider">BROADCAST VITALS</div>
            <div className="flex justify-between py-1 border-b border-[#222432]">
              <span>Arena:</span>
              <span className="text-gray-200">{game.venue}</span>
            </div>
            <div className="flex justify-between py-1 border-b border-[#222432]">
              <span>Vegas Benchmark Spread:</span>
              <span className="text-amber-400 font-bold">{game.spread || 'N/A'}</span>
            </div>
            <div className="flex justify-between py-1">
              <span>Referee Rig:</span>
              <span className="text-gray-200">8x H100 SXM5 Standardized Harness</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
