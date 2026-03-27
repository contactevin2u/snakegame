"use client";
import { useState, useEffect, useCallback, useRef } from "react";
import { Screen, GameConfig } from "./lib/types";
import { useGameLoop } from "./hooks/useGameLoop";
import { useInput } from "./hooks/useInput";
import { useSoundEffects } from "./hooks/useSoundEffects";
import GameCanvas from "./components/GameCanvas";
import GameHUD from "./components/GameHUD";
import GameOverScreen from "./components/GameOverScreen";
import LobbyScreen from "./components/LobbyScreen";
import TouchControls from "./components/TouchControls";

export default function Home() {
  const [screen, setScreen] = useState<Screen>("lobby");
  const [gameConfig, setGameConfig] = useState<GameConfig | null>(null);
  const prevGameOverRef = useRef(false);

  const isPlaying = screen === "playing" || screen === "game-over";
  const { hudData, canvasRef, directionQueueRef, restart, togglePause, isPaused } = useGameLoop(
    isPlaying ? gameConfig : null
  );

  const { playEat, playDeath, playPowerUp, playGameOver, isMuted, toggleMute } = useSoundEffects();

  // Sound effects based on state changes
  const prevScoresRef = useRef<number[]>([]);
  const prevAliveRef = useRef<boolean[]>([]);
  const prevPowerUpRef = useRef<boolean[]>([]);

  useEffect(() => {
    if (!hudData) return;

    const scores = hudData.snakes.map(s => s.score);
    const alives = hudData.snakes.map(s => s.alive);

    // Detect food eaten (score increase not from kills)
    for (let i = 0; i < scores.length; i++) {
      const prev = prevScoresRef.current[i] || 0;
      const diff = scores[i] - prev;
      if (diff > 0 && diff < 25) {
        playEat();
        break;
      }
      if (diff >= 25 && prevAliveRef.current.length > 0) {
        playPowerUp();
        break;
      }
    }

    // Detect death
    for (let i = 0; i < alives.length; i++) {
      if (prevAliveRef.current[i] === true && alives[i] === false) {
        playDeath();
        break;
      }
    }

    prevScoresRef.current = scores;
    prevAliveRef.current = alives;
  }, [hudData, playEat, playDeath, playPowerUp]);

  // Detect game over
  useEffect(() => {
    if (hudData?.gameOver && !prevGameOverRef.current) {
      playGameOver();
      setScreen("game-over");
    }
    prevGameOverRef.current = hudData?.gameOver || false;
  }, [hudData?.gameOver, playGameOver]);

  const handleStart = useCallback((config: GameConfig) => {
    setGameConfig(config);
    prevGameOverRef.current = false;
    prevScoresRef.current = [];
    prevAliveRef.current = [];
    setScreen("playing");
  }, []);

  const handleRestart = useCallback(() => {
    prevGameOverRef.current = false;
    prevScoresRef.current = [];
    prevAliveRef.current = [];
    setScreen("playing");
    restart();
  }, [restart]);

  const handleBackToLobby = useCallback(() => {
    setGameConfig(null);
    setScreen("lobby");
  }, []);

  // Input handling
  useInput(
    gameConfig?.players || [],
    directionQueueRef,
    togglePause,
    isPlaying
  );

  return (
    <main className="h-screen w-screen flex items-center justify-center overflow-hidden bg-[#0a0a0f]">
      {screen === "lobby" && <LobbyScreen onStart={handleStart} />}

      {isPlaying && (
        <div className="relative flex items-center justify-center w-full h-full p-4">
          <GameCanvas canvasRef={canvasRef} />
          {hudData && gameConfig && (
            <GameHUD
              hudData={hudData}
              players={gameConfig.players.filter(p => p.isActive)}
              isPaused={isPaused}
              onPause={togglePause}
              isMuted={isMuted}
              onToggleMute={toggleMute}
            />
          )}
          <TouchControls directionQueueRef={directionQueueRef} />
        </div>
      )}

      {screen === "game-over" && hudData && gameConfig && (
        <GameOverScreen
          hudData={hudData}
          players={gameConfig.players}
          onRestart={handleRestart}
          onBackToLobby={handleBackToLobby}
        />
      )}
    </main>
  );
}
