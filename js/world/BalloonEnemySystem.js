import { CONFIG, TILE_TYPES } from '../config.js';

const DIRS = [
  { dx: 0, dy: -1 },
  { dx: 1, dy: 0 },
  { dx: 0, dy: 1 },
  { dx: -1, dy: 0 }
];

export class BalloonEnemySystem {
  constructor(mapGrid, bombSystem) {
    this.mapGrid = mapGrid;
    this.bombSystem = bombSystem;
    this.balloons = [];
  }

  reset() {
    this.balloons = [];
  }

  getTileUnderEntity(entity) {
    const col = Math.floor((entity.x + CONFIG.TILE_SIZE / 2) / CONFIG.TILE_SIZE);
    const row = Math.floor((entity.y + CONFIG.TILE_SIZE / 2) / CONFIG.TILE_SIZE);
    return { row, col };
  }

  isTileFreeForBalloon(row, col, players, minSpawnDist = 0) {
    if (this.mapGrid.getTile(row, col) !== TILE_TYPES.EMPTY) return false;
    if (this.bombSystem?.isTileBlockedByBomb?.(row, col)) return false;

    const tooCloseToPlayer = (players || []).some((pl) => {
      if (!pl.alive) return false;
      const { row: pr, col: pc } = this.getTileUnderEntity(pl);
      const dist = Math.abs(pr - row) + Math.abs(pc - col);
      return dist < minSpawnDist;
    });

    return !tooCloseToPlayer;
  }

  spawnForMatch(players, count = 5) {
    this.balloons = [];
    const candidates = [];

    for (let row = 1; row < this.mapGrid.rows - 1; row++) {
      for (let col = 1; col < this.mapGrid.cols - 1; col++) {
        if (this.isTileFreeForBalloon(row, col, players, 4)) {
          candidates.push({ row, col });
        }
      }
    }

    for (let i = candidates.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [candidates[i], candidates[j]] = [candidates[j], candidates[i]];
    }

    const total = Math.min(count, candidates.length);
    for (let i = 0; i < total; i++) {
      const spot = candidates[i];
      const dir = DIRS[Math.floor(Math.random() * DIRS.length)];
      this.balloons.push({
        x: spot.col * CONFIG.TILE_SIZE,
        y: spot.row * CONFIG.TILE_SIZE,
        dir,
        speed: 68 + Math.random() * 22,
        phase: Math.random() * Math.PI * 2
      });
    }
  }

  canBalloonEnter(nextX, nextY, balloon) {
    const padding = 7;
    const size = CONFIG.TILE_SIZE - padding * 2;
    const left = nextX + padding;
    const top = nextY + padding;

    const corners = [
      { px: left, py: top },
      { px: left + size, py: top },
      { px: left, py: top + size },
      { px: left + size, py: top + size }
    ];

    return corners.every(({ px, py }) => {
      const col = Math.floor(px / CONFIG.TILE_SIZE);
      const row = Math.floor(py / CONFIG.TILE_SIZE);
      if (this.mapGrid.getTile(row, col) !== TILE_TYPES.EMPTY) return false;
      if (this.bombSystem?.isTileBlockedByBomb?.(row, col)) return false;
      return true;
    });
  }

  pickNewDirection(balloon) {
    const shuffled = [...DIRS].sort(() => Math.random() - 0.5);
    const ordered = [
      ...shuffled.filter((d) => !(d.dx === -balloon.dir.dx && d.dy === -balloon.dir.dy)),
      ...shuffled.filter((d) => d.dx === -balloon.dir.dx && d.dy === -balloon.dir.dy)
    ];

    for (const candidate of ordered) {
      const testX = balloon.x + candidate.dx * 10;
      const testY = balloon.y + candidate.dy * 10;
      if (this.canBalloonEnter(testX, testY, balloon)) {
        balloon.dir = candidate;
        return true;
      }
    }
    return false;
  }

  update(dt, players, onPlayerEliminated) {
    // Elimina balões atingidos por explosões ativas
    const explosions = this.bombSystem?.explosions || [];
    if (explosions.length > 0) {
      this.balloons = this.balloons.filter((b) => {
        const { row, col } = this.getTileUnderEntity(b);
        return !explosions.some((exp) => exp.row === row && exp.col === col);
      });
    }

    for (const balloon of this.balloons) {
      balloon.phase += dt * 5;

      const moveX = balloon.x + balloon.dir.dx * balloon.speed * dt;
      const moveY = balloon.y + balloon.dir.dy * balloon.speed * dt;

      if (this.canBalloonEnter(moveX, moveY, balloon)) {
        balloon.x = moveX;
        balloon.y = moveY;
      } else {
        this.pickNewDirection(balloon);
      }

      // Colisão direta do balão com jogadores vivos
      for (const player of players || []) {
        if (!player.alive) continue;
        const dx = (player.x + CONFIG.TILE_SIZE / 2) - (balloon.x + CONFIG.TILE_SIZE / 2);
        const dy = (player.y + CONFIG.TILE_SIZE / 2) - (balloon.y + CONFIG.TILE_SIZE / 2);
        const dist = Math.hypot(dx, dy);

        if (dist < CONFIG.TILE_SIZE * 0.52) {
          player.alive = false;
          onPlayerEliminated?.(player);
          return;
        }
      }
    }
  }

  draw(ctx, tileSize) {
    for (const balloon of this.balloons) {
      const bob = Math.sin(balloon.phase) * 2.5;
      const cx = balloon.x + tileSize / 2;
      const cy = balloon.y + tileSize / 2 - 2 + bob;
      const rx = tileSize * 0.3;
      const ry = tileSize * 0.34;

      // Sombra no chão
      ctx.beginPath();
      ctx.ellipse(balloon.x + tileSize / 2, balloon.y + tileSize - 6, rx * 0.75, 4, 0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
      ctx.fill();

      // Corpo do balãozinho
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#ec4899';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#fbcfe8';
      ctx.stroke();

      // Brilho e olhinhos simples
      ctx.beginPath();
      ctx.arc(cx - rx * 0.32, cy - ry * 0.28, 2.5, 0, Math.PI * 2);
      ctx.fillStyle = '#fff1f2';
      ctx.fill();

      ctx.fillStyle = '#1e1b4b';
      ctx.beginPath();
      ctx.arc(cx - 4, cy + 1, 2, 0, Math.PI * 2);
      ctx.arc(cx + 4, cy + 1, 2, 0, Math.PI * 2);
      ctx.fill();

      // Rabicho do balão
      ctx.beginPath();
      ctx.moveTo(cx, cy + ry);
      ctx.lineTo(cx, cy + ry + 6);
      ctx.strokeStyle = '#f9a8d4';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
  }
}