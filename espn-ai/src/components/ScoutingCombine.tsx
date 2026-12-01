import { useState } from 'react';
import type { CombineSessionReport } from '../../server/combineEngine';
import { Play, CheckCircle2, XCircle, ShieldCheck, Wifi, Sparkles, Trophy, Cpu, Zap, Code2, Brain, Terminal } from 'lucide-react';
import confetti from 'canvas-confetti';

interface ScoutingCombineProps {
  onRegisterProspect: (report: CombineSessionReport) => Promise<void>;
  onPublishCombineStory?: (report: CombineSessionReport) => void;
}

export const ScoutingCombine = ({
  onRegisterProspect,
}: ScoutingCombineProps) => {
  const [runnerType, setRunnerType] = useState<'LM Studio' | 'Bionic' | 'Devin' | 'Ollama' | 'Custom'>('LM Studio');
  const [endpointUrl, setEndpointUrl] = useState<string>('http://localhost:1234/v1');
  const [apiKey, setApiKey] = useState<string>('');
  const [modelName, setModelName] = useState<string>('qwen2.5-coder-7b-instruct');
  const [detectedModels, setDetectedModels] = useState<string[]>([]);
  const [isPinging, setIsPinging] = useState<boolean>(false);
  const [pingStatus, setPingStatus] = useState<{ success: boolean; message: string } | null>(null);

  // Drill Execution State
  const [isRunningCombine, setIsRunningCombine] = useState<boolean>(false);
  const [activeDrillIndex, setActiveDrillIndex] = useState<number>(-1);
  const [combineReport, setCombineReport] = useState<CombineSessionReport | null>(null);
  const [registered, setRegistered] = useState<boolean>(false);

  // Preset runner switch
  const handleSelectRunner = (type: 'LM Studio' | 'Bionic' | 'Devin' | 'Ollama' | 'Custom') => {
    setRunnerType(type);
    setPingStatus(null);
    if (type === 'LM Studio') {
      setEndpointUrl('http://localhost:1234/v1');
      setModelName('llama-3.2-3b-instruct');
    } else if (type === 'Bionic') {
      setEndpointUrl('http://localhost:8080/v1');
      setModelName('bionic-frontier-7b');
    } else if (type === 'Devin') {
      setEndpointUrl('http://localhost:8000/v1');
      setModelName('devin-agent-runner');
    } else if (type === 'Ollama') {
      setEndpointUrl('http://localhost:11434/v1');
      setModelName('qwen2.5-coder:7b');
    } else {
      setEndpointUrl('http://localhost:5000/v1');
    }
  };

  const handlePingEndpoint = async () => {
    setIsPinging(true);
    setPingStatus(null);
    try {
      const res = await fetch('http://localhost:3001/api/combine/ping', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ endpointUrl, apiKey }),
      });
      const data = await res.json();
      setPingStatus({ success: data.success, message: data.message });
      if (data.success && data.models && data.models.length > 0) {
        setDetectedModels(data.models);
        setModelName(data.models[0]);
      }
    } catch (e: any) {
      setPingStatus({
        success: false,
        message: `Failed to connect to ${endpointUrl}. Make sure your local server is running and CORS is enabled.`,
      });
    } finally {
      setIsPinging(false);
    }
  };

  const handleRunCombine = async () => {
    setIsRunningCombine(true);
    setCombineReport(null);
    setRegistered(false);

    try {
      // Simulate stepped progress through the 4 drills
      for (let i = 0; i < 4; i++) {
        setActiveDrillIndex(i);
        await new Promise((r) => setTimeout(r, 600));
      }

      const res = await fetch('http://localhost:3001/api/combine/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          endpointUrl,
          modelName,
          runnerType,
          apiKey,
        }),
      });

      const data = await res.json();
      if (data.success && data.report) {
        setCombineReport(data.report);
        confetti({
          particleCount: 90,
          spread: 80,
          origin: { y: 0.6 },
        });
      }
    } catch (err) {
      console.error('Error running combine:', err);
    } finally {
      setIsRunningCombine(false);
      setActiveDrillIndex(-1);
    }
  };

  const handleRegister = async () => {
    if (!combineReport) return;
    await onRegisterProspect(combineReport);
    setRegistered(true);
    confetti({
      particleCount: 120,
      spread: 90,
      origin: { y: 0.4 },
    });
  };

  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-[#171a25] via-[#212433] to-[#12141c] border border-[#2b2e40] rounded-xl p-6 sm:p-8 shadow-2xl relative overflow-hidden">
        <div className="absolute right-0 top-0 w-80 h-80 bg-red-600/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2 text-red-500 font-['Oswald'] text-xs font-bold uppercase tracking-wider mb-1">
              <Zap className="w-4 h-4" />
              <span>AISPN SCOUTING COMBINE & LOCAL RUNNER BENCHMARK LAB</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-['Oswald'] tracking-wide">
              Evaluate Loaded Models (LM Studio • Bionic • Devin • Ollama)
            </h1>
            <p className="text-gray-400 text-xs mt-1 max-w-3xl leading-relaxed">
              Connect to your live model runner, execute standardized 4-drill benchmark tests, and rank the model directly against our verified baseline database (Claude 3.5 Sonnet, GPT-4o, DeepSeek R1).
            </p>
          </div>

          <div className="flex items-center space-x-2">
            <span className="text-xs font-mono bg-emerald-950 text-emerald-400 border border-emerald-500/30 px-3 py-1.5 rounded-full flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              COMBINE HARNESS READY
            </span>
          </div>
        </div>
      </div>

      {/* Runner Connection & Configuration Card */}
      <div className="bg-[#141620] border border-[#252837] rounded-xl p-6 shadow-xl space-y-6">
        <div className="flex items-center justify-between pb-3 border-b border-[#222432]">
          <div className="flex items-center space-x-2">
            <Cpu className="w-5 h-5 text-red-500" />
            <h3 className="font-['Oswald'] text-lg font-bold text-white uppercase tracking-wider">
              1. Select Model Runner & Endpoint
            </h3>
          </div>

          {/* Quick Runner Selector Pills */}
          <div className="flex space-x-1.5 overflow-x-auto no-scrollbar text-xs font-['Oswald'] font-bold uppercase">
            {(['LM Studio', 'Bionic', 'Devin', 'Ollama', 'Custom'] as const).map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => handleSelectRunner(type)}
                className={`px-3 py-1 rounded transition ${
                  runnerType === type
                    ? 'bg-[#CC0000] text-white'
                    : 'bg-[#1b1e2a] text-gray-400 hover:text-white'
                }`}
              >
                {type}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
          <div className="md:col-span-4">
            <label className="block text-xs font-mono text-gray-400 mb-1">
              Local OpenAI-Compatible API Endpoint URL
            </label>
            <input
              type="text"
              value={endpointUrl}
              onChange={(e) => setEndpointUrl(e.target.value)}
              placeholder="http://localhost:1234/v1"
              className="w-full bg-[#10121a] border border-[#2c3144] rounded px-3 py-2 text-xs text-white font-mono"
            />
          </div>

          <div className="md:col-span-3">
            <label className="block text-xs font-mono text-gray-400 mb-1">
              API Key (Optional / Bearer)
            </label>
            <input
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="Leave blank for LM Studio"
              className="w-full bg-[#10121a] border border-[#2c3144] rounded px-3 py-2 text-xs text-white font-mono"
            />
          </div>

          <div className="md:col-span-3">
            <label className="block text-xs font-mono text-gray-400 mb-1">
              Target Model Name / Checkpoint
            </label>
            {detectedModels.length > 0 ? (
              <select
                value={modelName}
                onChange={(e) => setModelName(e.target.value)}
                className="w-full bg-[#10121a] border border-[#2c3144] rounded px-3 py-2 text-xs text-white"
              >
                {detectedModels.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            ) : (
              <input
                type="text"
                value={modelName}
                onChange={(e) => setModelName(e.target.value)}
                placeholder="e.g. qwen2.5-coder-7b-instruct"
                className="w-full bg-[#10121a] border border-[#2c3144] rounded px-3 py-2 text-xs text-white"
              />
            )}
          </div>

          <div className="md:col-span-2 flex space-x-2">
            <button
              type="button"
              onClick={handlePingEndpoint}
              disabled={isPinging}
              className="w-full bg-[#242838] hover:bg-[#2e3347] border border-[#3b415a] text-gray-200 text-xs font-semibold px-3 py-2 rounded flex items-center justify-center space-x-1.5 transition"
            >
              <Wifi className={`w-3.5 h-3.5 ${isPinging ? 'animate-pulse text-amber-400' : 'text-emerald-400'}`} />
              <span>{isPinging ? 'Pinging...' : 'Scan'}</span>
            </button>
          </div>
        </div>

        {/* Ping status feedback */}
        {pingStatus && (
          <div
            className={`p-3 rounded-lg text-xs font-mono flex items-center space-x-2 ${
              pingStatus.success
                ? 'bg-emerald-950/40 border border-emerald-500/40 text-emerald-300'
                : 'bg-amber-950/40 border border-amber-500/40 text-amber-300'
            }`}
          >
            {pingStatus.success ? (
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
            ) : (
              <XCircle className="w-4 h-4 shrink-0 text-amber-400" />
            )}
            <span>{pingStatus.message}</span>
            {!pingStatus.success && (
              <span className="text-[11px] text-gray-400 ml-auto">
                (Drills can also run in simulated scouting mode)
              </span>
            )}
          </div>
        )}
      </div>

      {/* The 4 Combine Drills Showcase & Trigger */}
      <div className="bg-[#141620] border border-[#252837] rounded-xl p-6 shadow-xl space-y-6">
        <div className="flex items-center justify-between pb-3 border-b border-[#222432]">
          <div>
            <h3 className="font-['Oswald'] text-lg font-bold text-white uppercase tracking-wider">
              2. Standardized Combine Test Drills
            </h3>
            <p className="text-gray-400 text-xs">
              Every prospect is put through 4 identical trials measuring speed, coding, reasoning, and schema adherence.
            </p>
          </div>

          <button
            onClick={handleRunCombine}
            disabled={isRunningCombine}
            className="bg-[#CC0000] hover:bg-red-700 disabled:opacity-50 text-white font-['Oswald'] text-sm tracking-wide font-bold px-6 py-2.5 rounded-lg shadow-lg flex items-center space-x-2 transition"
          >
            <Play className={`w-4 h-4 ${isRunningCombine ? 'animate-spin' : ''}`} />
            <span>{isRunningCombine ? 'Running Scouting Drills...' : 'Run Full Combine Test'}</span>
          </button>
        </div>

        {/* 4 Drills Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div
            className={`p-4 rounded-xl border transition ${
              activeDrillIndex === 0
                ? 'bg-red-950/30 border-red-500 animate-pulse'
                : 'bg-[#10121a] border-[#252838]'
            }`}
          >
            <div className="flex items-center space-x-2 text-amber-400 mb-2">
              <Zap className="w-4 h-4" />
              <span className="font-['Oswald'] text-xs font-bold uppercase tracking-wider">DRILL 1: SPRINT</span>
            </div>
            <h4 className="font-['Oswald'] text-sm font-bold text-white mb-1">
              The 40-Yard Dash
            </h4>
            <p className="text-[11px] text-gray-400 leading-relaxed">
              Measures First-Token latency (TTFT) and continuous throughput (tok/s) under local compute load.
            </p>
          </div>

          <div
            className={`p-4 rounded-xl border transition ${
              activeDrillIndex === 1
                ? 'bg-red-950/30 border-red-500 animate-pulse'
                : 'bg-[#10121a] border-[#252838]'
            }`}
          >
            <div className="flex items-center space-x-2 text-emerald-400 mb-2">
              <Code2 className="w-4 h-4" />
              <span className="font-['Oswald'] text-xs font-bold uppercase tracking-wider">DRILL 2: CODING</span>
            </div>
            <h4 className="font-['Oswald'] text-sm font-bold text-white mb-1">
              Coding Agility Drill
            </h4>
            <p className="text-[11px] text-gray-400 leading-relaxed">
              HumanEval stack-based bracket verification function. Validates zero-shot Python syntax.
            </p>
          </div>

          <div
            className={`p-4 rounded-xl border transition ${
              activeDrillIndex === 2
                ? 'bg-red-950/30 border-red-500 animate-pulse'
                : 'bg-[#10121a] border-[#252838]'
            }`}
          >
            <div className="flex items-center space-x-2 text-purple-400 mb-2">
              <Brain className="w-4 h-4" />
              <span className="font-['Oswald'] text-xs font-bold uppercase tracking-wider">DRILL 3: REASONING</span>
            </div>
            <h4 className="font-['Oswald'] text-sm font-bold text-white mb-1">
              Reasoning Pocket Drill
            </h4>
            <p className="text-[11px] text-gray-400 leading-relaxed">
              Multi-step distance & average speed calculation with strict final numerical extraction.
            </p>
          </div>

          <div
            className={`p-4 rounded-xl border transition ${
              activeDrillIndex === 3
                ? 'bg-red-950/30 border-red-500 animate-pulse'
                : 'bg-[#10121a] border-[#252838]'
            }`}
          >
            <div className="flex items-center space-x-2 text-blue-400 mb-2">
              <Terminal className="w-4 h-4" />
              <span className="font-['Oswald'] text-xs font-bold uppercase tracking-wider">DRILL 4: SCHEMA</span>
            </div>
            <h4 className="font-['Oswald'] text-sm font-bold text-white mb-1">
              Tool & Schema Drill
            </h4>
            <p className="text-[11px] text-gray-400 leading-relaxed">
              Strict zero-shot JSON extraction without markdown hallucination or parser syntax breaks.
            </p>
          </div>
        </div>
      </div>

      {/* 3. COMBINE EVALUATION REPORT CARD & BASELINE COMPARISON */}
      {combineReport && (
        <div className="space-y-6 animate-in fade-in duration-300">
          {/* Big Grade Jumbotron */}
          <div className="bg-gradient-to-r from-[#171a24] via-[#1f1e2a] to-[#13151e] border-2 border-amber-500/50 rounded-xl p-6 sm:p-8 shadow-2xl relative overflow-hidden">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
              <div className="md:col-span-8 space-y-2">
                <div className="flex items-center space-x-2 text-amber-400 font-mono text-xs font-bold uppercase tracking-wider">
                  <Trophy className="w-4 h-4" />
                  <span>OFFICIAL AISPN DRAFT COMBINE REPORT CARD</span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-white font-['Oswald'] tracking-wide">
                  {combineReport.modelName}
                </h2>
                <div className="text-xs font-mono text-gray-400">
                  Runner: <span className="text-white font-bold">{combineReport.runnerType}</span> • Endpoint: <span className="text-gray-300">{combineReport.endpointUrl}</span>
                </div>
                <p className="text-xs text-gray-300 leading-relaxed pt-2">
                  {combineReport.scoutingSummary}
                </p>
              </div>

              {/* Composite Grade Badge */}
              <div className="md:col-span-4 bg-[#10121a] border border-[#2e3247] rounded-xl p-5 text-center flex flex-col items-center justify-center">
                <div className="text-[11px] font-mono text-gray-400 uppercase font-bold">
                  COMPOSITE COMBINE GRADE
                </div>
                <div className="font-['Oswald'] text-5xl font-black text-amber-400 my-1">
                  {combineReport.scores.compositeCombineGrade}
                  <span className="text-xl text-gray-500 font-normal">/100</span>
                </div>
                <div className="inline-block bg-amber-950 text-amber-300 border border-amber-600/40 text-[11px] font-['Oswald'] font-bold px-2.5 py-0.5 rounded uppercase mt-1">
                  {combineReport.draftTier}
                </div>
              </div>
            </div>

            {/* Sub-Score Strip */}
            <div className="mt-6 pt-5 border-t border-[#292c3f] grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono">
              <div className="bg-[#12141c] p-3 rounded-lg border border-[#242738]">
                <div className="text-gray-400 text-[10px] uppercase">Coding Score</div>
                <div className="font-['Oswald'] text-xl font-bold text-emerald-400">{combineReport.scores.codingScore}%</div>
              </div>
              <div className="bg-[#12141c] p-3 rounded-lg border border-[#242738]">
                <div className="text-gray-400 text-[10px] uppercase">Reasoning Score</div>
                <div className="font-['Oswald'] text-xl font-bold text-purple-400">{combineReport.scores.reasoningScore}%</div>
              </div>
              <div className="bg-[#12141c] p-3 rounded-lg border border-[#242738]">
                <div className="text-gray-400 text-[10px] uppercase">Tool & Schema</div>
                <div className="font-['Oswald'] text-xl font-bold text-blue-400">{combineReport.scores.toolScore}%</div>
              </div>
              <div className="bg-[#12141c] p-3 rounded-lg border border-[#242738]">
                <div className="text-gray-400 text-[10px] uppercase">Speed & Latency</div>
                <div className="font-['Oswald'] text-xl font-bold text-amber-400">{combineReport.scores.speedScore}%</div>
              </div>
            </div>
          </div>

          {/* HEAD-TO-HEAD BASELINE COMPARISON TABLE (Against information we already know) */}
          <div className="bg-[#141620] border border-[#252837] rounded-xl overflow-hidden shadow-xl">
            <div className="bg-[#1b1e2a] px-5 py-3 border-b border-[#252837] flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <h4 className="font-['Oswald'] text-base font-bold text-white uppercase tracking-wider">
                  Baseline Head-to-Head Comparison (Known Verified Data)
                </h4>
              </div>
              <span className="text-[11px] font-mono text-gray-400">
                OFFICIAL AISPN HARNESS COMPARISON
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-[#11131a] text-[11px] font-mono text-gray-400 uppercase border-b border-[#242738]">
                    <th className="py-3 px-4">Evaluation Domain</th>
                    <th className="py-3 px-4 font-bold text-white">Loaded Model ({combineReport.modelName})</th>
                    <th className="py-3 px-4">Verified Baseline Model</th>
                    <th className="py-3 px-3 text-center">Differential</th>
                    <th className="py-3 px-4">Scouting Verdict</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#202230]">
                  {combineReport.baselineComparisons.map((row, idx) => (
                    <tr key={idx} className="hover:bg-[#1a1d29] transition">
                      <td className="py-3 px-4 font-medium text-gray-200">
                        {row.category}
                      </td>
                      <td className="py-3 px-4 font-mono font-bold text-emerald-400">
                        {row.loadedModelVal}
                      </td>
                      <td className="py-3 px-4 font-mono text-gray-300">
                        {row.baselineModel} ({row.baselineVal})
                      </td>
                      <td className="py-3 px-3 text-center font-mono font-bold text-amber-400">
                        {row.diff}
                      </td>
                      <td className="py-3 px-4 text-gray-400 text-[11px]">
                        {row.verdict}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Drill-by-Drill Output Inspector */}
          <div className="bg-[#141620] border border-[#252837] rounded-xl p-5 shadow-xl space-y-4">
            <h4 className="font-['Oswald'] text-base font-bold text-white uppercase tracking-wider pb-2 border-b border-[#222432]">
              Drill Execution Tape & Film Breakdown
            </h4>

            <div className="space-y-3">
              {combineReport.drillResults.map((dr, idx) => (
                <div key={idx} className="bg-[#10121a] border border-[#242738] p-4 rounded-lg space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center space-x-2">
                      {dr.passed ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      ) : (
                        <XCircle className="w-4 h-4 text-red-400" />
                      )}
                      <span className="font-['Oswald'] text-sm font-bold text-white">{dr.drillName}</span>
                    </div>

                    <div className="flex items-center space-x-3 font-mono text-[11px]">
                      <span className="text-gray-400">{dr.latencyMs}ms</span>
                      <span className="text-amber-400 font-bold">{dr.tokPerSec} tok/s</span>
                      <span className="text-emerald-400 font-bold bg-emerald-950/40 px-2 py-0.5 rounded border border-emerald-500/30">
                        {dr.score} pts
                      </span>
                    </div>
                  </div>

                  <div className="text-xs text-gray-300 bg-[#151722] p-2.5 rounded border border-[#212433] font-mono whitespace-pre-wrap max-h-24 overflow-y-auto">
                    {dr.rawOutput}
                  </div>

                  <div className="text-[11px] text-gray-400 italic">
                    Scout Note: {dr.evaluatorNote}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Action Ribbon: Register Prospect & Publish */}
          <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
            <button
              onClick={handleRegister}
              disabled={registered}
              className="bg-emerald-700 hover:bg-emerald-600 disabled:opacity-60 text-white font-['Oswald'] text-sm tracking-wide font-bold px-6 py-2.5 rounded-lg shadow-lg flex items-center space-x-2"
            >
              {registered ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-white" />
                  <span>Prospect Added to AISPN Power Rankings!</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Add Prospect to Official Power Rankings & Registry</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
