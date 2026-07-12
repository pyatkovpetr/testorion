// =====================
// ОБРАБОТЧИК ВВОДА
// =====================
export class InputHandler {
  constructor() {
    this.keys = {};
    this.touches = {};
  }

  init() {
    document.addEventListener('keydown', (e) => {
      this.keys[e.key.toLowerCase()] = true;
    });

    document.addEventListener('keyup', (e) => {
      this.keys[e.key.toLowerCase()] = false;
    });
  }

  isPressed(key) {
    return !!this.keys[key.toLowerCase()];
  }

  getAxis() {
    let x = 0, y = 0;
    if (this.keys['a'] || this.keys['arrowleft']) x -= 1;
    if (this.keys['d'] || this.keys['arrowright']) x += 1;
    if (this.keys['w'] || this.keys['arrowup']) y -= 1;
    if (this.keys['s'] || this.keys['arrowdown']) y += 1;
    return { x, y };
  }

  setTouch(key, value) {
    this.touches[key] = value;
    this.keys[key] = value; // sync for compatibility
  }
}
