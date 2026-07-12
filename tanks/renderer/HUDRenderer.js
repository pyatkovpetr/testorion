// =====================
// ОТРИСОВКА HUD
// =====================
export class HUDRenderer {
  drawHUD(ctx, player, CONFIG, score, currentWave, enemiesInWave, maxEnemiesInWave, isBossWave) {
    const ammoBarWidth = 150;
    const ammoBarHeight = 12;
    const ammoX = 10;
    const ammoY = ctx.canvas ? (ctx.canvas.height || 600) - 30 : 570;
    const ammoRatio = player.ammo / player.maxAmmo;

    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    ctx.fillRect(ammoX, ammoY, ammoBarWidth, ammoBarHeight);

    const ammoColor = ammoRatio > 0.3 ? '#4CAF50' : '#f44336';
    ctx.fillStyle = ammoColor;
    ctx.fillRect(ammoX, ammoY, ammoBarWidth * ammoRatio, ammoBarHeight);

    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 1;
    ctx.strokeRect(ammoX, ammoY, ammoBarWidth, ammoBarHeight);

    ctx.fillStyle = '#fff';
    ctx.font = '11px Arial';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'bottom';
    ctx.fillText(`Патроны: ${player.ammo}/${player.maxAmmo}`, ammoX, ammoY - 2);

    const weapon = CONFIG.WEAPONS[player.weapon];
    const weaponX = ammoX + ammoBarWidth + 10;
    ctx.fillStyle = weapon.color;
    ctx.font = 'bold 13px Arial';
    ctx.textAlign = 'left';
    ctx.fillText(`Оружие: ${weapon.name}`, weaponX, ammoY - 2);

    if (player.powerUpTimer > 0) {
      const seconds = Math.ceil(player.powerUpTimer / 60);
      ctx.fillStyle = '#fff';
      ctx.font = '11px Arial';
      ctx.fillText(`(${seconds}с)`, weaponX + ctx.measureText(`Оружие: ${weapon.name}`).width + 5, ammoY - 2);
    }

    if (player.invincibleTimer > 0) {
      ctx.fillStyle = 'rgba(76, 175, 80, 0.5)';
      ctx.font = '11px Arial';
      ctx.fillText(`НЕУЯЗВИМОСТЬ (${Math.ceil(player.invincibleTimer / 60)}с)`, weaponX + ctx.measureText(`Оружие: ${weapon.name}`).width + 5, ammoY + 12);
    }

    if (player.ammo <= 0) {
      ctx.fillStyle = '#f44336';
      ctx.font = 'bold 16px Arial';
      ctx.textAlign = 'center';
      ctx.fillText('НЕТ ПАТРОНОВ!', (ctx.canvas ? ctx.canvas.width : 800) / 2, (ctx.canvas ? ctx.canvas.height : 600) - 10);
    }

    const canvasW = ctx.canvas ? ctx.canvas.width : 800;
    ctx.fillStyle = '#FF9100';
    ctx.font = 'bold 14px Arial';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'top';
    ctx.fillText(`Волна: ${currentWave}`, canvasW - 10, 10);
    
    if (!isBossWave) {
      ctx.fillStyle = '#aaa';
      ctx.font = '12px Arial';
      ctx.fillText(`Врагов: ${enemiesInWave}/${maxEnemiesInWave}`, canvasW - 10, 28);
    }
  }
}
