"use client";
import { useState } from "react";
import { GameConfig, GameMode, PlayerConfig } from "../lib/types";
import { GRID_SIZE, BASE_TICK_RATE, PLAYER_NAMES, BOT_NAMES, CONTROL_LABELS, SNAKE_COLORS } from "../lib/constants";

interface LobbyScreenProps {
  onStart: (config: GameConfig) => void;
}

const MODES: { id: GameMode; name: string; desc: string; icon: string; players: string }[] = [
  { id: "solo-ai", name: "Solo vs AI", desc: "Test your skills against smart bots", icon: "🤖", players: "1 Human + Bots" },
  { id: "1v1", name: "1v1 Local", desc: "Challenge a friend on the same keyboard", icon: "⚔️", players: "2 Humans" },
  { id: "ffa", name: "Free-for-All", desc: "Chaotic 4-player battle royale", icon: "🏟️", players: "2-4 Players" },
];

function getDefaultPlayers(mode: GameMode): PlayerConfig[] {
  switch (mode) {
    case "solo-ai":
      return [
        { slot: 0, isHuman: true, isActive: true, name: PLAYER_NAMES[0], controlScheme: CONTROL_LABELS[0] },
        { slot: 1, isHuman: false, isActive: true, name: BOT_NAMES[0], controlScheme: "AI" },
        { slot: 2, isHuman: false, isActive: true, name: BOT_NAMES[1], controlScheme: "AI" },
        { slot: 3, isHuman: false, isActive: false, name: BOT_NAMES[2], controlScheme: "AI" },
      ];
    case "1v1":
      return [
        { slot: 0, isHuman: true, isActive: true, name: PLAYER_NAMES[0], controlScheme: CONTROL_LABELS[0] },
        { slot: 1, isHuman: true, isActive: true, name: PLAYER_NAMES[1], controlScheme: CONTROL_LABELS[1] },
        { slot: 2, isHuman: false, isActive: false, name: BOT_NAMES[0], controlScheme: "AI" },
        { slot: 3, isHuman: false, isActive: false, name: BOT_NAMES[1], controlScheme: "AI" },
      ];
    case "ffa":
      return [
        { slot: 0, isHuman: true, isActive: true, name: PLAYER_NAMES[0], controlScheme: CONTROL_LABELS[0] },
        { slot: 1, isHuman: true, isActive: true, name: PLAYER_NAMES[1], controlScheme: CONTROL_LABELS[1] },
        { slot: 2, isHuman: false, isActive: true, name: BOT_NAMES[0], controlScheme: "AI" },
        { slot: 3, isHuman: false, isActive: true, name: BOT_NAMES[1], controlScheme: "AI" },
      ];
  }
}

