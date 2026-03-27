export type Direction = "UP" | "DOWN" | "LEFT" | "RIGHT";
export type Point = { x: number; y: number };

export type PowerUpType = "speed" | "freeze" | "shrink" | "ghost";

export interface PowerUp {
  pos: Point;
  type: PowerUpType;
  spawnTime: number;
}

export interface Snake {
  body: Point[];
  direction: Direction;
  nextDirection: Direction;
  color: string;
  headColor: string;
  score: number;
  alive: boolean;
  speed: number;
  ghostMode: boolean;
  ghostTimer: number;
  kills: number;
  combo: number;
  lastFoodTime: number;
}

export interface GameState {
  snakes: Snake[];
  food: Point[];
  powerUps: PowerUp[];
  gridSize: number;
  gameOver: boolean;
  winner: number | null;
  tick: number;
  particles: Particle[];
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
  size: number;
}

const OPPOSITE: Record<Direction, Direction> = {
  UP: "DOWN",
  DOWN: "UP",
  LEFT: "RIGHT",
  RIGHT: "LEFT",
};

export function createInitialState(gridSize: number, playerCount: number): GameState {
  const snakes: Snake[] = [];
  const configs = [
    { x: Math.floor(gridSize * 0.25), y: Math.floor(gridSize / 2), dir: "RIGHT" as Direction, color: "#00ff87", headColor: "#00cc6a" },
    { x: Math.floor(gridSize * 0.75), y: Math.floor(gridSize / 2), dir: "LEFT" as Direction, color: "#60a5fa", headColor: "#3b82f6" },
    { x: Math.floor(gridSize / 2), y: Math.floor(gridSize * 0.25), dir: "DOWN" as Direction, color: "#fbbf24", headColor: "#d97706" },
    { x: Math.floor(gridSize / 2), y: Math.floor(gridSize * 0.75), dir: "UP" as Direction, color: "#a78bfa", headColor: "#7c3aed" },
  ];

  for (let i = 0; i < playerCount; i++) {
    const c = configs[i];
    const body: Point[] = [];
    for (let j = 0; j < 3; j++) {
      const dx = c.dir === "RIGHT" ? -j : c.dir === "LEFT" ? j : 0;
      const dy = c.dir === "DOWN" ? -j : c.dir === "UP" ? j : 0;
      body.push({ x: c.x + dx, y: c.y + dy });
    }
    snakes.push({
      body,
      direction: c.dir,
      nextDirection: c.dir,
      color: c.color,
      headColor: c.headColor,
      score: 0,
      alive: true,
      speed: 1,
      ghostMode: false,
      ghostTimer: 0,
      kills: 0,
      combo: 0,
      lastFoodTime: 0,
    });
  }

  const food: Point[] = [];
  const state: GameState = { snakes, food, powerUps: [], gridSize, gameOver: false, winner: null, tick: 0, particles: [] };
  for (let i = 0; i < 3; i++) {
    spawnFood(state);
  }
  return state;
}

function isOccupied(state: GameState, pos: Point): boolean {
  for (const snake of state.snakes) {
    if (!snake.alive) continue;
    for (const seg of snake.body) {
      if (seg.x === pos.x && seg.y === pos.y) return true;
    }
  }
  for (const f of state.food) {
    if (f.x === pos.x && f.y === pos.y) return true;
  }
  for (const p of state.powerUps) {
    if (p.pos.x === pos.x && p.pos.y === pos.y) return true;
  }
  return false;
}

function spawnFood(state: GameState): void {
  let pos: Point;
  let tries = 0;
  do {
    pos = {
      x: Math.floor(Math.random() * state.gridSize),
      y: Math.floor(Math.random() * state.gridSize),
    };
    tries++;
  } while (isOccupied(state, pos) && tries < 100);
  if (tries < 100) state.food.push(pos);
}

function spawnPowerUp(state: GameState): void {
  if (state.powerUps.length >= 2) return;
  if (Math.random() > 0.02) return;

  const types: PowerUpType[] = ["speed", "freeze", "shrink", "ghost"];
  const type = types[Math.floor(Math.random() * types.length)];
  let pos: Point;
  let tries = 0;
  do {
    pos = {
      x: Math.floor(Math.random() * state.gridSize),
      y: Math.floor(Math.random() * state.gridSize),
    };
    tries++;
  } while (isOccupied(state, pos) && tries < 100);
  if (tries < 100) {
    state.powerUps.push({ pos, type, spawnTime: state.tick });
  }
}

function createParticles(x: number, y: number, color: string, count: number): Particle[] {
  const particles: Particle[] = [];
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + Math.random() * 0.5;
    const speed = 1 + Math.random() * 3;
    particles.push({
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 1,
      color,
      size: 2 + Math.random() * 3,
    });
  }
  return particles;
}

export function setDirection(snake: Snake, dir: Direction): void {
  if (OPPOSITE[dir] !== snake.direction) {
    snake.nextDirection = dir;
  }
}

