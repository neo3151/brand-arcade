// AISPN Sound Design & Boomer "Overclock" Hayes Voice Broadcast Engine

class SoundEffectsEngine {
  private ctx: AudioContext | null = null;
  private isMuted: boolean = false;

  private getAudioContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioContextClass) {
        this.ctx = new AudioContextClass();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    return this.ctx;
  }

  public setMuted(muted: boolean) {
    this.isMuted = muted;
  }

  public getIsMuted(): boolean {
    return this.isMuted;
  }

  // 1. The Iconic SportsCenter Theme Jingle (Da-da-da, da-da-da!)
  public playSportsCenterJingle() {
    if (this.isMuted) return;
    const ctx = this.getAudioContext();
    if (!ctx) return;

    const notes = [
      { freq: 261.63, start: 0.0, dur: 0.12 }, // C4
      { freq: 329.63, start: 0.14, dur: 0.12 }, // E4
      { freq: 392.00, start: 0.28, dur: 0.22 }, // G4
      { freq: 523.25, start: 0.54, dur: 0.35 }, // C5
    ];

    notes.forEach(({ freq, start, dur }) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, ctx.currentTime + start);

      gain.gain.setValueAtTime(0, ctx.currentTime + start);
      gain.gain.linearRampToValueAtTime(0.28, ctx.currentTime + start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + start + dur);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(ctx.currentTime + start);
      osc.stop(ctx.currentTime + start + dur + 0.05);
    });
  }

  // 2. Stadium Buzzer Horn (Game Over / Finals Victory)
  public playBuzzerHorn() {
    if (this.isMuted) return;
    const ctx = this.getAudioContext();
    if (!ctx) return;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(140, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(110, ctx.currentTime + 0.8);

    gain.gain.setValueAtTime(0.3, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.8);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.85);
  }

  // 3. Referee Whistle (Turnovers / Fumbles)
  public playRefereeWhistle() {
    if (this.isMuted) return;
    const ctx = this.getAudioContext();
    if (!ctx) return;

    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();

    osc1.type = 'sine';
    osc2.type = 'triangle';
    osc1.frequency.setValueAtTime(2600, ctx.currentTime);
    osc2.frequency.setValueAtTime(2850, ctx.currentTime);

    gain.gain.setValueAtTime(0.18, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.25, ctx.currentTime + 0.1);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);

    osc1.connect(gain);
    osc2.connect(gain);
    gain.connect(ctx.destination);

    osc1.start(ctx.currentTime);
    osc2.start(ctx.currentTime);
    osc1.stop(ctx.currentTime + 0.38);
    osc2.stop(ctx.currentTime + 0.38);
  }

  // 4. Stadium Roar / Crowd Cheer
  public playCrowdCheer() {
    if (this.isMuted) return;
    const ctx = this.getAudioContext();
    if (!ctx) return;

    const bufferSize = ctx.sampleRate * 1.5;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(800, ctx.currentTime);
    filter.frequency.linearRampToValueAtTime(1400, ctx.currentTime + 0.6);
    filter.frequency.linearRampToValueAtTime(500, ctx.currentTime + 1.5);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.01, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.18, ctx.currentTime + 0.3);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.5);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    noise.start(ctx.currentTime);
    noise.stop(ctx.currentTime + 1.55);
  }

  // 5. Card Flip / Click Swoosh
  public playCardFlipSwoosh() {
    if (this.isMuted) return;
    const ctx = this.getAudioContext();
    if (!ctx) return;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(320, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(680, ctx.currentTime + 0.12);

    gain.gain.setValueAtTime(0.12, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.12);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.14);
  }

  // 6. Heavy Combat / Tackle Impact Punch (CGI Highlight Impact)
  public playHeavyImpact() {
    if (this.isMuted) return;
    const ctx = this.getAudioContext();
    if (!ctx) return;

    // Sub-bass thud
    const osc = ctx.createOscillator();
    const oscGain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(150, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(35, ctx.currentTime + 0.28);

    oscGain.gain.setValueAtTime(0.45, ctx.currentTime);
    oscGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);

    osc.connect(oscGain);
    oscGain.connect(ctx.destination);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.32);

    // Punch transient noise crack
    const buffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.12), ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.025));
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.35, ctx.currentTime);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.12);

    noise.connect(noiseGain);
    noiseGain.connect(ctx.destination);
    noise.start(ctx.currentTime);
  }
}

