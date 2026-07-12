import { test, expect } from '@playwright/test';

test('debug collision check', async ({ page }) => {
  await page.goto('http://localhost:8765/index.html');
  await page.waitForTimeout(500);
  
  const result = await page.evaluate(() => {
    const player = window.engine.player;
    const obstacles = window.engine.obstacles;
    const speed = player.speed;
    
    const newY = Math.max(0, player.y - speed);
    
    const testRect = { x: player.x, y: newY, width: player.width, height: player.height };
    let collisions = [];
    for (const obs of obstacles) {
      const hit = testRect.x < obs.x + obs.width &&
                  testRect.x + testRect.width > obs.x &&
                  testRect.y < obs.y + obs.height &&
                  testRect.y + testRect.height > obs.y;
      if (hit && obs.hp > 0) {
        collisions.push({x: obs.x, y: obs.y, w: obs.width, h: obs.height});
      }
    }
    
    return {
      playerY: player.y,
      newY: newY,
      testRectY: testRect.y,
      collisionCount: collisions.length,
      totalObstacles: obstacles.length,
    };
  });
  console.log('Collision check:', JSON.stringify(result));
});
