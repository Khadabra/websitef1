import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Optional, strictly user-activated ambient soundscape using Web Audio API.
 * Never autoplays; starts only after explicit user interaction.
 */
export function useAmbientAudio() {
  const [enabled, setEnabled] = useState(false);
  const ctxRef = useRef<AudioContext | null>(null);
  const gainRef = useRef<GainNode | null>(null);

  const stopAudio = useCallback(() => {
    if (gainRef.current && ctxRef.current) {
      const now = ctxRef.current.currentTime;
      gainRef.current.gain.cancelScheduledValues(now);
      gainRef.current.gain.linearRampToValueAtTime(0.0001, now + 0.25);
    }
    setEnabled(false);
  }, []);

  const toggleAudio = useCallback(() => {
    if (enabled) {
      stopAudio();
      return;
    }

    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!ctxRef.current) {
        const ctx = new AudioCtx();
        const master = ctx.createGain();
        master.gain.value = 0.0001;
        master.connect(ctx.destination);

        // Subtle low wind-tunnel / pitlane harmonic pad
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();

        osc1.type = 'sawtooth';
        osc1.frequency.value = 55; // A1 low mechanical resonance
        osc2.type = 'sine';
        osc2.frequency.value = 110.2;

        filter.type = 'lowpass';
        filter.frequency.value = 160;
        filter.Q.value = 1.4;

        osc1.connect(filter);
        osc2.connect(filter);
        filter.connect(master);

        osc1.start();
        osc2.start();

        ctxRef.current = ctx;
        gainRef.current = master;
      }

      if (ctxRef.current.state === 'suspended') {
        void ctxRef.current.resume();
      }
      if (gainRef.current) {
        const now = ctxRef.current.currentTime;
        gainRef.current.gain.cancelScheduledValues(now);
        gainRef.current.gain.linearRampToValueAtTime(0.035, now + 0.4);
      }
      setEnabled(true);
    } catch {
      setEnabled(false);
    }
  }, [enabled, stopAudio]);

  useEffect(() => {
    return () => {
      if (ctxRef.current) {
        void ctxRef.current.close();
        ctxRef.current = null;
      }
    };
  }, []);

  return { enabled, toggleAudio };
}
