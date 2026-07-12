import { test, expect } from '@playwright/test';

test('debug update errors', async ({ page }) => {
  await page.goto('http://localhost:8765/index.html');
  await page.waitForTimeout(500);
  
  // Capture console errors
  const errors = [];
  page.on('console', msg => {
    if (msg.type() === 'error') errors.push(msg.text());
  });
  
  // Hold w and let game loop run
  await page.keyboard.down('w');
  await page.waitForTimeout(1000);
  await page.keyboard.up('w');
  
  const info = await page.evaluate(() => ({
    playerY: window.engine.player.y,
    errorsCaptured: errors.length,
  }));
  console.log('Info:', JSON.stringify(info));
  if (errors.length > 0) {
    console.log('Errors:', errors.slice(0, 5));
  }
});
