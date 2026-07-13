import { test, expect } from '@playwright/test';

test('debug player update with real callback', async ({ page }) => {
  await page.goto('http://localhost:8765/index.html');
  await page.waitForTimeout(500);
  
  // Call player.update exactly as GameEngine does
  const result = await page.evaluate(() => {
    const player = window.engine.player;
    const inputKeys = window.engine.inputKeys || {};
    inputKeys['w'] = true;
    
    const beforeY = player.y;
    
    // This is EXACTLY what GameEngine.update calls
    player.update(inputKeys, 800, 600,
      (entity, newX, newY) => {
        // CollisionSystem.checkObstacleCollision(entity, newX, newY, this.obstacles)
        const testRect = { x: newX, y: newY, width: entity.width, height: entity.height };
        for (const obs of window.engine.obstacles) {
          if (obs.hp > 0 && testRect.x < obs.x + obs.width &&
              testRect.x + testRect.width > obs.x &&
              testRect.y < obs.y + obs.height &&
              testRect.y + testRect.height > obs.y) {
            return true;
          }
        }
        return false;
      }
    );
    
    return { beforeY, afterY: player.y, moved: player.y !== beforeY };
  });
  console.log('Result:', JSON.stringify(result));
});
