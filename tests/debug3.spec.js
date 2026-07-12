import { test, expect } from '@playwright/test';

test('debug movement step by step', async ({ page }) => {
  await page.goto('http://localhost:8765/index.html');
  await page.waitForTimeout(500);
  
  // Check if gameLoop is running
  const info = await page.evaluate(() => {
    return {
      engineExists: !!window.engine,
      playerX: window.engine.player.x,
      playerY: window.engine.player.y,
      inputKeys: JSON.stringify(window.engine.inputKeys),
      gameOver: window.engine.gameOver,
      paused: window.engine.paused,
      gameStarted: window.engine.gameStarted,
      gamePausedByVisibility: window.engine.gamePausedByVisibility,
    };
  });
  console.log('Initial:', JSON.stringify(info));
  
  // Press and hold w for longer
  await page.keyboard.down('w');
  await page.waitForTimeout(1000); // ~60 frames
  
  const afterHold = await page.evaluate(() => ({
    playerX: window.engine.player.x,
    playerY: window.engine.player.y,
    inputKeys: JSON.stringify(window.engine.inputKeys),
  }));
  console.log('After hold:', JSON.stringify(afterHold));
  
  await page.keyboard.up('w');
});
