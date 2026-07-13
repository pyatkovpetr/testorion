// =====================
// ОТРИСОВКА ТАНКА
// =====================
export class TankRenderer {
  drawTank(ctx, x, y, w, h, bodyColor, trackColor, turretColor, angle, isPlayer) {
    const cx = x + w / 2;
    const cy = y + h / 2;

    const trackW = 5;
    const trackH = h;
    const trackX1 = x - trackW;
    const trackX2 = x + w;

    ctx.fillStyle = trackColor;
    ctx.fillRect(trackX1, y, trackW, trackH);
    ctx.fillRect(trackX2, y, trackW, trackH);

    const segH = 6;
    const offset = (Date.now() / 30) % segH;
    ctx.fillStyle = isPlayer ? '#2E7D32' : '#B71C1C';
    for (let ty = y - segH + offset; ty < y + h + segH; ty += segH) {
      ctx.fillRect(trackX1, ty, trackW, 2);
      ctx.fillRect(trackX2, ty, trackW, 2);
    }

    const wheelR = 4;
    const wheelCount = 4;
    ctx.fillStyle = '#555';
    for (let i = 0; i < wheelCount; i++) {
      const wy = y + (h / (wheelCount + 1)) * (i + 1);
      ctx.beginPath();
      ctx.arc(trackX1 + trackW / 2, wy, wheelR, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(trackX2 + trackW / 2, wy, wheelR, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = '#444';
    ctx.beginPath();
    ctx.arc(trackX1 + trackW / 2, y + h - 4, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(trackX2 + trackW / 2, y + h - 4, 6, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = bodyColor;
    const bodyPad = 3;
    this._roundRect(ctx, x + bodyPad, y + 2, w - bodyPad * 2, h - 4, 3);
    ctx.fill();

    ctx.fillStyle = 'rgba(255,255,255,0.1)';
    ctx.fillRect(x + bodyPad + 2, y + 4, (w - bodyPad * 2) / 2 - 2, h / 3);

    const tw = w * 0.55;
    const th = h * 0.45;
    const tx = cx - tw / 2;
    const ty = y + h * 0.15;

    ctx.fillStyle = turretColor;
    this._roundRect(ctx, tx, ty, tw, th, 3);
    ctx.fill();

    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    ctx.fillRect(tx + 2, ty + 2, tw / 2 - 2, th / 3);

    const barrelLen = h * 0.9;
    const barrelW = 5;
    let bx, by, bex, bey;

    if (isPlayer) {
      bx = cx - barrelW / 2;
      by = ty;
      bex = cx + barrelW / 2;
      bey = ty - barrelLen;
    } else {
      bx = cx - barrelW / 2;
      by = ty + th;
      bex = cx + barrelW / 2;
      bey = by + barrelLen;
    }

    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.fillRect(bx + 1, by + 1, barrelW, bey - by);
    ctx.fillStyle = '#333';
    ctx.fillRect(bx, by, barrelW, bey - by);

    const muzzleW = barrelW + 4;
    const muzzleH = 4;
    const mx = cx - muzzleW / 2;
    const my = isPlayer ? bey - muzzleH / 2 : bey - muzzleH / 2;
    ctx.fillStyle = '#222';
    ctx.fillRect(mx, my, muzzleW, muzzleH);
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