export function tick(state: GameState): void {
  if (state.gameOver) return;
  state.tick++;

  // Update particles
  state.particles = state.particles
    .map(p => ({ ...p, x: p.x + p.vx, y: p.y + p.vy, life: p.life - 0.04, vx: p.vx * 0.95, vy: p.vy * 0.95 }))
    .filter(p => p.life > 0);

  // Move snakes
  for (const snake of state.snakes) {
    if (!snake.alive) continue;

    // Update ghost timer
    if (snake.ghostTimer > 0) {
      snake.ghostTimer--;
      if (snake.ghostTimer === 0) snake.ghostMode = false;
    }

    snake.direction = snake.nextDirection;
    const head = snake.body[0];
    let newHead: Point;

    switch (snake.direction) {
      case "UP": newHead = { x: head.x, y: head.y - 1 }; break;
      case "DOWN": newHead = { x: head.x, y: head.y + 1 }; break;
      case "LEFT": newHead = { x: head.x - 1, y: head.y }; break;
      case "RIGHT": newHead = { x: head.x + 1, y: head.y }; break;
    }

    // Wall collision
    if (newHead.x < 0 || newHead.x >= state.gridSize || newHead.y < 0 || newHead.y >= state.gridSize) {
      if (!snake.ghostMode) {
        snake.alive = false;
        state.particles.push(...createParticles(head.x, head.y, snake.color, 20));
        continue;
      } else {
        // Wrap around in ghost mode
        newHead.x = (newHead.x + state.gridSize) % state.gridSize;
        newHead.y = (newHead.y + state.gridSize) % state.gridSize;
      }
    }

    snake.body.unshift(newHead);

    // Check food
    let ate = false;
    const foodIdx = state.food.findIndex(f => f.x === newHead.x && f.y === newHead.y);
    if (foodIdx !== -1) {
      state.food.splice(foodIdx, 1);
      ate = true;

      // Combo system
      const now = state.tick;
      if (now - snake.lastFoodTime < 30) {
        snake.combo++;
      } else {
        snake.combo = 1;
      }
      snake.lastFoodTime = now;
      snake.score += 10 * snake.combo;

      state.particles.push(...createParticles(newHead.x, newHead.y, "#fbbf24", 8));
      spawnFood(state);
    }

    // Check power-ups
    const puIdx = state.powerUps.findIndex(p => p.pos.x === newHead.x && p.pos.y === newHead.y);
    if (puIdx !== -1) {
      const pu = state.powerUps[puIdx];
      state.powerUps.splice(puIdx, 1);
      state.particles.push(...createParticles(newHead.x, newHead.y, getPowerUpColor(pu.type), 12));

      switch (pu.type) {
        case "speed":
          snake.speed = 1.5;
          setTimeout(() => { snake.speed = 1; }, 5000);
          snake.score += 5;
          break;
        case "freeze":
          // Freeze other snakes
          for (const other of state.snakes) {
            if (other !== snake && other.alive) {
              other.speed = 0.5;
              setTimeout(() => { other.speed = 1; }, 3000);
            }
          }
          snake.score += 15;
          break;
        case "shrink":
          // Shrink other snakes
          for (const other of state.snakes) {
            if (other !== snake && other.alive && other.body.length > 3) {
              const removed = Math.floor(other.body.length / 3);
              other.body.splice(-removed);
              other.score = Math.max(0, other.score - removed * 5);
            }
          }
          snake.score += 20;
          break;
        case "ghost":
          snake.ghostMode = true;
          snake.ghostTimer = 60;
          snake.score += 5;
          break;
      }
    }

    if (!ate) {
      snake.body.pop();
    }
  }

  // Check snake collisions (after all moves)
  for (let i = 0; i < state.snakes.length; i++) {
    const snake = state.snakes[i];
    if (!snake.alive) continue;
    const head = snake.body[0];

    // Self collision
    for (let j = 1; j < snake.body.length; j++) {
      if (head.x === snake.body[j].x && head.y === snake.body[j].y) {
        if (!snake.ghostMode) {
          snake.alive = false;
          state.particles.push(...createParticles(head.x, head.y, snake.color, 20));
        }
      }
    }

    // Other snake collision
    for (let j = 0; j < state.snakes.length; j++) {
      if (i === j) continue;
      const other = state.snakes[j];
      if (!other.alive) continue;

      for (let k = 0; k < other.body.length; k++) {
        if (head.x === other.body[k].x && head.y === other.body[k].y) {
          if (!snake.ghostMode) {
            snake.alive = false;
            other.kills++;
            other.score += 25;
            state.particles.push(...createParticles(head.x, head.y, snake.color, 25));
          }
        }
      }

      // Head-on collision
      if (head.x === other.body[0].x && head.y === other.body[0].y) {
        if (!snake.ghostMode && !other.ghostMode) {
          if (snake.body.length > other.body.length) {
            other.alive = false;
            snake.kills++;
            snake.score += 25;
            state.particles.push(...createParticles(other.body[0].x, other.body[0].y, other.color, 25));
          } else if (other.body.length > snake.body.length) {
            snake.alive = false;
            other.kills++;
            other.score += 25;
            state.particles.push(...createParticles(head.x, head.y, snake.color, 25));
          } else {
            snake.alive = false;
            other.alive = false;
            state.particles.push(...createParticles(head.x, head.y, "#ffffff", 30));
          }
        }
      }
    }
  }

  // Spawn power-ups
  spawnPowerUp(state);

  // Remove expired power-ups
  state.powerUps = state.powerUps.filter(p => state.tick - p.spawnTime < 300);

  // Check game over
  const alive = state.snakes.filter(s => s.alive);
  if (alive.length <= (state.snakes.length === 1 ? 0 : 1)) {
    state.gameOver = true;
    if (alive.length === 1) {
      state.winner = state.snakes.indexOf(alive[0]);
    }
  }
}

export function getPowerUpColor(type: PowerUpType): string {
  switch (type) {
    case "speed": return "#fbbf24";
    case "freeze": return "#60a5fa";
    case "shrink": return "#ff6b6b";
    case "ghost": return "#a78bfa";
  }
}

export function getPowerUpEmoji(type: PowerUpType): string {
  switch (type) {
    case "speed": return "\u26a1";
    case "freeze": return "\u2744\ufe0f";
    case "shrink": return "\u2702\ufe0f";
    case "ghost": return "\ud83d\udc7b";
  }
}
