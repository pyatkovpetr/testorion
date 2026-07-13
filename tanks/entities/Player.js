// =====================
// ИГРОК
// =====================
import { Entity } from './Entity.js';
import { Bullet } from './Bullet.js';

export class Player extends Entity {
  constructor(config) {
    super(config.x, config.y, config.width, config.height);
    this.speed = config.speed;
    this.maxAmmo = config.maxAmmo;
    this.ammo = config.maxAmmo;
    this.weapon = 'normal';
    this.fireCooldown = 0;
    this.powerUpTimer = 0;
    this.invincibleTimer = 0;
    this.bullets = [];
    // Store config for rendering
    this.color = config.color || '#4CAF50';
    this.trackColor = config.trackColor || '#2E7D32';
    this.turretColor = config.turretColor || '#388E3C';
  }

  update(keys, canvasWidth, canvasHeight, checkObstacleCollision) {
    if (this.fireCooldown > 0) this.fireCooldown--;
    if (this.powerUpTimer > 0) {
      this.powerUpTimer--;
      if (this.powerUpTimer <= 0) {
        this.weapon = 'normal';
      }
    }
    if (this.invincibleTimer > 0) this.invincibleTimer--;

    // Движение игрока
    let newX = this.x;
    let newY = this.y;

    if (keys['a'] || keys['arrowleft']) {
      newX = Math.max(0, this.x - this.speed);
    }
    if (keys['d'] || keys['arrowright']) {
      newX = Math.min(canvasWidth - this.width, this.x + this.speed);
    }
    if (keys['w'] || keys['arrowup']) {
      newY = Math.max(0, this.y - this.speed);
    }
    if (keys['s'] || keys['arrowdown']) {
      newY = Math.min(canvasHeight - this.height, this.y + this.speed);
    }

    if (!checkObstacleCollision(this, newX, this.y)) {
      this.x = newX;
    }
    if (!checkObstacleCollision(this, this.x, newY)) {
      this.y = newY;
    }
  }

  shoot(CONFIG) {
    if (this.ammo <= 0 || this.fireCooldown > 0) return null;

    const weapon = CONFIG.WEAPONS[this.weapon];
    this.ammo -= 1;
    if (this.ammo < 0) this.ammo = 0;
    this.fireCooldown = Math.max(1, Math.floor(15 / weapon.fireRate));

    const cx = this.x + this.width / 2;
    const cy = this.y;

    if (this.weapon === 'shotgun') {
      const angles = [-0.3, -0.15, 0, 0.15, 0.3];
      const bullets = [];
      for (const angle of angles) {
        bullets.push(new Bullet(
          cx - weapon.bulletWidth / 2, cy,
          weapon.bulletWidth, weapon.bulletHeight,
          weapon.bulletSpeed, weapon.color,
          1,
          Math.sin(angle) * weapon.bulletSpeed * 0.3,
          -weapon.bulletSpeed * Math.cos(angle),
          false
        ));
      }
      return bullets;
    } else {
      const isPiercing = this.weapon === 'piercing';
      return [new Bullet(
        cx - weapon.bulletWidth / 2, cy,
        weapon.bulletWidth, weapon.bulletHeight,
        weapon.bulletSpeed, weapon.color,
        weapon.damage,
        0, -weapon.bulletSpeed,
        isPiercing
      )];
    }
  }

  takeDamage() {
    this.invincibleTimer = 90;
  }

  reset(config) {
    this.x = config.x;
    this.y = config.y;
    this.ammo = config.maxAmmo;
    this.maxAmmo = config.maxAmmo;
    this.weapon = 'normal';
    this.fireCooldown = 0;
    this.powerUpTimer = 0;
    this.invincibleTimer = 0;
    this.bullets = [];
  }

  getBounds() {
    return this;
  }
}