export default function LobbyScreen({ onStart }: LobbyScreenProps) {
  const [selectedMode, setSelectedMode] = useState<GameMode | null>(null);
  const [players, setPlayers] = useState<PlayerConfig[]>([]);

  const handleModeSelect = (mode: GameMode) => {
    setSelectedMode(mode);
    setPlayers(getDefaultPlayers(mode));
  };

  const togglePlayer = (index: number) => {
    setPlayers(prev => prev.map((p, i) =>
      i === index ? { ...p, isActive: !p.isActive } : p
    ));
  };

  const toggleHumanBot = (index: number) => {
    setPlayers(prev => prev.map((p, i) => {
      if (i !== index) return p;
      const isHuman = !p.isHuman;
      return {
        ...p,
        isHuman,
        name: isHuman ? PLAYER_NAMES[p.slot] : BOT_NAMES[p.slot],
        controlScheme: isHuman ? CONTROL_LABELS[p.slot] : "AI",
      };
    }));
  };

  const activeCount = players.filter(p => p.isActive).length;

  const handleStart = () => {
    if (!selectedMode || activeCount < 2) return;
    onStart({
      mode: selectedMode,
      players,
      gridSize: GRID_SIZE,
      tickRate: BASE_TICK_RATE,
    });
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-6 select-none">
      {/* Title */}
      <h1
        className="text-5xl md:text-7xl font-black tracking-tighter mb-2"
        style={{
          color: "#00ff87",
          textShadow: "0 0 20px rgba(0, 255, 135, 0.5), 0 0 60px rgba(0, 255, 135, 0.2)",
        }}
      >
        SNAKE ARENA
      </h1>
      <p className="text-white/40 mb-10 text-sm tracking-widest uppercase">Multiplayer Competitive Snake</p>

      {/* Mode selection */}
      <div className="flex gap-4 mb-8 flex-wrap justify-center">
        {MODES.map((mode, idx) => (
          <button
            key={mode.id}
            onClick={() => handleModeSelect(mode.id)}
            className={`group flex flex-col items-center p-5 rounded-xl border transition-all duration-200 w-48 ${
              selectedMode === mode.id
                ? "border-[#00ff87]/60 bg-[#00ff87]/10 scale-105"
                : "border-white/10 bg-[#1a1a2e] hover:border-white/20 hover:scale-102"
            }`}
            style={{ animationDelay: `${idx * 100}ms` }}
          >
            <span className="text-3xl mb-2">{mode.icon}</span>
            <span className="font-bold text-white text-sm">{mode.name}</span>
            <span className="text-white/40 text-xs mt-1 text-center">{mode.desc}</span>
            <span className="text-white/30 text-xs mt-2">{mode.players}</span>
          </button>
        ))}
      </div>

      {/* Player config */}
      {selectedMode && (
        <div className="w-full max-w-xl mb-8 animate-[fadeIn_0.3s_ease-out]">
          <h2 className="text-sm uppercase tracking-wider text-white/40 mb-3 text-center">Players</h2>
          <div className="grid grid-cols-2 gap-3">
            {players.map((player, i) => {
              const colors = SNAKE_COLORS[player.slot];
              return (
                <div
                  key={i}
                  className={`flex items-center gap-3 p-3 rounded-lg border transition-all ${
                    player.isActive
                      ? "border-white/15 bg-[#1a1a2e]"
                      : "border-white/5 bg-[#12121a] opacity-40"
                  }`}
                >
                  <div
                    className="w-4 h-4 rounded-full shrink-0"
                    style={{
                      backgroundColor: player.isActive ? colors.color : "#333",
                      boxShadow: player.isActive ? `0 0 8px ${colors.color}40` : "none",
                    }}
                  />
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-white truncate">{player.name}</div>
                    <div className="text-xs text-white/40">{player.controlScheme}</div>
                  </div>
                  <div className="flex gap-1.5 shrink-0">
                    {/* Only allow toggling human/bot for FFA mode slots > 0 */}
                    {selectedMode === "ffa" && (
                      <button
                        onClick={() => toggleHumanBot(i)}
                        className="text-xs px-2 py-1 rounded bg-white/5 hover:bg-white/10 text-white/60 transition-colors"
                        disabled={!player.isActive}
                      >
                        {player.isHuman ? "👤" : "🤖"}
                      </button>
                    )}
                    {/* Allow toggling active for optional slots */}
                    {((selectedMode === "solo-ai" && i >= 2) || (selectedMode === "ffa" && i >= 2)) && (
                      <button
                        onClick={() => togglePlayer(i)}
                        className={`text-xs px-2 py-1 rounded transition-colors ${
                          player.isActive
                            ? "bg-[#00ff87]/20 text-[#00ff87] hover:bg-[#00ff87]/30"
                            : "bg-white/5 text-white/40 hover:bg-white/10"
                        }`}
                      >
                        {player.isActive ? "ON" : "OFF"}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Start button */}
      {selectedMode && (
        <button
          onClick={handleStart}
          disabled={activeCount < 2}
          className={`px-10 py-3 rounded-xl font-bold text-lg transition-all duration-200 ${
            activeCount >= 2
              ? "bg-[#00ff87] text-[#0a0a0f] hover:scale-105 hover:shadow-[0_0_30px_rgba(0,255,135,0.4)] active:scale-95"
              : "bg-white/10 text-white/30 cursor-not-allowed"
          }`}
        >
          START GAME
        </button>
      )}

      {/* Controls hint */}
      <div className="mt-8 text-center text-white/20 text-xs space-y-1">
        <p>P1: WASD &nbsp;&nbsp; P2: Arrow Keys &nbsp;&nbsp; P3: IJKL &nbsp;&nbsp; P4: Numpad</p>
        <p>ESC to pause</p>
      </div>
    </div>
  );
}
