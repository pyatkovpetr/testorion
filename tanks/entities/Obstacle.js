// =====================
// ПРЕПЯТСТВИЕ
// =====================
import { Entity } from './Entity.js';

export class Obstacle extends Entity {
  constructor(x, y, width, height, hp = 3) {
    super(x, y, width, height);
    this.hp = hp;
    this.maxHp = hp;
    this.type = 'brick';
  }

  takeDamage(amount) {
    this.hp -= amount;
    return this.hp <= 0;
  }
}
