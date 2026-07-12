import { test, expect } from '@playwright/test';

test('debug player update direct', async ({ page }) => {
  await page.goto('http://localhost:8765/index.html');
  await page.waitForTimeout(500);
  
  // Directly call player.update with keys
  const result = await page.evaluate(() => {
    const player = window.engine.player;
    const beforeY = player.y;
    
    // Call update directly with w key pressed
    player.update({w: true}, 800, 600, (entity, newX, newY) => {
      return false; // No obstacle collision
    });
    
    return {
      beforeY: beforeY,
      afterY: player.y,
      moved: player.y !== beforeY,
    };
  });
  console.log('Direct update:', JSON.stringify(result));
});
