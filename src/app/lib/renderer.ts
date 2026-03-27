import { GameState, Snake, Point, PowerUp, Particle, getPowerUpColor } from "../game-engine";

export function renderFrame(
  ctx: CanvasRenderingContext2D,
  canvas: HTMLCanvasElement,
  state: GameState,
  time: number
) {
  const dpr = window.devicePixelRatio || 1;
  const displayW = canvas.clientWidth;
  const displayH = canvas.clientHeight;

  if (canvas.width !== displayW * dpr || canvas.height !== displayH * dpr) {
    canvas.width = displayW * dpr;
    canvas.height = displayH * dpr;
  }

  ctx.save();
  ctx.scale(dpr, dpr);

  const cellSize = displayW / state.gridSize;

  ctx.clearRect(0, 0, displayW, displayH);
  drawBackground(ctx, state.gridSize, cellSize, displayW, displayH);
  drawFood(ctx, state.food, cellSize, time);
  drawPowerUps(ctx, state.powerUps, cellSize, time);
  for (const snake of state.snakes) {
    if (snake.alive) drawSnake(ctx, snake, cellSize, time);
  }
  drawParticles(ctx, state.particles, cellSize);

  ctx.restore();
}

function drawBackground(
  ctx: CanvasRenderingContext2D,
  gridSize: number,
  cellSize: number,
  w: number,
  h: number
) {
  // Dark background
  ctx.fillStyle = "#0a0a0f";
  ctx.fillRect(0, 0, w, h);

  // Radial gradient center glow
  const grad = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w * 0.7);
  grad.addColorStop(0, "rgba(0, 255, 135, 0.03)");
  grad.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Grid lines
  ctx.strokeStyle = "rgba(255, 255, 255, 0.03)";
  ctx.lineWidth = 0.5;
  for (let i = 0; i <= gridSize; i++) {
    const pos = i * cellSize;
    ctx.beginPath();
    ctx.moveTo(pos, 0);
    ctx.lineTo(pos, h);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, pos);
    ctx.lineTo(w, pos);
    ctx.stroke();
  }

  // Border glow
  ctx.strokeStyle = "rgba(0, 255, 135, 0.15)";
  ctx.lineWidth = 2;
  ctx.strokeRect(1, 1, w - 2, h - 2);
}

