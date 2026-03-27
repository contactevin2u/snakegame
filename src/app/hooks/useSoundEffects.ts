"use client";
import { useRef, useState, useCallback } from "react";

export function useSoundEffects() {
  const ctxRef = useRef<AudioContext | null>(null);
  const [isMuted, setMuted] = useState(false);
  const mutedRef = useRef(false);

  const getCtx = useCallback(() => {
    if (!ctxRef.current) {
      ctxRef.current = new AudioContext();
    }
    if (ctxRef.current.state === "suspended") {
      ctxRef.current.resume();
    }
    return ctxRef.current;
  }, []);

  const playTone = useCallback(
    (freq: number, duration: number, type: OscillatorType = "sine", volume = 0.15) => {
      if (mutedRef.current) return;
      try {
        const ctx = getCtx();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, ctx.currentTime);
        gain.gain.setValueAtTime(volume, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime);
        osc.stop(ctx.currentTime + duration);
      } catch {}
    },
    [getCtx]
  );

  const playEat = useCallback(() => {
    playTone(400, 0.08, "sine", 0.12);
    setTimeout(() => playTone(600, 0.08, "sine", 0.1), 40);
  }, [playTone]);

  const playDeath = useCallback(() => {
    playTone(200, 0.3, "sawtooth", 0.1);
    setTimeout(() => playTone(100, 0.4, "sawtooth", 0.08), 100);
  }, [playTone]);

  const playPowerUp = useCallback(() => {
    playTone(500, 0.1, "sine", 0.1);
    setTimeout(() => playTone(700, 0.1, "sine", 0.1), 60);
    setTimeout(() => playTone(900, 0.15, "sine", 0.1), 120);
  }, [playTone]);

  const playGameOver = useCallback(() => {
    playTone(600, 0.2, "triangle", 0.15);
    setTimeout(() => playTone(400, 0.2, "triangle", 0.12), 200);
    setTimeout(() => playTone(200, 0.5, "triangle", 0.1), 400);
  }, [playTone]);

  const toggleMute = useCallback(() => {
    mutedRef.current = !mutedRef.current;
    setMuted(mutedRef.current);
  }, []);

  return { playEat, playDeath, playPowerUp, playGameOver, isMuted, toggleMute };
}
