// =====================
// ПУЛЯ
// =====================
import { Entity } from './Entity.js';

export class Bullet extends Entity {
  constructor(x, y, width, height, speed, color, damage, dx, dy, piercing) {
    super(x, y, width, height);
    this.speed = speed;
    this.color = color;
    this.damage = damage;
    this.dx = dx || 0;
    this.dy = dy || -speed;
    this.piercing = piercing || false;
  }

  update() {
    this.x += this.dx || 0;
    this.y += this.dy;
  }

  render(ctx) {
    ctx.fillStyle = this.color;
    ctx.fillRect(this.x, this.y, this.width, this.height);
    // Trail effect
    ctx.fillStyle = `${this.color}44`;
    ctx.fillRect(this.x + this.width / 2 - 1, this.y + this.height, 2, 8);
  }

  isOffscreenCanvas(canvasWidth, canvasHeight, margin = 20) {
    return (this.y < -margin || this.y > canvasHeight + margin ||
            this.x < -margin || this.x > canvasWidth + margin);
  }
}
