import { test, expect } from '@playwright/test';

test('debug real update call', async ({ page }) => {
  await page.goto('http://localhost:8765/index.html');
  await page.waitForTimeout(500);
  
  // Simulate what GameEngine.update does for player
  const result = await page.evaluate(() => {
    const player = window.engine.player;
    const inputKeys = window.engine.inputKeys || {};
    const obstacles = window.engine.obstacles;
    const canvasW = 800, canvasH = 600;
    
    // Force w key
    inputKeys['w'] = true;
    
    const beforeY = player.y;
    
    // Replicate Player.update logic inline
    let newX = player.x;
    let newY = player.y;
    
    if (inputKeys['a'] || inputKeys['arrowleft']) {
      newX = Math.max(0, player.x - player.speed);
    }
    if (inputKeys['d'] || inputKeys['arrowright']) {
      newX = Math.min(canvasW - player.width, player.x + player.speed);
    }
    if (inputKeys['w'] || inputKeys['arrowup']) {
      newY = Math.max(0, player.y - player.speed);
    }
    if (inputKeys['s'] || inputKeys['arrowdown']) {
      newY = Math.min(canvasH - player.height, player.y + player.speed);
    }
    
    // Check collision for Y
    const testRect = { x: player.x, y: newY, width: player.width, height: player.height };
    let blockedY = false;
    for (const obs of obstacles) {
      if (obs.hp > 0 && testRect.x < obs.x + obs.width &&
          testRect.x + testRect.width > obs.x &&
          testRect.y < obs.y + obs.height &&
          testRect.y + testRect.height > obs.y) {
        blockedY = true;
        break;
      }
    }
    
    return {
      beforeY, afterY: player.y,
      calculatedNewY: newY,
      blockedY,
      inputKeys: JSON.stringify(inputKeys),
    };
  });
  console.log('Real update simulation:', JSON.stringify(result));
});
