"use client";
import { useEffect } from "react";
import { Direction } from "../game-engine";
import { KEY_BINDINGS } from "../lib/constants";
import { PlayerConfig } from "../lib/types";
import { DirectionQueue } from "./useGameLoop";

const NUMPAD_BINDINGS: Record<string, { player: number; direction: Direction }> = {
  Numpad8: { player: 3, direction: "UP" },
  Numpad5: { player: 3, direction: "DOWN" },
  Numpad2: { player: 3, direction: "DOWN" },
  Numpad4: { player: 3, direction: "LEFT" },
  Numpad6: { player: 3, direction: "RIGHT" },
};

export function useInput(
  players: PlayerConfig[],
  directionQueueRef: React.RefObject<DirectionQueue>,
  onPause: () => void,
  active: boolean
) {
  useEffect(() => {
    if (!active) return;

    const activePlayers = new Set(
      players.filter(p => p.isHuman && p.isActive).map(p => p.slot)
    );

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onPause();
        return;
      }

      // Check numpad bindings by code
      const numpad = NUMPAD_BINDINGS[e.code];
      if (numpad && activePlayers.has(numpad.player)) {
        e.preventDefault();
        enqueue(directionQueueRef.current, numpad.player, numpad.direction);
        return;
      }

      // Check regular key bindings
      const binding = KEY_BINDINGS[e.key];
      if (binding && activePlayers.has(binding.player)) {
        e.preventDefault();
        enqueue(directionQueueRef.current, binding.player, binding.direction);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [players, directionQueueRef, onPause, active]);
}

function enqueue(queue: DirectionQueue, player: number, dir: Direction) {
  if (!queue[player]) queue[player] = [];
  // Keep max 2 queued directions
  if (queue[player].length < 2) {
    queue[player].push(dir);
  } else {
    queue[player][1] = dir; // Replace the last queued
  }
}
