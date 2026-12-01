import { useState, useEffect } from 'react';
import { boomerVoice, sfx, type VoiceSettings } from '../utils/audioBroadcast';
import { Volume2, VolumeX, Mic, Square, Sparkles, Radio, SlidersHorizontal, Check, X, Play } from 'lucide-react';

export const AudioBroadcastBar = () => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentText, setCurrentText] = useState('');
  const [speaker, setSpeaker] = useState('Boomer "Overclock" Hayes');
  const [isMuted, setIsMuted] = useState(sfx.getIsMuted());

  // Settings Modal State
  const [showSettings, setShowSettings] = useState(false);
  const [voiceSettings, setVoiceSettings] = useState<VoiceSettings>(boomerVoice.getSettings());
  const [humanVoices, setHumanVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [savedFeedback, setSavedFeedback] = useState(false);

  useEffect(() => {
    const unsubscribe = boomerVoice.subscribe((state) => {
      setIsPlaying(state.isPlaying);
      setCurrentText(state.currentText);
      setSpeaker(state.speaker);
    });

    setHumanVoices(boomerVoice.getAvailableHumanVoices());

    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.onvoiceschanged = () => {
        setHumanVoices(boomerVoice.getAvailableHumanVoices());
      };
    }

    return unsubscribe;
  }, []);

  const toggleMute = () => {
    const next = !isMuted;
    sfx.setMuted(next);
    setIsMuted(next);
  };

  const playDailyIntro = () => {
    boomerVoice.speak(
      "Welcome to AISPN Model GameDay! I'm Boomer 'Overclock' Hayes! Claude 3.5 Sonnet is holding the coding crown at 49 percent on SWE-bench, but DeepSeek and OpenAI are warming up in the bullpen! He could... go... all... the... way! Boo-yah!"
    );
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    boomerVoice.saveSettings(voiceSettings);
    setSavedFeedback(true);
    setTimeout(() => {
      setSavedFeedback(false);
      setShowSettings(false);
    }, 1200);
  };

  const handleTestVoice = () => {
    boomerVoice.saveSettings(voiceSettings);
    boomerVoice.speak("Boo-yah! This is Boomer 'Overclock' Hayes, testing the broadcast microphone live on the AISPN sports desk!");
  };

  return (
    <>
      <div className="bg-[#0b0c13] border-b border-[#212435] text-xs py-1.5 px-4 sticky top-16 z-30 shadow-md">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3 font-mono">
          {/* Left: Broadcast Status / Live Player */}
          <div className="flex items-center space-x-3 truncate">
            {isPlaying ? (
              <div className="flex items-center space-x-2 bg-red-950/80 border border-red-500/50 px-2.5 py-0.5 rounded text-red-300 font-bold text-[11px] animate-pulse">
                <span className="w-2 h-2 rounded-full bg-red-500 animate-ping"></span>
                <Mic className="w-3.5 h-3.5 text-red-400" />
                <span>ON-AIR: {speaker.toUpperCase()}</span>
              </div>
            ) : (
              <div className="flex items-center space-x-2 text-gray-400 text-[11px]">
                <Radio className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-gray-300 font-bold">AISPN RADIO NETWORK</span>
                <span className="text-gray-600 hidden sm:inline">•</span>
                <span className="text-gray-500 hidden sm:inline">LIVE AUDIO FEED ACTIVE</span>
              </div>
            )}

            {/* Animated visualizer wave bars when speaking */}
            {isPlaying && (
              <div className="flex items-center space-x-1 h-3.5 px-1">
                <span className="w-0.5 bg-red-500 h-2 animate-bounce"></span>
                <span className="w-0.5 bg-amber-400 h-3 animate-pulse"></span>
                <span className="w-0.5 bg-red-500 h-3.5 animate-bounce delay-75"></span>
                <span className="w-0.5 bg-emerald-400 h-2 animate-pulse delay-100"></span>
                <span className="w-0.5 bg-red-500 h-3 animate-bounce delay-150"></span>
              </div>
            )}

            {/* Current spoken subtitle */}
            {isPlaying && currentText && (
              <span className="text-gray-300 italic text-[11px] truncate max-w-md hidden md:inline">
                &quot;{currentText}&quot;
              </span>
            )}
          </div>

          {/* Right: Controls & Stadium FX Bar */}
          <div className="flex items-center space-x-2 text-[11px]">
            {isPlaying ? (
              <button
                onClick={() => boomerVoice.stop()}
                className="bg-red-900/60 hover:bg-red-800 text-red-200 border border-red-500/40 px-2.5 py-1 rounded flex items-center space-x-1 transition"
              >
                <Square className="w-3 h-3 fill-red-300" />
                <span>Stop Audio</span>
              </button>
            ) : (
              <button
                onClick={playDailyIntro}
                className="bg-[#181b28] hover:bg-[#23273a] text-amber-300 hover:text-white border border-[#2b3045] px-2.5 py-1 rounded flex items-center space-x-1.5 transition"
                title="Listen to Boomer's on-air intro"
              >
                <Sparkles className="w-3 h-3 text-amber-400" />
                <span>Play Boomer&apos;s Intro</span>
              </button>
            )}

            {/* Stadium SFX Quick Buttons */}
            <button
              onClick={() => sfx.playSportsCenterJingle()}
              className="bg-[#13151f] hover:bg-[#1d202e] text-gray-300 hover:text-white border border-[#262838] px-2 py-1 rounded transition hidden sm:inline"
              title="Iconic SportsCenter Brass Jingle"
            >
              🎺 Theme
            </button>

            <button
              onClick={() => sfx.playCrowdCheer()}
              className="bg-[#13151f] hover:bg-[#1d202e] text-gray-300 hover:text-white border border-[#262838] px-2 py-1 rounded transition hidden sm:inline"
              title="Stadium Crowd Roar"
            >
              🏟️ Crowd
            </button>

            <button
              onClick={() => sfx.playRefereeWhistle()}
              className="bg-[#13151f] hover:bg-[#1d202e] text-gray-300 hover:text-white border border-[#262838] px-2 py-1 rounded transition hidden sm:inline"
              title="Referee Whistle"
            >
              📢 Whistle
            </button>

            {/* Voice Studio Configuration Button */}
            <button
              onClick={() => setShowSettings(true)}
              className="bg-[#171a26] hover:bg-[#222638] text-gray-300 hover:text-white border border-[#2c3046] px-2 py-1 rounded flex items-center space-x-1 transition"
              title="Voice Studio Settings"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-amber-400" />
              <span className="hidden sm:inline">Voice Studio</span>
            </button>

            {/* Mute Button */}
            <button
              onClick={toggleMute}
              className={`p-1.5 rounded border transition ${
                isMuted
                  ? 'bg-red-950/60 border-red-600/40 text-red-400'
                  : 'bg-[#181a26] border-[#292c3f] text-gray-300 hover:text-white'
              }`}
              title={isMuted ? 'Unmute Audio FX' : 'Mute Audio FX'}
            >
              {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Voice Studio Settings Modal */}
      {showSettings && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveSettings}
            className="bg-[#141620] border-2 border-red-600/60 rounded-xl p-6 max-w-lg w-full shadow-2xl space-y-5"
          >
            <div className="flex items-center justify-between pb-3 border-b border-[#252838]">
              <div className="flex items-center space-x-2">
                <Mic className="w-5 h-5 text-red-500" />
                <h3 className="font-['Oswald'] text-lg font-bold text-white uppercase tracking-wider">
                  Boomer Hayes Voice Studio & Audio Engine
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowSettings(false)}
                className="text-gray-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Mode Selector */}
            <div className="space-y-2">
              <label className="block text-xs font-mono text-gray-300 font-bold uppercase">
                Audio Synthesis Engine:
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div
                  onClick={() => setVoiceSettings({ ...voiceSettings, mode: 'neural-studio' })}
                  className={`p-3 rounded-lg border cursor-pointer transition ${
                    voiceSettings.mode === 'neural-studio'
                      ? 'bg-red-950/30 border-red-500 text-white'
                      : 'bg-[#10121a] border-[#242738] text-gray-400 hover:text-white'
                  }`}
                >
                  <div className="font-['Oswald'] text-sm font-bold text-white mb-0.5">
                    🎙️ Neural Studio (Ultra-Realistic)
                  </div>
                  <div className="text-[11px] text-gray-400 leading-tight">
                    Authentic deep human radio broadcaster voice (Onyx model). Sounds 100% human.
                  </div>
                </div>

                <div
                  onClick={() => setVoiceSettings({ ...voiceSettings, mode: 'browser-human' })}
                  className={`p-3 rounded-lg border cursor-pointer transition ${
                    voiceSettings.mode === 'browser-human'
                      ? 'bg-red-950/30 border-red-500 text-white'
                      : 'bg-[#10121a] border-[#242738] text-gray-400 hover:text-white'
                  }`}
                >
                  <div className="font-['Oswald'] text-sm font-bold text-white mb-0.5">
                    🎧 Natural Voices (No Key)
                  </div>
                  <div className="text-[11px] text-gray-400 leading-tight">
                    Filtered top-tier natural browser voices (Google / Daniel / Natural). Zero robotic voices.
                  </div>
                </div>
              </div>
            </div>

            {/* Mode-specific settings */}
            {voiceSettings.mode === 'neural-studio' ? (
              <div className="bg-[#10121b] border border-[#232638] p-4 rounded-lg space-y-3 font-mono text-xs">
                <div>
                  <label className="block text-[11px] text-gray-400 mb-1">
                    OpenAI API Key (Stored Locally in Browser Only)
                  </label>
                  <input
                    type="password"
                    value={voiceSettings.apiKey}
                    onChange={(e) => setVoiceSettings({ ...voiceSettings, apiKey: e.target.value })}
                    placeholder="sk-proj-..."
                    className="w-full bg-[#161824] border border-[#2b2e40] rounded px-3 py-2 text-white text-xs"
                  />
                  <span className="text-[10px] text-gray-500 mt-1 block">
                    Uses OpenAI &apos;tts-1&apos; with &apos;onyx&apos; (deep human sports broadcaster).
                  </span>
                </div>

                <div>
                  <label className="block text-[11px] text-gray-400 mb-1">Neural Voice Tone</label>
                  <select
                    value={voiceSettings.neuralVoice}
                    onChange={(e) => setVoiceSettings({ ...voiceSettings, neuralVoice: e.target.value as any })}
                    className="w-full bg-[#161824] border border-[#2b2e40] rounded px-3 py-1.5 text-white text-xs"
                  >
                    <option value="onyx">Onyx (Deep, authoritative sports anchor - Recommended)</option>
                    <option value="echo">Echo (Crisp, fast-break studio analyst)</option>
                    <option value="alloy">Alloy (Balanced, articulate broadcast caller)</option>
                  </select>
                </div>
              </div>
            ) : (
              <div className="bg-[#10121b] border border-[#232638] p-4 rounded-lg space-y-3 font-mono text-xs">
                <div>
                  <label className="block text-[11px] text-gray-400 mb-1">
                    Select Filtered Natural Human Voice:
                  </label>
                  <select
                    value={voiceSettings.selectedBrowserVoiceUri}
                    onChange={(e) => setVoiceSettings({ ...voiceSettings, selectedBrowserVoiceUri: e.target.value })}
                    className="w-full bg-[#161824] border border-[#2b2e40] rounded px-3 py-2 text-white text-xs"
                  >
                    {humanVoices.length > 0 ? (
                      humanVoices.map((v) => (
                        <option key={v.voiceURI} value={v.voiceURI}>
                          {v.name} ({v.lang})
                        </option>
                      ))
                    ) : (
                      <option value="">Default High-Quality Natural Voice</option>
                    )}
                  </select>
                  <span className="text-[10px] text-gray-500 mt-1 block">
                    Robotic legacy voices (Microsoft Sam, Fred, Albert) are automatically filtered out.
                  </span>
                </div>
              </div>
            )}

            {/* Test Voice & Action Buttons */}
            <div className="flex items-center justify-between pt-2 border-t border-[#232638]">
              <button
                type="button"
                onClick={handleTestVoice}
                className="text-xs text-amber-400 hover:text-amber-300 flex items-center space-x-1 font-mono font-bold"
              >
                <Play className="w-3.5 h-3.5 fill-amber-400" />
                <span>Test Voice Sample</span>
              </button>

              <div className="flex items-center space-x-2">
                <button
                  type="button"
                  onClick={() => setShowSettings(false)}
                  className="bg-[#1c1e2b] text-gray-300 text-xs px-3 py-2 rounded"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="bg-[#CC0000] hover:bg-red-700 text-white font-['Oswald'] text-xs font-bold uppercase tracking-wider px-4 py-2 rounded shadow flex items-center space-x-1"
                >
                  {savedFeedback ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-300" />
                      <span>Saved!</span>
                    </>
                  ) : (
                    <span>Save Settings</span>
                  )}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}
    </>
  );
};
