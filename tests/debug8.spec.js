import { test, expect } from '@playwright/test';

test('debug game loop running', async ({ page }) => {
  await page.goto('http://localhost:8765/index.html');
  await page.waitForTimeout(500);
  
  // Shoot and check if bullet appears
  await page.keyboard.press(' ');
  await page.waitForTimeout(100);
  
  const info = await page.evaluate(() => ({
    bulletCount: window.engine.player.bullets.length,
    ammo: window.engine.player.ammo,
    playerY: window.engine.player.y,
    inputKeys: JSON.stringify(window.engine.inputKeys),
  }));
  console.log('After shoot:', JSON.stringify(info));
  
  // Now hold w for a while
  await page.keyboard.down('w');
  await page.waitForTimeout(500);
  
  const afterW = await page.evaluate(() => ({
    playerY: window.engine.player.y,
    bulletCount: window.engine.player.bullets.length,
    inputKeys: JSON.stringify(window.engine.inputKeys),
  }));
  console.log('After W:', JSON.stringify(afterW));
  
  await page.keyboard.up('w');
});
