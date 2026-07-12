// =====================
// СИСТЕМА КОЛЛИЗИЙ
// =====================
export class CollisionSystem {
  static rect(a, b) {
    return a.x < b.x + b.width &&
           a.x + a.width > b.x &&
           a.y < b.y + b.height &&
           a.y + a.height > b.y;
  }

  static checkObstacleCollision(entity, newX, newY, obstacles) {
    const testRect = { x: newX, y: newY, width: entity.width, height: entity.height };
    for (const obs of obstacles) {
      if (obs.hp > 0 && this.rect(testRect, obs)) {
        return true;
      }
    }
    return false;
  }

  static bulletVsEntities(bullet, targets, obstacles, CONFIG) {
    const results = { hit: false, obstacleDestroyed: false, obstacleDamage: 0 };
    
    // Проверка препятствий
    for (let j = obstacles.length - 1; j >= 0; j--) {
      const obs = obstacles[j];
      if (obs.hp > 0 && this.rect(bullet, obs)) {
        obs.hp -= bullet.damage || 1;
        results.obstacleDamage = bullet.damage || 1;
        if (obs.hp <= 0) {
          obstacles.splice(j, 1);
          results.obstacleDestroyed = true;
        }
        if (!bullet.piercing) {
          results.hit = true;
        }
        break;
      }
    }
    return results;
  }
}
