// =====================
// БОНУС (Power-Up)
// =====================
import { Entity } from './Entity.js';

export class PowerUp extends Entity {
  constructor(x, y, type, speed = 1.5) {
    super(x - 12.5, y - 12.5, 25, 25);
    this.type = type;
    this.speed = speed;
    this.bobOffset = Math.random() * Math.PI * 2;
  }

  update() {
    this.y += this.speed;
    this.bobOffset += 0.1;
  }

  render(ctx, POWERUP_TYPES) {
    const puType = POWERUP_TYPES[this.type];
    const bobY = Math.sin(this.bobOffset) * 3;
    const px = this.x + this.width / 2;
    const py = this.y + this.height / 2 + bobY;

    ctx.shadowColor = puType.color;
    ctx.shadowBlur = 10;

    ctx.fillStyle = puType.color;
    ctx.beginPath();
    ctx.arc(px, py, this.width / 2 + 2, 0, Math.PI * 2);
    ctx.fill();

    ctx.shadowBlur = 0;

    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(px, py, this.width / 2 + 2, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#fff';
    ctx.font = 'bold 14px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(puType.symbol, px, py);
  }
}
