// =====================
// ОТРИСОВКА ЭФФЕКТОВ
// =====================
export class EffectRenderer {
  drawObstacle(ctx, obs) {
    if (obs.hp <= 0) return;

    const hpRatio = obs.hp / obs.maxHp;
    const brickColor = hpRatio > 0.66 ? '#8D6E63' : hpRatio > 0.33 ? '#795548' : '#5D4037';
    const mortarColor = '#4E342E';

    ctx.fillStyle = brickColor;
    ctx.fillRect(obs.x, obs.y, obs.width, obs.height);

    ctx.strokeStyle = mortarColor;
    ctx.lineWidth = 1;
    const brickH = 10;
    const brickW = 20;

    for (let row = 0; row < obs.height; row += brickH) {
      const offset = (row / brickH) % 2 === 0 ? 0 : brickW / 2;
      for (let col = -brickW; col < obs.width; col += brickW) {
        ctx.strokeRect(obs.x + col + offset, obs.y + row, brickW, brickH);
      }
    }

    if (hpRatio <= 0.66) {
      ctx.strokeStyle = 'rgba(0,0,0,0.5)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(obs.x + 10, obs.y + 5);
      ctx.lineTo(obs.x + 20, obs.y + 20);
      ctx.lineTo(obs.x + 15, obs.y + 35);
      ctx.stroke();
    }
    if (hpRatio <= 0.33) {
      ctx.beginPath();
      ctx.moveTo(obs.x + 30, obs.y + 10);
      ctx.lineTo(obs.x + 25, obs.y + 25);
      ctx.lineTo(obs.x + 35, obs.y + 38);
      ctx.stroke();
    }

    if (hpRatio < 1) {
      ctx.fillStyle = `rgba(0,0,0,${(1 - hpRatio) * 0.4})`;
      ctx.fillRect(obs.x, obs.y, obs.width, obs.height);
    }
  }

  drawFloatingTexts(floatingTexts, ctx) {
    for (const ft of floatingTexts) {
      const alpha = ft.life / ft.maxLife;
      ctx.globalAlpha = alpha;
      ctx.fillStyle = ft.color;
      ctx.font = 'bold 14px Arial';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(ft.text, ft.x, ft.y);
    }
    ctx.globalAlpha = 1;
  }
}
