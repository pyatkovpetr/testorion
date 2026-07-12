// =====================
// ЯЩИК С ПАТРОНАМИ
// =====================
import { Entity } from './Entity.js';

export class AmmoCrate extends Entity {
  constructor(x, y) {
    super(x - 14, y - 14, 28, 28);
    this.bobOffset = Math.random() * Math.PI * 2;
    this.pulsePhase = 0;
    this.lifetime = 900;
  }

  update() {
    this.bobOffset += 0.08;
    this.pulsePhase += 0.05;
    if (this.lifetime !== undefined) this.lifetime--;
  }

  render(ctx) {
    const bobY = Math.sin(this.bobOffset) * 3;
    const pulse = 1 + Math.sin(this.pulsePhase) * 0.1;
    const cx = this.x + this.width / 2;
    const cy = this.y + this.height / 2 + bobY;
    const size = (this.width / 2) * pulse;

    ctx.shadowColor = '#4CAF50';
    ctx.shadowBlur = 8 + Math.sin(this.pulsePhase) * 4;

    ctx.fillStyle = '#795548';
    ctx.fillRect(cx - size, cy - size, size * 2, size * 2);

    ctx.strokeStyle = '#FFC107';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx - size, cy - size);
    ctx.lineTo(cx + size, cy + size);
    ctx.moveTo(cx + size, cy - size);
    ctx.lineTo(cx - size, cy + size);
    ctx.stroke();

    ctx.shadowBlur = 0;
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 14px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('A', cx, cy);

    // Индикатор времени жизни
    if (this.lifetime !== undefined) {
      const lifeRatio = this.lifetime / 900;
      if (lifeRatio < 0.33) {
        const flash = Math.sin(Date.now() / 100) > 0;
        if (flash) {
          ctx.fillStyle = `rgba(255, 0, 0, ${0.3 * (1 - lifeRatio)})`;
          ctx.fillRect(cx - size, cy - size, size * 2, size * 2);
        }
      }
    }
  }

  isExpired() {
    return this.lifetime <= 0;
  }
}
