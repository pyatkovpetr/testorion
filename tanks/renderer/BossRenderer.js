// =====================
// ОТРИСОВКА БОССА
// =====================
export class BossRenderer {
  drawBoss(ctx, enemy) {
    const x = enemy.x;
    const y = enemy.y;
    const w = enemy.width;
    const h = enemy.height;
    const cx = x + w / 2;
    const cy = y + h / 2;

    const pulse = 1 + Math.sin(Date.now() / 200) * 0.05;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(pulse, pulse);
    ctx.translate(-cx, -cy);

    ctx.shadowColor = '#FF1744';
    ctx.shadowBlur = 15 + Math.sin(Date.now() / 300) * 5;

    const trackW = 8;
    const trackX1 = x - trackW;
    const trackX2 = x + w;

    ctx.fillStyle = '#B71C1C';
    ctx.fillRect(trackX1, y, trackW, h);
    ctx.fillRect(trackX2, y, trackW, h);

    const segH = 8;
    const offset = (Date.now() / 25) % segH;
    ctx.fillStyle = '#D32F2F';
    for (let ty = y - segH + offset; ty < y + h + segH; ty += segH) {
      ctx.fillRect(trackX1, ty, trackW, 3);
      ctx.fillRect(trackX2, ty, trackW, 3);
    }

    ctx.shadowBlur = 0;

    const bodyPad = 5;
    this._roundRect(ctx, x + bodyPad, y + 3, w - bodyPad * 2, h - 6, 5);
    ctx.fillStyle = '#FF1744';
    ctx.fill();

    ctx.fillStyle = 'rgba(255,255,255,0.15)';
    ctx.fillRect(x + bodyPad + 3, y + 6, (w - bodyPad * 2) / 2 - 3, h / 3);

    // HP bar
    const hpRatio = enemy.hp / enemy.maxHp;
    const barWidth = w - 10;
    const barHeight = 6;
    const barX = x + 5;
    const barY = y - 12;
    ctx.fillStyle = 'rgba(0,0,0,0.7)';
    ctx.fillRect(barX - 1, barY - 1, barWidth + 2, barHeight + 2);
    ctx.fillStyle = hpRatio > 0.5 ? '#4CAF50' : hpRatio > 0.25 ? '#FF9800' : '#f44336';
    ctx.fillRect(barX, barY, barWidth * hpRatio, barHeight);
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 1;
    ctx.strokeRect(barX, barY, barWidth, barHeight);

    const barrelLen = h * 0.7;
    const barrelW = 7;

    // Центральная пушка
    const bx1 = cx - barrelW / 2;
    const by1 = cy + h * 0.2;
    const bex1 = cx + barrelW / 2;
    const bey1 = by1 + barrelLen;
    ctx.fillStyle = '#333';
    ctx.fillRect(bx1, by1, barrelW, bey1 - by1);
    ctx.fillStyle = '#222';
    ctx.fillRect(cx - barrelW / 2 - 2, bey1 - 4, barrelW + 4, 5);

    // Левая пушка
    const angleL = Math.PI / 4;
    const bx2 = cx - w * 0.2;
    const by2 = cy + h * 0.2;
    const bex2 = bx2 + Math.cos(angleL) * barrelLen;
    const bey2 = by2 + Math.sin(angleL) * barrelLen;
    ctx.save();
    ctx.translate(bx2, by2);
    ctx.rotate(angleL);
    ctx.fillStyle = '#333';
    ctx.fillRect(0, -barrelW / 2, barrelLen, barrelW);
    ctx.fillStyle = '#222';
    ctx.fillRect(barrelLen - 4, -barrelW / 2 - 2, 6, barrelW + 4);
    ctx.restore();

    // Правая пушка
    const angleR = -Math.PI / 4;
    const bx3 = cx + w * 0.2;
    const by3 = cy + h * 0.2;
    const bex3 = bx3 + Math.cos(angleR) * barrelLen;
    const bey3 = by3 + Math.sin(angleR) * barrelLen;
    ctx.save();
    ctx.translate(bx3, by3);
    ctx.rotate(angleR);
    ctx.fillStyle = '#333';
    ctx.fillRect(0, -barrelW / 2, barrelLen, barrelW);
    ctx.fillStyle = '#222';
    ctx.fillRect(barrelLen - 4, -barrelW / 2 - 2, 6, barrelW + 4);
    ctx.restore();

    // Башня
    const tw = w * 0.5;
    const th = h * 0.4;
    const tx = cx - tw / 2;
    const ty = cy - th / 2;

    ctx.fillStyle = '#D50000';
    this._roundRect(ctx, tx, ty, tw, th, 4);
    ctx.fill();

    ctx.fillStyle = '#fff';
    ctx.font = 'bold 16px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('☠', cx, cy);

    ctx.restore();
  }

  _roundRect(ctx, x, y, w, h, r) {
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
}
