import { test, expect } from '@playwright/test';

test('debug visibility', async ({ page }) => {
  await page.goto('http://localhost:8765/index.html');
  await page.waitForTimeout(500);
  
  const info = await page.evaluate(() => ({
    hidden: document.hidden,
    gamePausedByVisibility: window.engine.gamePausedByVisibility,
    gameOver: window.engine.gameOver,
    gameStarted: window.engine.gameStarted,
    paused: window.engine.paused,
  }));
  console.log('Info:', JSON.stringify(info));
});
