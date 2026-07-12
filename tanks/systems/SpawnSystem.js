// =====================
// СИСТЕМА СПАВНА
// =====================
import { Enemy } from '../entities/Enemy.js';
import { PowerUp } from '../entities/PowerUp.js';
import { AmmoCrate } from '../entities/AmmoCrate.js';
import { Particle } from '../entities/Particle.js';

export class SpawnSystem {
  constructor(config) {
    this.ammoCrateSpawnTimer = 0;
    this.maxEnemiesOnScreen = config.SPAWN.maxEnemies || 8;
    this.ammoCrateMax = config.SPAWN.ammoCrateMax || 2;
    this.ammoCrateLifetime = config.SPAWN.ammoCrateLifetime || 900;
    this.ammoCrateInterval = config.SPAWN.ammoCrateSpawnInterval || 600;
  }

  spawnEnemy(type, ENEMY_TYPES, canvasWidth, obstacles, currentScore) {
    const enemyType = ENEMY_TYPES[type] || ENEMY_TYPES.basic;
    
    let ex, ey, valid;
    let attempts = 0;
    do {
      ex = Math.random() * (canvasWidth - 30);
      ey = -30;
      valid = true;
      const testRect = { x: ex, y: ey, width: 30, height: 22 };
      for (const obs of obstacles) {
        if (obs.hp > 0 && this._rectCollision(testRect, obs)) {
          valid = false;
          break;
        }
      }
      attempts++;
    } while (!valid && attempts < 20);

    const baseSize = 30 * enemyType.size;
    const sizeVariation = Math.random() * 10 - 5;
    const size = Math.max(20, baseSize + sizeVariation);

    return new Enemy(enemyType, ex, ey);
  }

  _rectCollision(a, b) {
    return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
  }

  spawnPowerUp(x, y, POWERUP_TYPES) {
    const types = Object.keys(POWERUP_TYPES);
    const type = types[Math.floor(Math.random() * types.length)];
    return new PowerUp(x, y, type);
  }

  trySpawnAmmoCrate(canvasWidth, canvasHeight, ammoCrates) {
    if (ammoCrates.length >= this.ammoCrateMax) return null;
    
    this.ammoCrateSpawnTimer++;
    if (this.ammoCrateSpawnTimer >= this.ammoCrateInterval) {
      const crateX = 50 + Math.random() * (canvasWidth - 100);
      const crateY = 50 + Math.random() * (canvasHeight - 200);
      this.ammoCrateSpawnTimer = 0;
      return { x: crateX, y: crateY };
    }
    return null;
  }

  createExplosion(x, y, color, count) {
    const particles = [];
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 1 + Math.random() * 4;
      particles.push(new Particle(
        x, y,
        Math.cos(angle) * speed, Math.sin(angle) * speed,
        20 + Math.floor(Math.random() * 20),
        2 + Math.random() * 4,
        color
      ));
    }
    return particles;
  }

  spawnFloatingText(x, y, text, color) {
    return { x, y, text, color, life: 60, maxLife: 60 };
  }
}
