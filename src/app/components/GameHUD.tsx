"use client";
import { HudData } from "../hooks/useGameLoop";
import { PlayerConfig } from "../lib/types";
import { SNAKE_COLORS } from "../lib/constants";

interface GameHUDProps {
  hudData: HudData;
  players: PlayerConfig[];
  isPaused: boolean;
  onPause: () => void;
  isMuted: boolean;
  onToggleMute: () => void;
}

export default function GameHUD({ hudData, players, isPaused, onPause, isMuted, onToggleMute }: GameHUDProps) {
  const elapsed = Math.floor((hudData.tick * 120) / 1000);
  const mins = Math.floor(elapsed / 60).toString().padStart(2, "0");
  const secs = (elapsed % 60).toString().padStart(2, "0");

  return (
    <div className="absolute inset-0 pointer-events-none">
      {/* Top bar */}
      <div className="flex items-start justify-between p-3 gap-2">
        {/* Player scores */}
        <div className="flex gap-2 flex-wrap">
          {players.filter(p => p.isActive).map((player, i) => {
            const snake = hudData.snakes[i];
            if (!snake) return null;
            const colors = SNAKE_COLORS[player.slot] || SNAKE_COLORS[0];

            return (
              <div
                key={i}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg backdrop-blur-sm transition-opacity ${
                  snake.alive ? "bg-black/50" : "bg-black/30 opacity-50"
                }`}
              >
                <div
                  className="w-3 h-3 rounded-full"
                  style={{
                    backgroundColor: colors.color,
                    boxShadow: snake.alive ? `0 0 8px ${colors.color}` : "none",
                  }}
                />
                <span className="text-xs text-white/70">{player.name}</span>
                <span className="text-sm font-bold text-white">{snake.score}</span>
                {snake.combo > 1 && snake.alive && (
                  <span
                    className="text-xs font-bold animate-pulse"
                    style={{ color: "#fbbf24" }}
                  >
                    x{snake.combo}
                  </span>
                )}
                {snake.kills > 0 && (
                  <span className="text-xs text-red-400">{snake.kills}💀</span>
                )}
                {snake.ghostMode && snake.alive && (
                  <span className="text-xs">👻</span>
                )}
                {snake.speed > 1 && snake.alive && (
                  <span className="text-xs">⚡</span>
                )}
                {!snake.alive && (
                  <span className="text-xs text-red-400 font-bold">OUT</span>
                )}
              </div>
            );
          })}
        </div>

        {/* Timer + controls */}
        <div className="flex items-center gap-2">
          <span className="text-sm font-mono text-white/50 bg-black/40 px-2 py-1 rounded backdrop-blur-sm">
            {mins}:{secs}
          </span>
          <button
            onClick={onToggleMute}
            className="pointer-events-auto text-sm bg-black/40 hover:bg-black/60 px-2 py-1 rounded backdrop-blur-sm text-white/50 hover:text-white/80 transition-colors"
          >
            {isMuted ? "🔇" : "🔊"}
          </button>
          <button
            onClick={onPause}
            className="pointer-events-auto text-sm bg-black/40 hover:bg-black/60 px-2 py-1 rounded backdrop-blur-sm text-white/50 hover:text-white/80 transition-colors"
          >
            {isPaused ? "▶" : "⏸"}
          </button>
        </div>
      </div>
    </div>
  );
}