export const sfx = new SoundEffectsEngine();

// ==============================================================
// Boomer "Overclock" Hayes Human Voice Engine
// ==============================================================
export type BroadcastStateListener = (state: {
  isPlaying: boolean;
  currentText: string;
  speaker: string;
  audioMode: 'neural-studio' | 'browser-human';
}) => void;

export interface VoiceSettings {
  mode: 'neural-studio' | 'browser-human';
  neuralVoice: 'guy' | 'christopher' | 'andrew' | 'eric' | 'onyx' | 'echo' | 'alloy' | string;
  apiKey: string;
  selectedBrowserVoiceUri: string;
}

class BoomerVoiceBroadcaster {
  private isSpeaking: boolean = false;
  private currentText: string = '';
  private currentSpeaker: string = 'Boomer "Overclock" Hayes';
  private currentAudioElement: HTMLAudioElement | null = null;
  private listeners: Set<BroadcastStateListener> = new Set();
  private availableHumanVoices: SpeechSynthesisVoice[] = [];

  constructor() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      this.initBrowserVoices();
      window.speechSynthesis.onvoiceschanged = () => {
        this.initBrowserVoices();
      };
    }
  }

  private initBrowserVoices() {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const all = window.speechSynthesis.getVoices();

    // Filter out all robotic novelty voices
    const roboticNames = [
      'albert', 'bad news', 'bahh', 'bells', 'boing', 'bubbles', 'cellos',
      'deranged', 'good news', 'hysterical', 'pipe organ', 'trinoids',
      'whisper', 'zarvox', 'microsoft sam', 'microsoft david', 'fred',
      'junior', 'ralph', 'organ', 'wobble', 'jester'
    ];

    const humanVoices = all.filter((v) => {
      if (!v.lang.startsWith('en')) return false;
      const lower = v.name.toLowerCase();
      return !roboticNames.some((robot) => lower.includes(robot));
    });

    // Sort so top natural voices are ranked first
    humanVoices.sort((a, b) => {
      const aName = a.name.toLowerCase();
      const bName = b.name.toLowerCase();

      const getScore = (name: string) => {
        if (name.includes('natural')) return 100;
        if (name.includes('google us') || name.includes('google uk')) return 90;
        if (name.includes('enhanced') || name.includes('premium')) return 85;
        if (name.includes('daniel') || name.includes('evan') || name.includes('nathan')) return 80;
        if (name.includes('us english') || name.includes('en-us')) return 70;
        return 50;
      };

      return getScore(bName) - getScore(aName);
    });

    this.availableHumanVoices = humanVoices;
  }

  public getAvailableHumanVoices(): SpeechSynthesisVoice[] {
    if (this.availableHumanVoices.length === 0) {
      this.initBrowserVoices();
    }
    return this.availableHumanVoices;
  }

  public getSettings(): VoiceSettings {
    if (typeof window === 'undefined') {
      return {
        mode: 'browser-human',
        neuralVoice: 'onyx',
        apiKey: '',
        selectedBrowserVoiceUri: '',
      };
    }
    const saved = localStorage.getItem('aispn_voice_settings');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Failed to parse voice settings', e);
      }
    }
    return {
      mode: 'neural-studio',
      neuralVoice: 'guy',
      apiKey: '',
      selectedBrowserVoiceUri: '',
    };
  }

  public saveSettings(settings: VoiceSettings) {
    if (typeof window === 'undefined') return;
    localStorage.setItem('aispn_voice_settings', JSON.stringify(settings));
  }

  public subscribe(listener: BroadcastStateListener) {
    this.listeners.add(listener);
    const settings = this.getSettings();
    listener({
      isPlaying: this.isSpeaking,
      currentText: this.currentText,
      speaker: this.currentSpeaker,
      audioMode: settings.mode,
    });
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notify() {
    const settings = this.getSettings();
    this.listeners.forEach((listener) => {
      listener({
        isPlaying: this.isSpeaking,
        currentText: this.currentText,
        speaker: this.currentSpeaker,
        audioMode: settings.mode,
      });
    });
  }

  public async speak(text: string, options?: { speaker?: string; playJingle?: boolean }) {
    if (typeof window === 'undefined') return;

    this.stop();

    if (options?.playJingle !== false) {
      sfx.playSportsCenterJingle();
    }

    this.currentText = text;
    this.currentSpeaker = options?.speaker || 'Boomer "Overclock" Hayes';

    const settings = this.getSettings();

    // 1. High-Fidelity Human Neural Broadcaster (Zero key required, 100% human-quality speech)
    let enteredKey = settings.apiKey.trim();
    if (enteredKey && (enteredKey.startsWith('proj-') || enteredKey.startsWith('proj_')) && !enteredKey.startsWith('sk-')) {
      enteredKey = `sk-${enteredKey}`;
    }

    if (settings.mode !== 'browser-human') {
      try {
        const response = await fetch('http://localhost:3001/api/tts/speak', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            text,
            voice: settings.neuralVoice || 'guy', // 'onyx' = deep resonant sports broadcaster
            apiKey: enteredKey || undefined,
            speed: 1.05,
          }),
        });

        if (response.ok) {
          const blob = await response.blob();
          const audioUrl = URL.createObjectURL(blob);
          const audio = new Audio(audioUrl);
          this.currentAudioElement = audio;

          audio.onplay = () => {
            this.isSpeaking = true;
            this.notify();
          };

          audio.onended = () => {
            this.isSpeaking = false;
            this.currentText = '';
            URL.revokeObjectURL(audioUrl);
            this.notify();
          };

          audio.onerror = () => {
            this.isSpeaking = false;
            this.fallbackToBrowserSpeech(text);
          };

          setTimeout(() => {
            audio.play().catch(() => this.fallbackToBrowserSpeech(text));
          }, options?.playJingle !== false ? 350 : 0);
          return;
        }
      } catch (e) {
        console.warn('Neural TTS request failed, using high-definition browser voice:', e);
      }
    }

    // 2. High-Definition Browser Voice fallback
    setTimeout(() => {
      this.fallbackToBrowserSpeech(text);
    }, options?.playJingle !== false ? 350 : 0);
  }

  private fallbackToBrowserSpeech(text: string) {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

    const utterance = new SpeechSynthesisUtterance(text);
    const settings = this.getSettings();
    const humanVoices = this.getAvailableHumanVoices();

    // Pick user selected voice or top ranked natural voice
    let selectedVoice: SpeechSynthesisVoice | undefined;
    if (settings.selectedBrowserVoiceUri) {
      selectedVoice = humanVoices.find((v) => v.voiceURI === settings.selectedBrowserVoiceUri);
    }

    if (!selectedVoice) {
      selectedVoice =
        humanVoices.find((v) => v.name.toLowerCase().includes('natural')) ||
        humanVoices.find((v) => v.name.toLowerCase().includes('google us')) ||
        humanVoices.find((v) => v.name.toLowerCase().includes('daniel')) ||
        humanVoices.find((v) => v.name.toLowerCase().includes('enhanced')) ||
        humanVoices[0];
    }

    if (selectedVoice) {
      utterance.voice = selectedVoice;
    }

    // Human sports broadcast delivery: natural pace, resonant pitch
    utterance.rate = 1.02;
    utterance.pitch = 0.95;
    utterance.volume = 1.0;

    utterance.onstart = () => {
      this.isSpeaking = true;
      this.notify();
    };

    utterance.onend = () => {
      this.isSpeaking = false;
      this.currentText = '';
      this.notify();
    };

    utterance.onerror = () => {
      this.isSpeaking = false;
      this.notify();
    };

    window.speechSynthesis.speak(utterance);
  }

  public stop() {
    if (typeof window === 'undefined') return;

    if (this.currentAudioElement) {
      this.currentAudioElement.pause();
      this.currentAudioElement = null;
    }

    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }

    this.isSpeaking = false;
    this.currentText = '';
    this.notify();
  }

  public getIsSpeaking(): boolean {
    return this.isSpeaking;
  }

  public getCurrentText(): string {
    return this.currentText;
  }
}

export const boomerVoice = new BoomerVoiceBroadcaster();
