import { Direction } from "../game-engine";

export const GRID_SIZE = 30;
export const BASE_TICK_RATE = 120; // ms between ticks
export const CANVAS_LOGICAL_SIZE = 600;

export type KeyMap = Record<string, { player: number; direction: Direction }>;

export const KEY_BINDINGS: KeyMap = {
  // Player 1 - WASD
  w: { player: 0, direction: "UP" },
  s: { player: 0, direction: "DOWN" },
  a: { player: 0, direction: "LEFT" },
  d: { player: 0, direction: "RIGHT" },
  W: { player: 0, direction: "UP" },
  S: { player: 0, direction: "DOWN" },
  A: { player: 0, direction: "LEFT" },
  D: { player: 0, direction: "RIGHT" },
  // Player 2 - Arrow keys
  ArrowUp: { player: 1, direction: "UP" },
  ArrowDown: { player: 1, direction: "DOWN" },
  ArrowLeft: { player: 1, direction: "LEFT" },
  ArrowRight: { player: 1, direction: "RIGHT" },
  // Player 3 - IJKL
  i: { player: 2, direction: "UP" },
  k: { player: 2, direction: "DOWN" },
  j: { player: 2, direction: "LEFT" },
  l: { player: 2, direction: "RIGHT" },
  I: { player: 2, direction: "UP" },
  K: { player: 2, direction: "DOWN" },
  J: { player: 2, direction: "LEFT" },
  L: { player: 2, direction: "RIGHT" },
  // Player 4 - Numpad (use code-based in useInput)
};

export const PLAYER_NAMES = ["Player 1", "Player 2", "Player 3", "Player 4"];
export const BOT_NAMES = ["Bot Alpha", "Bot Beta", "Bot Gamma", "Bot Delta"];
export const CONTROL_LABELS = ["WASD", "Arrows", "IJKL", "Numpad"];

export const SNAKE_COLORS = [
  { color: "#00ff87", headColor: "#00cc6a", name: "Green" },
  { color: "#60a5fa", headColor: "#3b82f6", name: "Blue" },
  { color: "#fbbf24", headColor: "#d97706", name: "Yellow" },
  { color: "#a78bfa", headColor: "#7c3aed", name: "Purple" },
];