function drawFood(
  ctx: CanvasRenderingContext2D,
  food: Point[],
  cellSize: number,
  time: number
) {
  for (const f of food) {
    const cx = f.x * cellSize + cellSize / 2;
    const cy = f.y * cellSize + cellSize / 2;
    const pulse = 1 + Math.sin(time * 0.004) * 0.15;
    const radius = (cellSize * 0.35) * pulse;

    // Glow
    ctx.shadowBlur = 12 + Math.sin(time * 0.003) * 4;
    ctx.shadowColor = "#fbbf24";

    // Outer glow ring
    ctx.beginPath();
    ctx.arc(cx, cy, radius + 2, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(251, 191, 36, 0.15)";
    ctx.fill();

    // Food circle
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    const foodGrad = ctx.createRadialGradient(cx - 1, cy - 1, 0, cx, cy, radius);
    foodGrad.addColorStop(0, "#fff3c4");
    foodGrad.addColorStop(0.5, "#fbbf24");
    foodGrad.addColorStop(1, "#d97706");
    ctx.fillStyle = foodGrad;
    ctx.fill();

    ctx.shadowBlur = 0;
  }
}

function drawPowerUps(
  ctx: CanvasRenderingContext2D,
  powerUps: PowerUp[],
  cellSize: number,
  time: number
) {
  for (const pu of powerUps) {
    const cx = pu.pos.x * cellSize + cellSize / 2;
    const cy = pu.pos.y * cellSize + cellSize / 2;
    const color = getPowerUpColor(pu.type);
    const bob = Math.sin(time * 0.003) * 2;
    const rotation = time * 0.002;

    ctx.save();
    ctx.translate(cx, cy + bob);
    ctx.rotate(rotation);

    // Glow
    ctx.shadowBlur = 18;
    ctx.shadowColor = color;

    // Diamond shape
    const size = cellSize * 0.4;
    ctx.beginPath();
    ctx.moveTo(0, -size);
    ctx.lineTo(size, 0);
    ctx.lineTo(0, size);
    ctx.lineTo(-size, 0);
    ctx.closePath();

    const puGrad = ctx.createRadialGradient(0, 0, 0, 0, 0, size);
    puGrad.addColorStop(0, "#ffffff");
    puGrad.addColorStop(0.4, color);
    puGrad.addColorStop(1, color + "88");
    ctx.fillStyle = puGrad;
    ctx.fill();

    ctx.strokeStyle = color;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.shadowBlur = 0;

    // Icon
    ctx.rotate(-rotation);
    ctx.font = `${cellSize * 0.35}px sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const icons: Record<string, string> = {
      speed: "\u26a1",
      freeze: "\u2744",
      shrink: "\u2702",
      ghost: "\ud83d\udc7b",
    };
    ctx.fillText(icons[pu.type] || "?", 0, 1);

    ctx.restore();
  }
}

function drawSnake(
  ctx: CanvasRenderingContext2D,
  snake: Snake,
  cellSize: number,
  time: number
) {
  const body = snake.body;
  if (body.length === 0) return;

  const alpha = snake.ghostMode ? 0.4 + Math.sin(time * 0.008) * 0.1 : 1;
  ctx.globalAlpha = alpha;

  // Draw body segments (tail to head so head is on top)
  for (let i = body.length - 1; i >= 0; i--) {
    const seg = body[i];
    const x = seg.x * cellSize;
    const y = seg.y * cellSize;
    const isHead = i === 0;
    const t = i / Math.max(body.length - 1, 1);

    // Size taper: head is full size, tail is smaller
    const sizeFactor = isHead ? 1 : 1 - t * 0.3;
    const segSize = cellSize * sizeFactor;
    const offset = (cellSize - segSize) / 2;

    // Color interpolation from head to tail
    const segColor = isHead ? snake.headColor : blendColor(snake.headColor, snake.color, t * 0.7);

    if (isHead) {
      // Glow for head
      ctx.shadowBlur = 15;
      ctx.shadowColor = snake.color;
    }

    // Rounded rectangle segment
    const radius = segSize * 0.3;
    drawRoundRect(ctx, x + offset, y + offset, segSize, segSize, radius);
    ctx.fillStyle = segColor;
    ctx.fill();

    // Subtle border
    ctx.strokeStyle = "rgba(255,255,255,0.1)";
    ctx.lineWidth = 0.5;
    ctx.stroke();

    if (isHead) {
      ctx.shadowBlur = 0;

      // Eyes
      const dir = snake.direction;
      const eyeOffset = cellSize * 0.15;
      const eyeRadius = cellSize * 0.08;
      const pupilRadius = cellSize * 0.04;

      let eye1x = x + cellSize / 2;
      let eye1y = y + cellSize / 2;
      let eye2x = eye1x;
      let eye2y = eye1y;
      let pupilDx = 0;
      let pupilDy = 0;

      switch (dir) {
        case "UP":
          eye1x -= eyeOffset; eye2x += eyeOffset;
          eye1y -= eyeOffset * 0.5; eye2y -= eyeOffset * 0.5;
          pupilDy = -pupilRadius * 0.5;
          break;
        case "DOWN":
          eye1x -= eyeOffset; eye2x += eyeOffset;
          eye1y += eyeOffset * 0.5; eye2y += eyeOffset * 0.5;
          pupilDy = pupilRadius * 0.5;
          break;
        case "LEFT":
          eye1y -= eyeOffset; eye2y += eyeOffset;
          eye1x -= eyeOffset * 0.5; eye2x -= eyeOffset * 0.5;
          pupilDx = -pupilRadius * 0.5;
          break;
        case "RIGHT":
          eye1y -= eyeOffset; eye2y += eyeOffset;
          eye1x += eyeOffset * 0.5; eye2x += eyeOffset * 0.5;
          pupilDx = pupilRadius * 0.5;
          break;
      }

      // White of eye
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(eye1x, eye1y, eyeRadius, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(eye2x, eye2y, eyeRadius, 0, Math.PI * 2);
      ctx.fill();

      // Pupils
      ctx.fillStyle = "#0a0a0f";
      ctx.beginPath();
      ctx.arc(eye1x + pupilDx, eye1y + pupilDy, pupilRadius, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(eye2x + pupilDx, eye2y + pupilDy, pupilRadius, 0, Math.PI * 2);
      ctx.fill();
    }

    // Speed boost lines
    if (isHead && snake.speed > 1) {
      ctx.strokeStyle = snake.color + "44";
      ctx.lineWidth = 1.5;
      for (let l = 0; l < 3; l++) {
        const lx = x + cellSize / 2 + (Math.random() - 0.5) * cellSize;
        const ly = y + cellSize / 2 + (Math.random() - 0.5) * cellSize;
        ctx.beginPath();
        ctx.moveTo(lx, ly);
        switch (snake.direction) {
          case "UP": ctx.lineTo(lx, ly + cellSize * 0.5); break;
          case "DOWN": ctx.lineTo(lx, ly - cellSize * 0.5); break;
          case "LEFT": ctx.lineTo(lx + cellSize * 0.5, ly); break;
          case "RIGHT": ctx.lineTo(lx - cellSize * 0.5, ly); break;
        }
        ctx.stroke();
      }
    }
  }

  // Ghost shimmer overlay
  if (snake.ghostMode) {
    const head = body[0];
    ctx.fillStyle = `rgba(167, 139, 250, ${0.1 + Math.sin(time * 0.01) * 0.05})`;
    for (const seg of body) {
      ctx.fillRect(seg.x * cellSize, seg.y * cellSize, cellSize, cellSize);
    }
    ctx.shadowBlur = 20;
    ctx.shadowColor = "#a78bfa";
    ctx.strokeStyle = "rgba(167, 139, 250, 0.3)";
    ctx.lineWidth = 2;
    ctx.strokeRect(head.x * cellSize, head.y * cellSize, cellSize, cellSize);
    ctx.shadowBlur = 0;
  }

  ctx.globalAlpha = 1;
}

function drawParticles(
  ctx: CanvasRenderingContext2D,
  particles: Particle[],
  cellSize: number
) {
  for (const p of particles) {
    ctx.globalAlpha = p.life;
    ctx.fillStyle = p.color;
    ctx.shadowBlur = 6;
    ctx.shadowColor = p.color;
    ctx.beginPath();
    ctx.arc(p.x * cellSize + cellSize / 2, p.y * cellSize + cellSize / 2, p.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.shadowBlur = 0;
}

function drawRoundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function blendColor(c1: string, c2: string, t: number): string {
  const r1 = parseInt(c1.slice(1, 3), 16);
  const g1 = parseInt(c1.slice(3, 5), 16);
  const b1 = parseInt(c1.slice(5, 7), 16);
  const r2 = parseInt(c2.slice(1, 3), 16);
  const g2 = parseInt(c2.slice(3, 5), 16);
  const b2 = parseInt(c2.slice(5, 7), 16);
  const r = Math.round(r1 + (r2 - r1) * t);
  const g = Math.round(g1 + (g2 - g1) * t);
  const b = Math.round(b1 + (b2 - b1) * t);
  return `rgb(${r},${g},${b})`;
}
