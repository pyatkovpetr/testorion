// =====================
// БАЗОВЫЙ КЛАСС СУЩНОСТИ
// =====================
export class Entity {
  constructor(x, y, width, height) {
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;
  }

  update(dt) {}

  render(ctx) {}

  collidesWith(other) {
    return rectCollision(this, other);
  }

  isOffscreen(margin) {
    return (this.y > this.height + margin ||
            this.y < -margin ||
            this.x > this.width + margin ||
            this.x < -margin);
  }
}

function rectCollision(a, b) {
  return a.x < b.x + b.width &&
         a.x + a.width > b.x &&
         a.y < b.y + b.height &&
         a.y + a.height > b.y;
}
