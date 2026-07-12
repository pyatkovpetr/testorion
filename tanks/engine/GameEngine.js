// =====================
// ГЛАВНЫЙ КЛАСС ИГРЫ
// =====================
import { CONFIG } from './Config.js';
import { Player } from '../entities/Player.js';
import { Enemy } from '../entities/Enemy.js';
import { Obstacle } from '../entities/Obstacle.js';
import { CollisionSystem } from '../systems/CollisionSystem.js';
import { WaveSystem } from '../systems/WaveSystem.js';
import { SpawnSystem } from '../systems/SpawnSystem.js';
import { ScoreSystem } from '../systems/ScoreSystem.js';
import { TankRenderer } from '../renderer/TankRenderer.js';
import { BossRenderer } from '../renderer/BossRenderer.js';
import { HUDRenderer } from '../renderer/HUDRenderer.js';
import { EffectRenderer } from '../renderer/EffectRenderer.js';
import { Renderer } from '../renderer/Renderer.js';
import { AudioManager } from './AudioManager.js';

export class GameEngine {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.config = CONFIG;
    
    // Systems
    this.scoreSystem = new ScoreSystem(CONFIG.HIGH_SCORE_KEY);
    this.waveSystem = new WaveSystem(CONFIG);
    this.spawnSystem = new SpawnSystem(CONFIG);
    
    // Entities
    this.player = new Player(CONFIG.PLAYER);
    this.enemies = [];
    this.enemyBullets = [];
    this.obstacles = [];
    this.powerUps = [];
    this.ammoCrates = [];
    this.particles = [];
    this.floatingTexts = [];
    
    // State
    this.lives = 3;
    this.gameOver = false;
    this.paused = false;
    this.gameStarted = true;
    this.gamePausedByVisibility = false;
    
    // UI cache
    this.lastUIData = { score: null, lives: null, ammo: null, maxAmmo: null, weaponName: null, highScore: null, wave: null };
    
    // Audio
    this.audio = new AudioManager();
    
    // Input keys state (for mobile touch buttons)
    this.inputKeys = {};
    
