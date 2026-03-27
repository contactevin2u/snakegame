import { GameState, Direction, Point, setDirection } from "../game-engine";

const DIRECTIONS: Direction[] = ["UP", "DOWN", "LEFT", "RIGHT"];
const DELTAS: Record<Direction, Point> = {
  UP: { x: 0, y: -1 },
  DOWN: { x: 0, y: 1 },
  LEFT: { x: -1, y: 0 },
  RIGHT: { x: 1, y: 0 },
};
const OPPOSITE: Record<Direction, Direction> = {
  UP: "DOWN", DOWN: "UP", LEFT: "RIGHT", RIGHT: "LEFT",
};

export function computeBotDirection(state: GameState, snakeIndex: number): void {
  const snake = state.snakes[snakeIndex];
  if (!snake || !snake.alive) return;

  const head = snake.body[0];
  const gridSize = state.gridSize;

  // Build occupancy set
  const occupied = new Set<string>();
  for (const s of state.snakes) {
    if (!s.alive) continue;
    for (let i = 0; i < s.body.length; i++) {
      // Skip the tail of other snakes (it will move away)
      if (s !== snake && i === s.body.length - 1) continue;
      occupied.add(`${s.body[i].x},${s.body[i].y}`);
    }
  }
  // Remove own head from occupied (it's where we are)
  occupied.delete(`${head.x},${head.y}`);

  // Score each valid direction
  let bestDir: Direction = snake.direction;
  let bestScore = -Infinity;

  for (const dir of DIRECTIONS) {
    // Can't go backwards
    if (dir === OPPOSITE[snake.direction]) continue;

    const d = DELTAS[dir];
    const nx = head.x + d.x;
    const ny = head.y + d.y;

    // Wall check
    if (nx < 0 || nx >= gridSize || ny < 0 || ny >= gridSize) continue;

    // Body collision check
    if (occupied.has(`${nx},${ny}`)) continue;

    let score = 0;

    // Flood fill to check available space
    const space = floodFill(nx, ny, gridSize, occupied);
    if (space < snake.body.length) {
      score -= 10000; // Dead end
    } else {
      score += Math.min(space, 100);
    }

    // Distance to nearest food (BFS)
    const foodDist = bfsToNearest(nx, ny, gridSize, occupied, state.food);
    if (foodDist >= 0) {
      score += 500 - foodDist * 10;
    }

    // Distance to nearest power-up
    if (state.powerUps.length > 0) {
      const puPositions = state.powerUps.map(p => p.pos);
      const puDist = bfsToNearest(nx, ny, gridSize, occupied, puPositions);
      if (puDist >= 0 && puDist < 8) {
        score += 300 - puDist * 10;
      }
    }

    // Avoid being near larger snakes' heads
    for (const other of state.snakes) {
      if (other === snake || !other.alive) continue;
      const oh = other.body[0];
      const dist = Math.abs(nx - oh.x) + Math.abs(ny - oh.y);
      if (dist <= 2) {
        if (other.body.length >= snake.body.length) {
          score -= 200; // Avoid larger or equal snakes
        } else {
          score += 100; // Chase smaller snakes
        }
      }
    }

    // Prefer center of the board
    const centerDist = Math.abs(nx - gridSize / 2) + Math.abs(ny - gridSize / 2);
    score -= centerDist * 0.5;

    if (score > bestScore) {
      bestScore = score;
      bestDir = dir;
    }
  }

  // Random mistake (~8% of the time, pick a random safe direction)
  if (Math.random() < 0.08) {
    const safeDirs = DIRECTIONS.filter(dir => {
      if (dir === OPPOSITE[snake.direction]) return false;
      const d = DELTAS[dir];
      const nx = head.x + d.x;
      const ny = head.y + d.y;
      if (nx < 0 || nx >= gridSize || ny < 0 || ny >= gridSize) return false;
      if (occupied.has(`${nx},${ny}`)) return false;
      return true;
    });
    if (safeDirs.length > 0) {
      bestDir = safeDirs[Math.floor(Math.random() * safeDirs.length)];
    }
  }

  setDirection(snake, bestDir);
}

function floodFill(startX: number, startY: number, gridSize: number, occupied: Set<string>): number {
  const visited = new Set<string>();
  const queue: Point[] = [{ x: startX, y: startY }];
  visited.add(`${startX},${startY}`);
  let count = 0;
  const maxCheck = 150; // Limit computation

  while (queue.length > 0 && count < maxCheck) {
    const p = queue.shift()!;
    count++;

    for (const dir of DIRECTIONS) {
      const d = DELTAS[dir];
      const nx = p.x + d.x;
      const ny = p.y + d.y;
      const key = `${nx},${ny}`;
      if (nx < 0 || nx >= gridSize || ny < 0 || ny >= gridSize) continue;
      if (visited.has(key) || occupied.has(key)) continue;
      visited.add(key);
      queue.push({ x: nx, y: ny });
    }
  }
  return count;
}

function bfsToNearest(
  startX: number,
  startY: number,
  gridSize: number,
  occupied: Set<string>,
  targets: Point[]
): number {
  if (targets.length === 0) return -1;

  const targetSet = new Set(targets.map(t => `${t.x},${t.y}`));
  const visited = new Set<string>();
  const queue: { x: number; y: number; dist: number }[] = [{ x: startX, y: startY, dist: 0 }];
  visited.add(`${startX},${startY}`);

  while (queue.length > 0) {
    const p = queue.shift()!;
    if (targetSet.has(`${p.x},${p.y}`)) return p.dist;
    if (p.dist > 40) break; // Don't search too far

    for (const dir of DIRECTIONS) {
      const d = DELTAS[dir];
      const nx = p.x + d.x;
      const ny = p.y + d.y;
      const key = `${nx},${ny}`;
      if (nx < 0 || nx >= gridSize || ny < 0 || ny >= gridSize) continue;
      if (visited.has(key) || occupied.has(key)) continue;
      visited.add(key);
      queue.push({ x: nx, y: ny, dist: p.dist + 1 });
    }
  }
  return -1;
}
