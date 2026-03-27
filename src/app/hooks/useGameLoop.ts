"use client";
import { useRef, useEffect, useState, useCallback } from "react";
import { GameState, createInitialState, tick, setDirection, Direction } from "../game-engine";
import { renderFrame } from "../lib/renderer";
import { computeBotDirection } from "../lib/ai-bot";
import { GameConfig, PlayerConfig } from "../lib/types";

export interface DirectionQueue {
  [playerIndex: number]: Direction[];
}

export interface GameLoopResult {
  state: GameState | null;
  hudData: HudData | null;
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  directionQueueRef: React.RefObject<DirectionQueue>;
  restart: () => void;
  togglePause: () => void;
  isPaused: boolean;
}

export interface HudData {
  snakes: { score: number; alive: boolean; kills: number; combo: number; speed: number; ghostMode: boolean }[];
  tick: number;
  gameOver: boolean;
  winner: number | null;
}

export function useGameLoop(config: GameConfig | null): GameLoopResult {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef<GameState | null>(null);
  const rafRef = useRef<number>(0);
  const lastTickRef = useRef<number>(0);
  const isPausedRef = useRef(false);
  const [isPaused, setIsPaused] = useState(false);
  const [hudData, setHudData] = useState<HudData | null>(null);
  const configRef = useRef<GameConfig | null>(null);
  const directionQueueRef = useRef<DirectionQueue>({});

  configRef.current = config;

  const initGame = useCallback(() => {
    if (!config) return;
    const state = createInitialState(config.gridSize, config.players.filter(p => p.isActive).length);
    stateRef.current = state;
    lastTickRef.current = performance.now();
    directionQueueRef.current = {};
    isPausedRef.current = false;
    setIsPaused(false);
    updateHud(state);
  }, [config]);

  const updateHud = (state: GameState) => {
    setHudData({
      snakes: state.snakes.map(s => ({
        score: s.score,
        alive: s.alive,
        kills: s.kills,
        combo: s.combo,
        speed: s.speed,
        ghostMode: s.ghostMode,
      })),
      tick: state.tick,
      gameOver: state.gameOver,
      winner: state.winner,
    });
  };

  const restart = useCallback(() => {
    initGame();
  }, [initGame]);

  const togglePause = useCallback(() => {
    isPausedRef.current = !isPausedRef.current;
    setIsPaused(isPausedRef.current);
    if (!isPausedRef.current) {
      lastTickRef.current = performance.now();
    }
  }, []);

  useEffect(() => {
    if (!config) {
      stateRef.current = null;
      setHudData(null);
      return;
    }

    initGame();
    let hudUpdateCounter = 0;

    const loop = (now: number) => {
      rafRef.current = requestAnimationFrame(loop);
      const state = stateRef.current;
      const canvas = canvasRef.current;
      if (!state || !canvas) return;

      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      if (!isPausedRef.current && !state.gameOver) {
        const elapsed = now - lastTickRef.current;
        const tickRate = (config.tickRate || 120) / (getMaxSpeed(state));

        if (elapsed >= tickRate) {
          // Process direction queues
          const queue = directionQueueRef.current;
          for (const key in queue) {
            const idx = parseInt(key);
            if (queue[idx] && queue[idx].length > 0) {
              const dir = queue[idx].shift()!;
              if (state.snakes[idx]) {
                setDirection(state.snakes[idx], dir);
              }
            }
          }

          // Compute bot directions
          const players = configRef.current?.players || [];
          for (let i = 0; i < players.length; i++) {
            if (!players[i].isHuman && players[i].isActive) {
              computeBotDirection(state, i);
            }
          }

          tick(state);
          lastTickRef.current = now;

          // Throttled HUD updates
          hudUpdateCounter++;
          if (hudUpdateCounter % 3 === 0 || state.gameOver) {
            updateHud(state);
          }
        }
      }

      renderFrame(ctx, canvas, state, now);

      // Draw pause overlay
      if (isPausedRef.current) {
        const dpr = window.devicePixelRatio || 1;
        ctx.save();
        ctx.scale(dpr, dpr);
        const w = canvas.clientWidth;
        const h = canvas.clientHeight;
        ctx.fillStyle = "rgba(0, 0, 0, 0.6)";
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 36px system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("PAUSED", w / 2, h / 2 - 20);
        ctx.font = "16px system-ui, sans-serif";
        ctx.fillStyle = "#94a3b8";
        ctx.fillText("Press ESC to resume", w / 2, h / 2 + 20);
        ctx.restore();
      }
    };

    rafRef.current = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(rafRef.current);
    };
  }, [config, initGame]);

  return {
    state: stateRef.current,
    hudData,
    canvasRef,
    directionQueueRef,
    restart,
    togglePause,
    isPaused,
  };
}

function getMaxSpeed(state: GameState): number {
  let max = 1;
  for (const s of state.snakes) {
    if (s.alive && s.speed > max) max = s.speed;
  }
  return max;
}
