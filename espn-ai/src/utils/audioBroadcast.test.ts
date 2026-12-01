import { describe, it, expect, vi } from 'vitest';
import { sfx, boomerVoice } from './audioBroadcast';

describe('AISPN Sound FX & Voice Engine', () => {
  it('manages mute toggle state correctly', () => {
    expect(sfx.getIsMuted()).toBe(false);
    sfx.setMuted(true);
    expect(sfx.getIsMuted()).toBe(true);
    sfx.setMuted(false);
    expect(sfx.getIsMuted()).toBe(false);
  });

  it('subscribes listeners to voice broadcast state', () => {
    const mockListener = vi.fn();
    const unsubscribe = boomerVoice.subscribe(mockListener);

    expect(mockListener).toHaveBeenCalledWith({
      isPlaying: false,
      currentText: '',
      speaker: 'Boomer "Overclock" Hayes',
      audioMode: 'browser-human',
    });

    unsubscribe();
  });

  it('handles stop and reset gracefully', () => {
    boomerVoice.stop();
    expect(boomerVoice.getIsSpeaking()).toBe(false);
    expect(boomerVoice.getCurrentText()).toBe('');
  });
});
