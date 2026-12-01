import { useState, useEffect } from 'react';
import { boomerVoice, type VoiceSettings } from '../utils/audioBroadcast';
import { Mic, X, Play, Check } from 'lucide-react';

interface VoiceStudioModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const VoiceStudioModal = ({ isOpen, onClose }: VoiceStudioModalProps) => {
  const [voiceSettings, setVoiceSettings] = useState<VoiceSettings>(boomerVoice.getSettings());
  const [humanVoices, setHumanVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [savedFeedback, setSavedFeedback] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setVoiceSettings(boomerVoice.getSettings());
      setHumanVoices(boomerVoice.getAvailableHumanVoices());
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    boomerVoice.saveSettings(voiceSettings);
    setSavedFeedback(true);
    setTimeout(() => {
      setSavedFeedback(false);
      onClose();
    }, 1200);
  };

  const handleTestVoice = () => {
    boomerVoice.saveSettings(voiceSettings);
    boomerVoice.speak(
      "Boo-yah! This is Boomer 'Overclock' Hayes, testing the broadcast microphone live on the AISPN sports desk!"
    );
  };

  return (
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
            onClick={onClose}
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
                Authentic deep human radio broadcaster voice (Boomer Hayes Neural). 100% natural, non-robotic.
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
              <label className="block text-[11px] text-gray-400 mb-1">Neural Broadcaster Voice</label>
              <select
                value={voiceSettings.neuralVoice}
                onChange={(e) => setVoiceSettings({ ...voiceSettings, neuralVoice: e.target.value as any })}
                className="w-full bg-[#161824] border border-[#2b2e40] rounded px-3 py-2 text-white text-xs font-mono"
              >
                <option value="guy">🎙️ Boomer Hayes Classic (Deep, Charismatic Sports Anchor — Recommended)</option>
                <option value="christopher">🎙️ Christopher Neural (Authoritative, Serious Breaking News Anchor)</option>
                <option value="andrew">🎙️ Andrew Multilingual (Warm, Articulate Play-by-Play Announcer)</option>
                <option value="eric">🎙️ Eric Neural (High Energy, Fast-Break Color Commentator)</option>
                <option value="onyx">⚡ OpenAI Onyx (Requires OpenAI API Key)</option>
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
              onClick={onClose}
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
  );
};
