// =====================
// ГЛАВНЫЙ РЕНДЕРЕР
// =====================
export class Renderer {
  constructor(ctx, config) {
    this.ctx = ctx;
    this.config = config;
  }

  renderBackground(canvasWidth, canvasHeight) {
    const ctx = this.ctx;
    ctx.fillStyle = '#1a1a1a';
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);

    // Сетка земли
    ctx.strokeStyle = 'rgba(255,255,255,0.03)';
    ctx.lineWidth = 1;
    for (let x = 0; x < canvasWidth; x += 40) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, canvasHeight);
      ctx.stroke();
    }
    for (let y = 0; y < canvasHeight; y += 40) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(canvasWidth, y);
      ctx.stroke();
    }
  }

  drawOverlays(ctx, gameStarted, gameOver, score, highScore, waveAnnounceTimer, currentWave, isBossWave, paused, canvasWidth, canvasHeight) {
    // Стартовый экран
    if (!gameStarted) {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.85)';
      ctx.fillRect(0, 0, canvasWidth, canvasHeight);

      ctx.fillStyle = '#4CAF50';
      ctx.font = 'bold 56px Arial';
      ctx.textAlign = 'center';
      ctx.fillText('🎮 ТАНКИ', canvasWidth/2, canvasHeight/2 - 80);

      ctx.fillStyle = '#fff';
      ctx.font = '22px Arial';
      ctx.fillText('WASD / Стрелки — движение', canvasWidth/2, canvasHeight/2 - 20);
      ctx.fillText('Пробел — стрельба', canvasWidth/2, canvasHeight/2 + 15);

      ctx.fillStyle = '#FFEB3B';
      ctx.font = 'bold 26px Arial';
      const blink = Math.sin(Date.now() / 400) > 0;
      if (blink) {
        ctx.fillText('Нажмите ENTER для старта', canvasWidth/2, canvasHeight/2 + 75);
      }

      if (highScore > 0) {
        ctx.fillStyle = '#FF9100';
        ctx.font = '18px Arial';
        ctx.fillText(`🏆 Рекорд: ${highScore}`, canvasWidth/2, canvasHeight/2 + 120);
      }
      return;
    }

    // Game Over
    if (gameOver) {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
      ctx.fillRect(0, 0, canvasWidth, canvasHeight);

      ctx.fillStyle = '#f44336';
      ctx.font = 'bold 48px Arial';
      ctx.textAlign = 'center';
      ctx.fillText('GAME OVER', canvasWidth/2, canvasHeight/2 - 50);

      ctx.fillStyle = '#fff';
      ctx.font = '24px Arial';
      ctx.fillText(`Счет: ${score}`, canvasWidth/2, canvasHeight/2);

      if (score >= highScore && score > 0) {
        ctx.fillStyle = '#FF9100';
        ctx.font = 'bold 20px Arial';
        ctx.fillText('🏆 Новый рекорд!', canvasWidth/2, canvasHeight/2 + 35);
      }

      ctx.fillStyle = '#aaa';
      ctx.font = '18px Arial';
      ctx.fillText(`Лучший счёт: ${highScore}`, canvasWidth/2, canvasHeight/2 + 65);
      ctx.fillText('Нажмите R для рестарта', canvasWidth/2, canvasHeight/2 + 100);
      return;
    }

    // Объявление волны
    if (waveAnnounceTimer > 0) {
      const alpha = Math.min(1, waveAnnounceTimer / 60);
      ctx.globalAlpha = alpha;
      
      ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
      ctx.fillRect(0, canvasHeight/2 - 50, canvasWidth, 100);

      ctx.fillStyle = isBossWave ? '#FF1744' : '#FF9100';
      ctx.font = `bold ${isBossWave ? 52 : 48}px Arial`;
      ctx.textAlign = 'center';
      ctx.fillText(isBossWave ? `⚠ ВОЛНА ${currentWave} — БОСС! ⚠` : `ВОЛНА ${currentWave}`, canvasWidth/2, canvasHeight/2 + 5);

      if (isBossWave) {
        ctx.fillStyle = '#fff';
        ctx.font = '20px Arial';
        ctx.fillText('Приготовьтесь к бою!', canvasWidth/2, canvasHeight/2 + 35);
      }

      ctx.globalAlpha = 1;
    }

    // Пауза
    if (paused) {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
      ctx.fillRect(0, 0, canvasWidth, canvasHeight);

      ctx.fillStyle = '#fff';
      ctx.font = 'bold 48px Arial';
      ctx.textAlign = 'center';
      ctx.fillText('⏸ ПАУЗА', canvasWidth/2, canvasHeight/2 - 10);

      ctx.font = '20px Arial';
      ctx.fillStyle = '#aaa';
      ctx.fillText('Нажмите ESC для продолжения', canvasWidth/2, canvasHeight/2 + 35);
    }
  }
}
