// =====================
// ВРАГ
// =====================
import { Entity } from './Entity.js';

export class Enemy extends Entity {
  constructor(typeConfig, x, y) {
    const baseSize = 30 * typeConfig.size;
    const sizeVariation = Math.random() * 10 - 5;
    const size = Math.max(20, baseSize + sizeVariation);
    
    super(x, y, size, size * 0.75);
    
    this.type = typeConfig.name === 'БОСС' ? 'boss' : 
                (typeConfig.speed === 3 ? 'fast' :
                 typeConfig.hp >= 5 ? 'heavy' :
                 typeConfig.shootRate > 0.01 ? 'shooter' : 'basic');
    
    // Re-derive type from config properties to match original
    if (typeConfig.name === 'БОСС') this.type = 'boss';
    else if (typeConfig.speed === 3) this.type = 'fast';
    else if (typeConfig.hp >= 5) this.type = 'heavy';
    else if (typeConfig.shootRate > 0.01) this.type = 'shooter';
    else this.type = 'basic';
    
    this.speed = typeConfig.speed * (1 + Math.random() * 0.3);
    this.color = typeConfig.color;
    this.trackColor = typeConfig.trackColor;
    this.turretColor = typeConfig.turretColor;
    this.hp = Math.ceil(typeConfig.hp * (1 + Math.floor(0 / 300) * 0.2)); // score set externally
    this.maxHp = this.hp;
    this.shootTimer = 60 + Math.floor(Math.random() * 120);
    this.dropsPowerUp = this.type !== 'boss';
    this.scoreValue = typeConfig.score;
    this.shootRate = typeConfig.shootRate;
    this.dir = Math.random() < 0.5 ? 1 : -1;
    this.dirTimer = 30 + Math.floor(Math.random() * 60);
    this.chaseTimer = 0;
    this.patrolDir = 1;
    this.patrolTimer = 60 + Math.floor(Math.random() * 120);
    this.markedForDeath = false;
  }

  update(player, canvasWidth, checkObstacleCollision, currentScore) {
    let newEnemyY = this.y + this.speed;
    let newEnemyX = this.x;

    // Преследование для shooter и boss
    if (this.type === 'shooter' || this.type === 'boss') {
      this.chaseTimer++;
      if (this.chaseTimer > 60) {
        this.chaseTimer = 0;
        const dx = (player.x + player.width / 2) - (this.x + this.width / 2);
        if (Math.abs(dx) > 50) {
          this.dir = dx > 0 ? 1 : -1;
        }
      }
    }

    // Патрулирование босса
    if (this.type === 'boss') {
      this.patrolTimer--;
      if (this.patrolTimer <= 0) {
        this.patrolDir = -this.patrolDir;
        this.patrolTimer = 90 + Math.floor(Math.random() * 90);
      }
      newEnemyX = this.x + this.patrolDir * this.speed * 0.5;
      newEnemyX = Math.max(0, Math.min(canvasWidth - this.width, newEnemyX));
      newEnemyY = Math.min(this.y, 80);
      if (newEnemyY < 80) newEnemyY += this.speed;
    } else {
      if (!this.dir || Math.random() < 0.02) {
        this.dir = Math.random() < 0.5 ? 1 : -1;
        this.dirTimer = 30 + Math.floor(Math.random() * 60);
      }
      this.dirTimer--;
      if (this.dirTimer <= 0) {
        this.dir = -this.dir;
        this.dirTimer = 30 + Math.floor(Math.random() * 60);
      }
      newEnemyX = this.x + this.dir * this.speed;
      newEnemyX = Math.max(0, Math.min(canvasWidth - this.width, newEnemyX));
    }

    const testRect = { x: newEnemyX, y: newEnemyY, width: this.width, height: this.height };
    let blocked = false;
    for (const obs of []) { // obstacles passed via checkObstacleCollision
      // handled externally
    }

    this.x = newEnemyX;
    this.y = newEnemyY;

    // Обновляем HP с учётом текущего счёта
    // (вызывается извне через applyScoreScaling)
  }

  tryShoot(player, canvasWidth) {
    this.shootTimer--;
    if (this.shootTimer <= 0) {
      this.shootTimer = Math.max(20, Math.floor(60 / this.shootRate * 60));
      
      const eCx = this.x + this.width / 2;
      const eCy = this.y + this.height;
      const dx = (player.x + player.width / 2) - eCx;
      const dy = (player.y + player.height / 2) - eCy;
      const dist = Math.sqrt(dx * dx + dy * dy);
      
      if (dist > 0) {
        const bulletSpeed = this.type === 'boss' ? 4 : 3 + Math.random();
        const bulletWidth = this.type === 'boss' ? 8 : 6;
        const bulletHeight = this.type === 'boss' ? 14 : 10;
        
        const bullets = [];
        
        // Основная пуля
        bullets.push({
          x: eCx - bulletWidth / 2,
          y: eCy,
          width: bulletWidth,
          height: bulletHeight,
          speed: bulletSpeed,
          color: this.type === 'boss' ? '#FF1744' : '#FF5722',
          dx: (dx / dist) * bulletSpeed,
          dy: (dy / dist) * bulletSpeed
        });
        
        // Босс стреляет тремя пушками
        if (this.type === 'boss') {
          const angles = [-0.2, 0.2];
          for (const angle of angles) {
            bullets.push({
              x: eCx - bulletWidth / 2,
              y: eCy,
              width: bulletWidth,
              height: bulletHeight,
              speed: bulletSpeed,
              color: '#FF1744',
              dx: ((dx / dist) * Math.cos(angle) - (dy / dist) * Math.sin(angle)) * bulletSpeed,
              dy: ((dx / dist) * Math.sin(angle) + (dy / dist) * Math.cos(angle)) * bulletSpeed
            });
          }
        }
        return bullets;
      }
    }
    return [];
  }

  takeDamage(amount) {
    this.hp -= amount;
    return this.hp <= 0;
  }

  isOffscreenCanvas(canvasHeight) {
    return this.y > canvasHeight;
  }
}
