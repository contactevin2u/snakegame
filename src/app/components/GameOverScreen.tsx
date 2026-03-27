"use client";
import { HudData } from "../hooks/useGameLoop";
import { PlayerConfig } from "../lib/types";
import { SNAKE_COLORS } from "../lib/constants";

interface GameOverScreenProps {
  hudData: HudData;
  players: PlayerConfig[];
  onRestart: () => void;
  onBackToLobby: () => void;
}

export default function GameOverScreen({ hudData, players, onRestart, onBackToLobby }: GameOverScreenProps) {
  const activePlayers = players.filter(p => p.isActive);
  const winner = hudData.winner;

  // Sort players by score for ranking
  const ranked = activePlayers
    .map((p, i) => ({ player: p, stats: hudData.snakes[i], index: i }))
    .sort((a, b) => (b.stats?.score || 0) - (a.stats?.score || 0));

  const winnerConfig = winner !== null ? activePlayers[winner] : null;
  const winnerColors = winner !== null && winnerConfig ? SNAKE_COLORS[winnerConfig.slot] : null;

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center animate-[fadeIn_0.3s_ease-out]">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/70 backdrop-blur-md" />

      {/* Content */}
      <div className="relative z-10 flex flex-col items-center max-w-md w-full mx-4">
        {/* Winner announcement */}
        <div className="text-center mb-6">
          {winnerConfig ? (
            <>
              <h2
                className="text-4xl font-black mb-2"
                style={{
                  color: winnerColors?.color,
                  textShadow: `0 0 20px ${winnerColors?.color}80`,
                }}
              >
                {winnerConfig.name.toUpperCase()} WINS!
              </h2>
              <p className="text-white/40 text-sm">🏆 Champion of the Arena</p>
            </>
          ) : (
            <>
              <h2 className="text-4xl font-black text-white mb-2">DRAW!</h2>
              <p className="text-white/40 text-sm">No survivors...</p>
            </>
          )}
        </div>

        {/* Stats table */}
        <div className="w-full bg-[#1a1a2e] border border-white/10 rounded-xl overflow-hidden mb-6">
          <div className="grid grid-cols-5 gap-2 px-4 py-2 border-b border-white/5 text-xs text-white/30 uppercase tracking-wider">
            <span className="col-span-2">Player</span>
            <span className="text-center">Score</span>
            <span className="text-center">Kills</span>
            <span className="text-center">Status</span>
          </div>
          {ranked.map(({ player, stats }, i) => {
            const colors = SNAKE_COLORS[player.slot];
            const isWinner = winner !== null && player.slot === activePlayers[winner]?.slot;
            return (
              <div
                key={i}
                className={`grid grid-cols-5 gap-2 px-4 py-3 items-center ${
                  isWinner ? "bg-white/5" : ""
                } ${i < ranked.length - 1 ? "border-b border-white/5" : ""}`}
              >
                <div className="col-span-2 flex items-center gap-2">
                  <span className="text-white/30 text-xs w-4">{i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : "#4"}</span>
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: colors.color }}
                  />
                  <span className="text-sm text-white truncate">{player.name}</span>
                  {!player.isHuman && <span className="text-xs text-white/20">🤖</span>}
                </div>
                <span className="text-center text-sm font-bold text-white">{stats?.score || 0}</span>
                <span className="text-center text-sm text-red-400">{stats?.kills || 0}</span>
                <span className={`text-center text-xs ${stats?.alive ? "text-[#00ff87]" : "text-red-400"}`}>
                  {stats?.alive ? "ALIVE" : "DEAD"}
                </span>
              </div>
            );
          })}
        </div>

        {/* Action buttons */}
        <div className="flex gap-3">
          <button
            onClick={onRestart}
            className="px-6 py-2.5 rounded-lg font-bold text-sm bg-[#00ff87] text-[#0a0a0f] hover:scale-105 active:scale-95 transition-transform"
          >
            REMATCH
          </button>
          <button
            onClick={onBackToLobby}
            className="px-6 py-2.5 rounded-lg font-bold text-sm border border-white/20 text-white/70 hover:bg-white/5 hover:scale-105 active:scale-95 transition-all"
          >
            LOBBY
          </button>
        </div>
      </div>
    </div>
  );
}
