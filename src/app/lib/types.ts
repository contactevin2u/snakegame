export type GameMode = "solo-ai" | "1v1" | "ffa";
export type Screen = "lobby" | "playing" | "game-over";

export interface PlayerConfig {
  slot: number;
  isHuman: boolean;
  isActive: boolean;
  name: string;
  controlScheme: string;
}

export interface GameConfig {
  mode: GameMode;
  players: PlayerConfig[];
  gridSize: number;
  tickRate: number;
}