    // Renderers
    this.tankRenderer = new TankRenderer();
    this.bossRenderer = new BossRenderer();
    this.hudRenderer = new HUDRenderer();
    this.effectRenderer = new EffectRenderer();
    this.renderer = new Renderer(this.ctx, this.config);
  }

  init() {
    this.createMap();
    this.updateUI();
  }

  createMap() {
    this.obstacles = [];
    const cellSize = 40;
    const rows = Math.floor(this.canvas.height / cellSize);
    const cols = Math.floor(this.canvas.width / cellSize);
    const mapSeed = Math.floor(Math.random() * 1000000);
    
    const rng = this._mulberry32(mapSeed);
    const mapIndex = Math.floor(rng() * 4);
    
    const maps = [
      // Карта 1: Классическая
      () => [{ sx: 100, sy: 200, w: 3, h: 1 }, { sx: 350, sy: 150, w: 3, h: 1 },
        { sx: 600, sy: 200, w: 3, h: 1 }, { sx: 150, sy: 350, w: 2, h: 1 },
        { sx: 500, sy: 350, w: 2, h: 1 }, { sx: 200, sy: 100, w: 1, h: 2 },
        { sx: 450, sy: 250, w: 1, h: 2 }, { sx: 700, sy: 100, w: 1, h: 2 },
        { sx: 50, sy: 400, w: 2, h: 1 }, { sx: 700, sy: 400, w: 2, h: 1 },
        { sx: 300, sy: 280, w: 2, h: 1 }],
      // Карта 2: Крест
      () => [{ sx: 300, sy: 100, w: 2, h: 3 }, { sx: 300, sy: 300, w: 2, h: 3 },
        { sx: 100, sy: 250, w: 3, h: 2 }, { sx: 550, sy: 250, w: 3, h: 2 },
        { sx: 200, sy: 150, w: 2, h: 1 }, { sx: 500, sy: 150, w: 2, h: 1 },
        { sx: 200, sy: 400, w: 2, h: 1 }, { sx: 500, sy: 400, w: 2, h: 1 },
        { sx: 350, sy: 450, w: 2, h: 1 }],
      // Карта 3: Лабиринт
      () => {
        const patterns = [];
        for (let i = 0; i < 8; i++) {
          const y = 80 + i * 60;
          const gap = Math.floor(rng() * 4) * 2 + 1;
          const gapX = Math.floor(rng() * 5) * 100 + 50;
          if (gapX > 50) patterns.push({ sx: 50, sy: y, w: Math.max(1, Math.floor((gapX - 50) / cellSize)), h: 1 });
          const rightStart = gapX + Math.floor(gap / 2) * cellSize;
          if (rightStart < 700) patterns.push({ sx: rightStart, sy: y, w: Math.max(1, Math.floor((800 - rightStart) / cellSize)), h: 1 });
        }
        return patterns;
      },
      // Карта 4: Острова
      () => {
        const patterns = [];
        const count = 8 + Math.floor(rng() * 5);
        for (let i = 0; i < count; i++) {
          const px = Math.floor(rng() * 16) * 40 + 20;
          const py = Math.floor(rng() * 12) * 40 + 60;
          const pw = 1 + Math.floor(rng() * 2);
          const ph = 1 + Math.floor(rng() * 2);
          if (py > 450) continue;
          patterns.push({ sx: px, sy: py, w: pw, h: ph });
        }
        return patterns;
      }
    ];
    
    const selectedMap = maps[mapIndex]();
    for (const pattern of selectedMap) {
      for (let r = 0; r < pattern.h; r++) {
        for (let c = 0; c < pattern.w; c++) {
          this.obstacles.push(new Obstacle(
            pattern.sx + c * cellSize,
            pattern.sy + r * cellSize,
            cellSize, cellSize, 3
          ));
        }
      }
    }
  }

  _mulberry32(a) {
    return function() {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      let t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  update() {
    if (this.gameOver || !this.gameStarted || this.paused || this.gamePausedByVisibility) return;

    // === ОБНОВЛЕНИЕ ИГРОКА ===
    this.player.update(this.inputKeys || {}, this.canvas.width, this.canvas.height,
      (entity, newX, newY) => CollisionSystem.checkObstacleCollision(entity, newX, newY, this.obstacles));

    // === ПУЛИ ИГРОКА ===
    for (let i = this.player.bullets.length - 1; i >= 0; i--) {
      const bullet = this.player.bullets[i];
      bullet.update();

      if (bullet.isOffscreenCanvas(this.canvas.width, this.canvas.height)) {
        this.player.bullets.splice(i, 1);
        continue;
      }

      const hitResult = CollisionSystem.bulletVsEntities(bullet, [], this.obstacles, this.config);
      if (hitResult.hit) {
        this.player.bullets.splice(i, 1);
        continue;
      }
      
      if (hitResult.obstacleDestroyed) {
        this.scoreSystem.add(2);
      }
    }

    // === СИСТЕМА ВОЛН ===
    if (this.waveSystem.transition) {
      const result = this.waveSystem.update(this.enemies, this.config.SPAWN.maxEnemies);
      if (result === 'new_wave') {
        this.waveSystem.startNewWave(this.config);
      }
    } else {
      const spawnResult = this.waveSystem.update(this.enemies, this.config.SPAWN.maxEnemies);
      if (spawnResult) {
        if (spawnResult.type === 'boss') {
          // Босс спавнится отдельно
          const bossType = this.config.ENEMY_TYPES.boss;
          const enemy = new Enemy(bossType, 0, -40);
          // Adjust position
          enemy.x = Math.random() * (this.canvas.width - enemy.width);
          enemy.y = -enemy.height;
          this.enemies.push(enemy);
          this.waveSystem.enemiesInWave++;
        } else {
          const enemy = this.spawnSystem.spawnEnemy(spawnResult.type, this.config.ENEMY_TYPES, 
            this.canvas.width, this.obstacles, this.scoreSystem.score);
          this.enemies.push(enemy);
          this.waveSystem.enemiesInWave++;
        }
      }
    }

    // === ЯЩИКИ С ПАТРОНАМИ ===
    const crateSpawn = this.spawnSystem.trySpawnAmmoCrate(this.canvas.width, this.canvas.height, this.ammoCrates);
    if (crateSpawn) {
      this.ammoCrates.push(crateSpawn);
    }

    for (let i = this.ammoCrates.length - 1; i >= 0; i--) {
      const crate = this.ammoCrates[i];
      if (typeof crate.update === 'function') {
        crate.update();
      } else {
        // Plain object format
        crate.bobOffset += 0.08;
        crate.pulsePhase += 0.05;
        if (crate.lifetime !== undefined) crate.lifetime--;
      }

      const crateBounds = { x: crate.x - crate.width/2, y: crate.y - crate.height/2, width: crate.width, height: crate.height };
      if (CollisionSystem.rect(this.player, crateBounds)) {
        this.player.ammo = Math.min(this.player.maxAmmo, this.player.ammo + 15);
        const newParticles = this.spawnSystem.createExplosion(crate.x, crate.y, '#4CAF50', 10);
        this.particles.push(...newParticles);
        this.audio.play('crate');
        this.floatingTexts.push(this.spawnSystem.spawnFloatingText(crate.x, crate.y - 20, '+15 PAT', '#4CAF50'));
        this.ammoCrates.splice(i, 1);
        this.updateUI();
        continue;
      }

      if (crate.lifetime !== undefined && crate.lifetime <= 0) {
        this.ammoCrates.splice(i, 1);
      }
    }

    // === ВРАГИ ===
    for (let eIndex = this.enemies.length - 1; eIndex >= 0; eIndex--) {
      const enemy = this.enemies[eIndex];
      
      enemy.update(this.player, this.canvas.width, 
        (ent, nx, ny) => CollisionSystem.checkObstacleCollision(ent, nx, ny, this.obstacles),
        this.scoreSystem.score);

      // Стрельба врагов
      const newBullets = enemy.tryShoot(this.player, this.canvas.width);
      this.enemyBullets.push(...newBullets);

      // Пуля игрока vs враг
      for (let bIndex = this.player.bullets.length - 1; bIndex >= 0; bIndex--) {
        const bullet = this.player.bullets[bIndex];
        if (CollisionSystem.rect(bullet, enemy)) {
          const killed = enemy.takeDamage(bullet.damage);
          this.audio.play('hit');

          if (!bullet.piercing) {
            this.player.bullets.splice(bIndex, 1);
          }

          if (killed) {
            const newParticles = this.spawnSystem.createExplosion(
              enemy.x + enemy.width / 2, enemy.y + enemy.height / 2, '#FF5722', 20);
            this.particles.push(...newParticles);
            this.audio.play('explosion');
            if (enemy.dropsPowerUp) {
              this.powerUps.push(this.spawnSystem.spawnPowerUp(
                enemy.x + enemy.width / 2, enemy.y + enemy.height / 2, this.config.POWERUP_TYPES));
            }
            this.scoreSystem.add(enemy.scoreValue || 10);
            enemy.markedForDeath = true;
          }
          break;
        }
      }

      if (enemy.markedForDeath) {
        this.enemies.splice(eIndex, 1);
        continue;
      }

      // Столкновение с игроком
      if (CollisionSystem.rect(this.player, enemy) && this.player.invincibleTimer <= 0) {
        const newParticles = this.spawnSystem.createExplosion(
          enemy.x + enemy.width / 2, enemy.y + enemy.height / 2, '#FF5722', 15);
        this.particles.push(...newParticles);
        this.audio.play('explosion');
        this.enemies.splice(eIndex, 1);
        this.lives--;
        this.player.invincibleTimer = this.config.INVINCIBLE_FRAMES;
        this.updateUI();

        if (this.lives <= 0) {
          this.gameOver = true;
          this.scoreSystem.checkHighScore();
        }
        continue;
      }

      // Удаление за пределами экрана
      if (enemy.isOffscreenCanvas(this.canvas.height)) {
        this.enemies.splice(eIndex, 1);
      }
    }

    // === БОНУСЫ ===
    for (let i = this.powerUps.length - 1; i >= 0; i--) {
      const pu = this.powerUps[i];
      pu.update();

      const puBounds = { x: pu.x + pu.width/2 - pu.width/2, y: pu.y + pu.height/2 - pu.height/2, width: pu.width, height: pu.height };
      if (CollisionSystem.rect(this.player, puBounds)) {
        this.applyPowerUp(pu.type);
        this.audio.play('powerup');
        this.floatingTexts.push(this.spawnSystem.spawnFloatingText(
          pu.x + pu.width/2, pu.y + pu.height/2 - 20,
          this.config.POWERUP_TYPES[pu.type].label, this.config.POWERUP_TYPES[pu.type].color));
        this.powerUps.splice(i, 1);
        continue;
      }

      if (pu.y > this.canvas.height + 30) {
        this.powerUps.splice(i, 1);
      }
    }

    // === ВРАЖЕСКИЕ ПУЛИ ===
    for (let i = this.enemyBullets.length - 1; i >= 0; i--) {
      const bullet = this.enemyBullets[i];
      bullet.x += bullet.dx || 0;
      bullet.y += bullet.dy;

      if (bullet.y > this.canvas.height + 20 || bullet.y < -20 || bullet.x < -20 || bullet.x > this.canvas.width + 20) {
        this.enemyBullets.splice(i, 1);
        continue;
      }

      let hitObstacle = false;
      for (let j = this.obstacles.length - 1; j >= 0; j--) {
        const obs = this.obstacles[j];
        if (obs.hp > 0 && CollisionSystem.rect(bullet, obs)) {
          obs.hp -= 1;
          if (obs.hp <= 0) {
            this.obstacles.splice(j, 1);
            this.scoreSystem.add(2);
          }
          const newParticles = this.spawnSystem.createExplosion(
            bullet.x + bullet.width/2, bullet.y + bullet.height/2, '#FF5722', 5);
          this.particles.push(...newParticles);
          this.audio.play('hit');
          hitObstacle = true;
          break;
        }
      }
      if (hitObstacle) {
        this.enemyBullets.splice(i, 1);
        continue;
      }

      if (CollisionSystem.rect(bullet, this.player) && this.player.invincibleTimer <= 0) {
        const newParticles = this.spawnSystem.createExplosion(
          this.player.x + this.player.width/2, this.player.y + this.player.height/2, '#FF5722', 10);
        this.particles.push(...newParticles);
        this.audio.play('explosion');
        this.enemyBullets.splice(i, 1);
        this.lives--;
        this.player.invincibleTimer = this.config.INVINCIBLE_FRAMES;
        this.updateUI();
        if (this.lives <= 0) {
          this.gameOver = true;
          this.scoreSystem.checkHighScore();
        }
        continue;
      }
    }

    // === ЧАСТИЦЫ ===
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.update();
      if (p.isDead()) {
        this.particles.splice(i, 1);
      }
    }

    // === ВСПЛЫВАЮЩИЙ ТЕКСТ ===
    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.y -= 1;
      ft.life--;
      if (ft.life <= 0) {
        this.floatingTexts.splice(i, 1);
      }
    }
  }

  draw() {
    this.renderer.renderBackground(this.canvas.width, this.canvas.height);
    
    // Препятствия
    for (const obs of this.obstacles) {
      this.effectRenderer.drawObstacle(obs, this.ctx);
    }

    // Бонусы
    for (const pu of this.powerUps) {
      pu.render(this.ctx, this.config.POWERUP_TYPES);
    }

    // Ящики
    for (const crate of this.ammoCrates) {
      if (typeof crate.render === 'function') {
        crate.render(this.ctx);
      } else {
        // Plain object - use inline rendering
        const bobY = Math.sin(crate.bobOffset || 0) * 3;
        const pulse = 1 + Math.sin(crate.pulsePhase || 0) * 0.1;
        const cx = crate.x;
        const cy = crate.y + bobY;
        const size = (crate.width / 2) * pulse;
        this.ctx.shadowColor = '#4CAF50';
        this.ctx.shadowBlur = 8 + Math.sin(crate.pulsePhase || 0) * 4;
        this.ctx.fillStyle = '#795548';
        this.ctx.fillRect(cx - size, cy - size, size * 2, size * 2);
        this.ctx.strokeStyle = '#FFC107';
        this.ctx.lineWidth = 2;
        this.ctx.beginPath();
        this.ctx.moveTo(cx - size, cy - size);
        this.ctx.lineTo(cx + size, cy + size);
        this.ctx.moveTo(cx + size, cy - size);
        this.ctx.lineTo(cx - size, cy + size);
        this.ctx.stroke();
        this.ctx.shadowBlur = 0;
        this.ctx.fillStyle = '#fff';
        this.ctx.font = 'bold 14px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';
        this.ctx.fillText('A', cx, cy);
        if (crate.lifetime !== undefined) {
          const lifeRatio = crate.lifetime / 900;
          if (lifeRatio < 0.33) {
            const flash = Math.sin(Date.now() / 100) > 0;
            if (flash) {
              this.ctx.fillStyle = `rgba(255, 0, 0, ${0.3 * (1 - lifeRatio)})`;
              this.ctx.fillRect(cx - size, cy - size, size * 2, size * 2);
            }
          }
        }
      }
    }

    // Игрок
    if (this.player.invincibleTimer > 0 && Math.floor(this.player.invincibleTimer / this.config.INVINCIBLE_BLINK_INTERVAL) % 2 === 0) {
      this.ctx.globalAlpha = 0.4;
    }
    this.tankRenderer.drawTank(this.ctx, this.player.x, this.player.y, this.player.width, this.player.height,
      this.player.color, this.player.trackColor, this.player.turretColor, 0, true);
    this.ctx.globalAlpha = 1;

    // Пули игрока
    for (const bullet of this.player.bullets) {
      bullet.render(this.ctx);
    }

    // Вражеские пули
    for (const bullet of this.enemyBullets) {
      this.ctx.fillStyle = bullet.color;
      this.ctx.fillRect(bullet.x, bullet.y, bullet.width, bullet.height);
      this.ctx.shadowColor = '#FF5722';
      this.ctx.shadowBlur = 6;
      this.ctx.fillRect(bullet.x, bullet.y, bullet.width, bullet.height);
      this.ctx.shadowBlur = 0;
    }

    // Частицы
    for (const p of this.particles) {
      p.render(this.ctx);
    }

    // Враги
    for (const enemy of this.enemies) {
      if (enemy.type === 'boss') {
        this.bossRenderer.drawBoss(this.ctx, enemy);
      } else {
        const typeData = this.config.ENEMY_TYPES[enemy.type] || this.config.ENEMY_TYPES.basic;
        this.tankRenderer.drawTank(this.ctx, enemy.x, enemy.y, enemy.width, enemy.height,
          typeData.color, typeData.trackColor, typeData.turretColor, 0, false);
      }
    }

    // HUD
    this.hudRenderer.drawHUD(this.ctx, this.player, this.config, this.scoreSystem.score, 
      this.waveSystem.currentWave, this.waveSystem.enemiesInWave, this.waveSystem.maxEnemiesInWave,
      this.waveSystem.isBossWave());

    // Всплывающий текст
    this.effectRenderer.drawFloatingTexts(this.floatingTexts, this.ctx);

    // Оверлеи
    this.renderer.drawOverlays(this.ctx, this.gameStarted, this.gameOver, this.scoreSystem.score,
      this.scoreSystem.highScore, this.waveSystem.announceTimer, this.waveSystem.currentWave,
      this.waveSystem.isBossWave(), this.paused, this.canvas.width, this.canvas.height);
  }

  gameLoop() {
    this.update();
    this.draw();
    requestAnimationFrame(() => this.gameLoop());
  }

  shoot() {
    if (this.gameOver || !this.gameStarted || this.paused) return;
    const bullets = this.player.shoot(this.config);
    if (bullets) {
      if (Array.isArray(bullets)) {
        this.player.bullets.push(...bullets);
      } else {
        this.player.bullets.push(bullets);
      }
      this.audio.play('shoot');
      this.updateUI();
    }
  }

  applyPowerUp(type) {
    const puType = this.config.POWERUP_TYPES[type];
    switch (type) {
      case 'ammo':
        this.player.ammo = Math.min(this.player.maxAmmo, this.player.ammo + 15);
        break;
      case 'rapid':
        this.player.weapon = 'rapid';
        this.player.powerUpTimer = 600;
        break;
      case 'shotgun':
        this.player.weapon = 'shotgun';
        this.player.powerUpTimer = 600;
        break;
      case 'piercing':
        this.player.weapon = 'piercing';
        this.player.powerUpTimer = 600;
        break;
      case 'life':
        this.lives = Math.min(5, this.lives + 1);
        break;
    }
    this.updateUI();
  }

  resetGame() {
    this.scoreSystem.reset();
    this.lives = 3;
    this.gameOver = false;
    this.paused = false;
    this.gamePausedByVisibility = false;
    this.enemies = [];
    this.enemyBullets = [];
    this.particles = [];
    this.powerUps = [];
    this.ammoCrates = [];
    this.floatingTexts = [];
    this.player.reset(this.config.PLAYER);
    this.waveSystem.reset();
    this.waveSystem.announceTimer = 180;
    this.createMap();
    this.updateUI();
  }

  startGame() {
    this.gameStarted = true;
    this.resetGame();
  }

  togglePause() {
    if (this.gameStarted && !this.gameOver) {
      this.paused = !this.paused;
    }
  }

  updateUI() {
    const weapon = this.config.WEAPONS[this.player.weapon];
    
    if (this.lastUIData.score !== this.scoreSystem.score) {
      const el = document.getElementById('score');
      if (el) el.textContent = this.scoreSystem.score;
      this.lastUIData.score = this.scoreSystem.score;
    }
    if (this.lastUIData.lives !== this.lives) {
      const el = document.getElementById('lives');
      if (el) el.textContent = this.lives;
      this.lastUIData.lives = this.lives;
    }
    if (this.lastUIData.ammo !== this.player.ammo) {
      const el = document.getElementById('ammo');
      if (el) el.textContent = this.player.ammo;
      this.lastUIData.ammo = this.player.ammo;
    }
    if (this.lastUIData.maxAmmo !== this.player.maxAmmo) {
      const el = document.getElementById('maxAmmo');
      if (el) el.textContent = this.player.maxAmmo;
      this.lastUIData.maxAmmo = this.player.maxAmmo;
    }
    if (this.lastUIData.weaponName !== weapon.name) {
      const el = document.getElementById('weaponName');
      if (el) el.textContent = weapon.name;
      this.lastUIData.weaponName = weapon.name;
    }
    if (this.lastUIData.highScore !== this.scoreSystem.highScore) {
      const el = document.getElementById('highScore');
      if (el) el.textContent = this.scoreSystem.highScore;
      this.lastUIData.highScore = this.scoreSystem.highScore;
    }
    if (this.lastUIData.wave !== this.waveSystem.currentWave) {
      const el = document.getElementById('wave');
      if (el) el.textContent = this.waveSystem.currentWave;
      this.lastUIData.wave = this.waveSystem.currentWave;
    }
  }

  getState() {
    return {
      score: this.scoreSystem.score,
      lives: this.lives,
      gameOver: this.gameOver,
      paused: this.paused,
      gameStarted: this.gameStarted,
      player: {
        x: this.player.x,
        y: this.player.y,
        width: this.player.width,
        height: this.player.height,
        ammo: this.player.ammo,
        maxAmmo: this.player.maxAmmo,
        weapon: this.player.weapon,
        invincibleTimer: this.player.invincibleTimer
      },
      enemies: this.enemies.map(e => ({ type: e.type, x: e.x, y: e.y, width: e.width, height: e.height })),
      enemyCount: this.enemies.length,
      obstacles: this.obstacles.map(o => ({ hp: o.hp, maxHp: o.maxHp })),
      obstacleCount: this.obstacles.length,
      currentWave: this.waveSystem.currentWave,
      weapons: this.config.WEAPONS,
      powerUpTypes: this.config.POWERUP_TYPES,
      enemyTypes: this.config.ENEMY_TYPES
    };
  }
}
