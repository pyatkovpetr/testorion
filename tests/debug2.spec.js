import { test, expect } from '@playwright/test';

test('debug obstacles', async ({ page }) => {
  await page.goto('http://localhost:8765/index.html');
  await page.waitForTimeout(500);
  
  const state = await page.evaluate(() => {
    const obs = window.engine.obstacles.map(o => ({x: o.x, y: o.y, w: o.width, h: o.height}));
    return {
      playerX: window.engine.player.x,
      playerY: window.engine.player.y,
      playerW: window.engine.player.width,
      playerH: window.engine.player.height,
      obstacleCount: obs.length,
      nearbyObs: obs.filter(o => 
        o.y < window.engine.player.y + 10 && o.y + o.h > window.engine.player.y - 50
      ),
    };
  });
  console.log('State:', JSON.stringify(state, null, 2));
});
