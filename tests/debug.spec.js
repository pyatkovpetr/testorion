import { test, expect } from '@playwright/test';

test('debug input', async ({ page }) => {
  await page.goto('http://localhost:8765/index.html');
  await page.waitForTimeout(500);
  
  // Check initial state
  const before = await page.evaluate(() => ({
    keys: window.engine.inputKeys,
    playerY: window.engine.player.y,
    gameStarted: window.engine.gameStarted,
    gameOver: window.engine.gameOver,
    paused: window.engine.paused,
  }));
  console.log('Before:', JSON.stringify(before));
  
  // Press w
  await page.keyboard.down('w');
  await page.waitForTimeout(300);
  
  const during = await page.evaluate(() => ({
    keys: window.engine.inputKeys,
    playerY: window.engine.player.y,
  }));
  console.log('During:', JSON.stringify(during));
  
  await page.keyboard.up('w');
});
