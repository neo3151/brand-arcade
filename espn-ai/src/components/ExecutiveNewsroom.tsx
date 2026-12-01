import { useState, useEffect } from 'react';
import type { AgentProfile, AgentLogMessage, NewsroomCycleResult } from '../../server/multiAgentNewsroom';
import type { Game } from '../types';
import { ShieldCheck, Play, CheckCircle2, Bot, ExternalLink, Activity, Network } from 'lucide-react';
import confetti from 'canvas-confetti';

interface ExecutiveNewsroomProps {
  onPublishGeneratedGame?: (game: Game) => void;
}

export const ExecutiveNewsroom = ({
  onPublishGeneratedGame,
}: ExecutiveNewsroomProps) => {
  const [overseer, setOverseer] = useState<AgentProfile | null>(null);
  const [subAgents, setSubAgents] = useState<AgentProfile[]>([]);
  const [logs, setLogs] = useState<AgentLogMessage[]>([]);
  const [isCycleRunning, setIsCycleRunning] = useState(false);
  const [cycleSuccessMsg, setCycleSuccessMsg] = useState<string | null>(null);

  const fetchNewsroomStatus = async () => {
    try {
      const res = await fetch('http://localhost:3001/api/agents/status');
      if (res.ok) {
        const data = await res.json();
        if (data.newsroom) {
          setOverseer(data.newsroom.overseer);
          setSubAgents(data.newsroom.subAgents || []);
          setLogs(data.newsroom.logs || []);
        }
      }
    } catch (e) {
      console.warn('Failed to fetch newsroom status:', e);
    }
  };

  useEffect(() => {
    fetchNewsroomStatus();
    const interval = setInterval(fetchNewsroomStatus, 15000);
    return () => clearInterval(interval);
  }, []);

  const handleRunCycle = async () => {
    setIsCycleRunning(true);
    setCycleSuccessMsg(null);

    try {
      const res = await fetch('http://localhost:3001/api/agents/run-cycle', {
        method: 'POST',
      });
      const data = await res.json();

      if (data.success && data.result) {
        const result: NewsroomCycleResult = data.result;
        setCycleSuccessMsg(
          `Cycle #${result.cycleId.slice(-4)} Approved! 100% Real Ground Truth Verified by Referee StatMaster.`
        );

        if (result.publishedGame && onPublishGeneratedGame) {
          onPublishGeneratedGame(result.publishedGame);
        }

        confetti({
          particleCount: 100,
          spread: 80,
          origin: { y: 0.5 },
        });

        await fetchNewsroomStatus();
      }
    } catch (err: any) {
      console.error('Error running agent cycle:', err);
    } finally {
      setIsCycleRunning(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Newsroom Bureau Jumbotron Header */}
      <div className="bg-gradient-to-r from-[#171a25] via-[#211e2b] to-[#12141c] border-2 border-red-600/60 rounded-2xl p-6 sm:p-8 shadow-2xl relative overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2 text-red-500 font-['Oswald'] text-xs font-bold uppercase tracking-wider mb-1">
              <Network className="w-4 h-4" />
              <span>AISPN MULTI-AGENT EDITORIAL BUREAU & COMMAND CENTER</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-['Oswald'] tracking-wide">
              Overseeing Agent & Autonomous Sub-Agent Newsroom
            </h1>
            <p className="text-gray-400 text-xs mt-1 max-w-3xl leading-relaxed">
              An Overseeing Editor-in-Chief coordinates a squad of specialized sub-agents to scour the internet for new model releases, fact-check metrics against verified ground truth (SWE-bench & LMSYS), and generate sports coverage with zero hallucinations.
            </p>
          </div>

          <button
            onClick={handleRunCycle}
            disabled={isCycleRunning}
            className="bg-[#CC0000] hover:bg-red-700 disabled:opacity-50 text-white font-['Oswald'] text-xs uppercase font-bold tracking-wider px-5 py-2.5 rounded-lg shadow-lg flex items-center space-x-2 transition"
          >
            <Play className={`w-4 h-4 ${isCycleRunning ? 'animate-spin' : ''}`} />
            <span>{isCycleRunning ? 'Swarm Executing Cycle...' : 'Trigger Multi-Agent Editorial Cycle'}</span>
          </button>
        </div>

        {cycleSuccessMsg && (
          <div className="mt-4 p-3 bg-emerald-950/60 border border-emerald-500/50 rounded-lg text-emerald-300 text-xs font-mono flex items-center gap-2 animate-in fade-in">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{cycleSuccessMsg}</span>
          </div>
        )}
      </div>

      {/* ============================================================== */}
      {/* 1. OVERSEEING AGENT (COMMISSIONER ATLAS) */}
      {/* ============================================================== */}
      {overseer && (
        <div className="bg-[#12141c] border-2 border-red-600/60 rounded-2xl p-6 shadow-xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-red-600/5 rounded-full blur-3xl pointer-events-none" />

          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#242738] mb-4">
            <div className="flex items-center space-x-3.5">
              <div className="relative">
                <img
                  src={overseer.avatar}
                  alt={overseer.name}
                  className="w-14 h-14 rounded-full border-2 border-red-500 object-cover shadow-lg"
                />
                <span className="absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full bg-emerald-400 border-2 border-[#12141c] animate-pulse"></span>
              </div>

              <div>
                <div className="flex items-center space-x-2">
                  <h3 className="font-['Oswald'] text-xl font-bold text-white">
                    {overseer.name}
                  </h3>
                  <span className="text-[10px] font-['Oswald'] font-bold bg-[#CC0000] text-white px-2 py-0.2 rounded uppercase">
                    OVERSEER IN CHIEF
                  </span>
                </div>
                <div className="text-xs text-gray-400 font-mono">
                  {overseer.role}
                </div>
              </div>
            </div>

            <div className="flex items-center space-x-3 text-xs font-mono">
              <div className="bg-[#171924] px-3 py-1.5 rounded-lg border border-[#272a3c]">
                <span className="text-gray-500 text-[10px] block">AUDIT VERIFICATIONS</span>
                <span className="text-emerald-400 font-bold">{overseer.verificationsCount} APPROVED</span>
              </div>
              <div className="bg-[#171924] px-3 py-1.5 rounded-lg border border-[#272a3c]">
                <span className="text-gray-500 text-[10px] block">MANDATE</span>
                <span className="text-amber-400 font-bold">100% REAL GROUND TRUTH</span>
              </div>
            </div>
          </div>

          <div className="p-3 bg-[#0d0e14] rounded-xl border border-[#222534] text-xs font-mono text-gray-300 flex items-start gap-2.5">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-white block mb-0.5">Active Overseeing Directive:</span>
              <p className="text-gray-400 leading-relaxed font-sans text-xs">
                &quot;{overseer.currentTask}&quot;
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* 2. SUB-AGENT SQUAD CARDS (SPECIALIST DRIVERS) */}
      {/* ============================================================== */}
      <div className="space-y-3">
        <div className="flex items-center justify-between pb-2 border-b border-[#202230]">
          <div className="flex items-center space-x-2">
            <Bot className="w-4 h-4 text-amber-400" />
            <h3 className="font-['Oswald'] text-base font-bold text-white uppercase tracking-wider">
              Specialized Sub-Agent Swarm ({subAgents.length} Agents)
            </h3>
          </div>
          <span className="text-xs font-mono text-gray-500">
            AUTONOMOUS PIPELINE ACTIVE
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {subAgents.map((agent) => (
            <div
              key={agent.id}
              className="bg-[#12141c] hover:bg-[#161824] border border-[#242738] rounded-xl p-4 shadow-lg transition-all space-y-3"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2.5">
                  <img
                    src={agent.avatar}
                    alt={agent.name}
                    className="w-10 h-10 rounded-full border border-gray-600 object-cover"
                  />
                  <div>
                    <h4 className="font-['Oswald'] text-sm font-bold text-white leading-tight">
                      {agent.name}
                    </h4>
                    <span className="text-[10px] font-mono text-gray-400 block">
                      {agent.role.split('&')[0]}
                    </span>
                  </div>
                </div>

                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: agent.badgeColor }}
                  title="Agent Active"
                />
              </div>

              <div className="text-[11px] text-gray-300 font-sans leading-relaxed bg-[#0d0e14] p-2.5 rounded-lg border border-[#1e202d]">
                <span className="font-mono text-[10px] text-gray-500 uppercase block mb-0.5">
                  Task Assignment:
                </span>
                {agent.currentTask}
              </div>

              <div className="pt-2 border-t border-[#1e202d] flex items-center justify-between text-[10px] font-mono text-gray-500">
                <span>Verified Runs:</span>
                <span className="text-emerald-400 font-bold">{agent.verificationsCount}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ============================================================== */}
      {/* 3. MULTI-AGENT COMMUNICATION TRANSCRIPT & AUDIT LOG */}
      {/* ============================================================== */}
      <div className="bg-[#12141c] border border-[#242738] rounded-2xl p-6 shadow-xl space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-[#202230]">
          <div className="flex items-center space-x-2">
            <Activity className="w-4 h-4 text-red-500" />
            <h3 className="font-['Oswald'] text-base font-bold text-white uppercase tracking-wider">
              Multi-Agent Communication Wire & Verification Transcript
            </h3>
          </div>
          <span className="text-xs font-mono text-gray-500">
            CHRONOLOGICAL DISPATCH LOG
          </span>
        </div>

        <div className="space-y-3 max-h-[460px] overflow-y-auto pr-1">
          {logs.map((log) => {
            const badgeBg =
              log.messageType === 'DIRECTIVE'
                ? 'bg-red-950 text-red-300 border-red-600/40'
                : log.messageType === 'FACT_CHECK'
                ? 'bg-emerald-950 text-emerald-300 border-emerald-600/40'
                : log.messageType === 'SCOUT_REPORT'
                ? 'bg-blue-950 text-blue-300 border-blue-600/40'
                : log.messageType === 'EDITORIAL'
                ? 'bg-purple-950 text-purple-300 border-purple-600/40'
                : 'bg-amber-950 text-amber-300 border-amber-600/40';

            return (
              <div
                key={log.id}
                className="bg-[#0e1017] border border-[#1f2231] rounded-xl p-3.5 space-y-2 text-xs"
              >
                <div className="flex items-center justify-between text-xs pb-1.5 border-b border-[#1b1d28]">
                  <div className="flex items-center space-x-2">
                    <span className="font-['Oswald'] font-bold text-white text-sm">
                      {log.agentName}
                    </span>
                    <span className="text-gray-600">•</span>
                    <span className="text-[10px] font-mono text-gray-500">
                      {new Date(log.timestamp).toLocaleTimeString()}
                    </span>
                  </div>

                  <span
                    className={`text-[9px] font-['Oswald'] font-bold tracking-wider px-2 py-0.5 rounded border ${badgeBg}`}
                  >
                    {log.messageType}
                  </span>
                </div>

                <p className="text-gray-300 font-sans leading-relaxed text-xs">
                  {log.content}
                </p>

                {log.sourceUrl && (
                  <div className="pt-1 flex items-center justify-between text-[11px] font-mono">
                    <a
                      href={log.sourceUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-gray-400 hover:text-white flex items-center gap-1 text-[10px]"
                    >
                      <span>Audited Source URL: {log.sourceUrl}</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>

                    {log.verifiedGroundTruth && (
                      <span className="text-emerald-400 flex items-center gap-1 font-bold text-[10px]">
                        <CheckCircle2 className="w-3 h-3" />
                        <span>GROUND TRUTH 100% VERIFIED</span>
                      </span>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
