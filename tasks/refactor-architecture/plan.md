
# План рефакторинга архитектуры «Танки»

## Цель

Разделить monolithic `tanks/game.js` (~900 строк) на модульную класс-based архитектуру с разделением ответственности, инкапсуляцией состояния и возможностью изолированного тестирования.

---

## Этап 1: Инфраструктура (без изменения поведения)

### Шаг 1.1: Создать `engine/Config.js`
**Что:** Вынести все магические числа и константы в конфигурационный файл.

**Содержимое:**
```js
export const CONFIG = {
  CANVAS: { width: 800, height: 600 },
  PLAYER: { x: 400, y: 550, width: 40, height: 30, speed: 5, maxAmmo: 30 },
  WEAPONS: { /* текущий WEAPONS */ },
  ENEMY_TYPES: { /* текущий ENEMY_TYPES */ },
  POWERUP_TYPES: { /* текущий POWERUP_TYPES */ },
  WAVES: { baseEnemies: 5, scalePerWave: 2, bossInterval: 5 },
  SPAWN: { maxEnemies: 8, ammoCrateMax: 2, ammoCrateLifetime: 900 },
  AUDIO: { poolSize: 10 },
  // ... все остальные константы
};
```

**Критерий проверки:** `game.js` импортирует `CONFIG`, поведение идентично.

### Шаг 1.2: Создать `entities/Entity.js`
**Что:** Базовый класс для всех игровых сущностей.

```js
export class Entity {
  constructor(x, y, width, height) { ... }
  update(dt) {}
  render(ctx) {}
  collidesWith(other) { return rectCollision(this, other); }
  isOffscreen(margin) { ... }
}
```

**Критерий проверки:** Наследуемые классы вызывают `super(x, y, w, h)`.

---

## Этап 2: Сущности (по одной)

### Шаг 2.1: `entities/Player.js`
**Что:** Перенести логику игрока из `update()` и `draw()`.

**Публичный API:**
```js
class Player extends Entity {
  constructor(config) { ... }
  update(keys, dt, obstacles) { /* движение, кулдаун, таймеры */ }
  shoot(config) { return bullet; } // возвращает пулю или null
  takeDamage() { ... }
  render(ctx) { drawTank(...) }
  getBounds() { return this; }
  reset(config) { ... }
}
```

**Критерий проверки:** 
- Движение WASD/стрелки идентично
- Границы canvas соблюдаются
- Стрельба создаёт пули с теми же параметрами
- Неуязвимость мигает корректно

### Шаг 2.2: `entities/Bullet.js`
**Что:** Класс пули с параметрами скорости, урона, пробивания.

```js
class Bullet extends Entity {
  constructor(x, y, config) { ... }
  update() { this.x += this.dx; this.y += this.dy; }
  render(ctx) { ctx.fillRect(...) }
}
```

**Критерий проверки:** Пули летят по тем же траекториям, наносят тот же урон.

### Шаг 2.3: `entities/Enemy.js`
**Что:** Базовый класс врага + подклассы для каждого типа.

```js
class Enemy extends Entity {
  constructor(typeConfig, x, y) { ... }
  update(player, dt, obstacles) { /* патруль/преследование */ }
  tryShoot(player, config) { return bullets[] }
  render(ctx) { drawTank(...) }
  takeDamage(amount) { this.hp -= amount; return this.hp <= 0; }
}

class BossEnemy extends Enemy { ... }
```

**Критерий проверки:** 
- Все 5 типов врагов ведут себя идентично
- HP масштабирование работает
- Стрельба босса (3 пушки) идентична

### Шаг 2.4: `entities/Obstacle.js`
**Что:** Препятствие с HP.

```js
class Obstacle extends Entity {
  constructor(x, y, hp = 3) { ... }
  takeDamage(amount) { this.hp -= amount; return this.hp <= 0; }
  render(ctx) { drawObstacle(...) }
}
```

### Шаг 2.5: `entities/PowerUp.js`
**Что:** Бонус с типом и анимацией.

```js
class PowerUp extends Entity {
  constructor(x, y, type) { ... }
  update() { this.y += this.speed; this.bobOffset += 0.1; }
  render(ctx) { drawPowerUp(...) }
}
```

### Шаг 2.6: `entities/AmmoCrate.js`
**Что:** Ящик с патронами.

```js
class AmmoCrate extends Entity {
  constructor(x, y) { ... }
  update() { ... }
  render(ctx) { drawAmmoCrate(...) }
  isExpired() { return this.lifetime <= 0; }
}
```

### Шаг 2.7: `entities/Particle.js`
**Что:** Частица взрыва.

```js
class Particle extends Entity {
  constructor(x, y, color) { ... }
  update() { this.vx *= 0.96; this.vy *= 0.96; this.life--; }
  render(ctx) { ctx.globalAlpha = alpha; ctx.beginPath(); ctx.arc(...); }
  isDead() { return this.life <= 0; }
}
```

---

## Этап 3: Системы

### Шаг 3.1: `systems/CollisionSystem.js`
**Что:** ECS-style детекция коллизий.

```js
class CollisionSystem {
  static rect(a, b) { ... }
  static checkAll(entities) { return pairs[] }
  static bulletVsEntities(bullets, targets) { ... }
  static entityVsEntities(a, b) { ... }
}
```

**Критерий проверки:** Те же результаты коллизий, что и в оригинальном `update()`.

### Шаг 3.2: `systems/WaveSystem.js`
**Что:** Управление волнами, спавн врагов, боссы.

```js
class WaveSystem {
  constructor(config) { ... }
  update(score, enemies) { ... }
  spawnNext() { return enemy | null }
  isBossWave() { return this.current % 5 === 0 }
  reset() { ... }
}
```

**Критерий проверки:** Волны приходят в том же порядке, босс на 5-й волне.

### Шаг 3.3: `systems/SpawnSystem.js`
**Что:** Спавн бонусов, ящиков, врагов.

```js
class SpawnSystem {
  constructor(config) { ... }
  update() { ... }
  spawnPowerUpFromEnemy(enemy) { return powerup }
  trySpawnAmmoCrate() { return crate | null }
}
```

### Шаг 3.4: `systems/ScoreSystem.js`
**Что:** Подсчёт очков, сохранение рекорда.

```js
class ScoreSystem {
  constructor() { this.score = 0; this.highScore = ... }
  add(points) { this.score += points; }
  checkHighScore() { ... }
  reset() { ... }
}
```

---

## Этап 4: Движок

### Шаг 4.1: `engine/InputHandler.js`
**Что:** Нормализация ввода клавиатуры и тача.

```js
class InputHandler {
  constructor() { this.keys = {}; this.touches = {}; }
  init() { /* add event listeners */ }
  isPressed(key) { return this.keys[key] || this.touches[key]; }
  getAxis() { return { x, y }; } // нормализованный вектор
}
```

**Критерий проверки:** WASD и стрелки работают одинаково, тач-кнопки передают те же ключи.

### Шаг 4.2: `engine/AudioManager.js`
**Что:** Пул осцилляторов Web Audio API.

```js
class AudioManager {
  constructor() { this.ctx = new AudioContext(); this.pool = []; }
  play(type) { ... } // берёт из пула или создаёт
  resume() { if (this.ctx.state === 'suspended') this.ctx.resume(); }
}
```

**Критерий проверки:** Те же звуки, нет утечек осцилляторов.

### Шаг 4.3: `engine/GameEngine.js`
**Что:** Главный оркестратор.

```js
class GameEngine {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.input = new InputHandler();
    this.audio = new AudioManager();
    this.config = CONFIG;
    this.player = new Player(config.PLAYER);
    this.waveSystem = new WaveSystem(config.WAVES);
    this.spawnSystem = new SpawnSystem(config.SPAWN);
    this.collisionSystem = new CollisionSystem();
    this.scoreSystem = new ScoreSystem();
    this.entities = { enemies: [], bullets: [], enemyBullets: [], obstacles: [], powerUps: [], ammoCrates: [], particles: [] };
    this.state = { score: 0, lives: 3, gameOver: false, paused: false, gameStarted: true };
  }
  
  init() { this.input.init(); this.createMap(); this.gameLoop(); }
  gameLoop() { this.update(); this.draw(); requestAnimationFrame(() => this.gameLoop()); }
  update() { /* orchestrate all systems */ }
  draw() { /* orchestrate all renders */ }
  reset() { /* reset all subsystems */ }
  getState() { return this.state; } // для UI и тестов
}
```

**Критерий проверки:** Игра запускается и работает идентично оригиналу.

---

## Этап 5: Рендеринг

### Шаг 5.1: `renderer/TankRenderer.js`
**Что:** `drawTank()` как статический метод.

### Шаг 5.2: `renderer/BossRenderer.js`
**Что:** `drawBoss()` как статический метод.

### Шаг 5.3: `renderer/HUDRenderer.js`
**Что:** `drawHUD()`, `drawFloatingTexts()`.

### Шаг 5.4: `renderer/EffectRenderer.js`
**Что:** Отрисовка частиц, сетки фона.

### Шаг 5.5: `renderer/Renderer.js`
**Что:** Оркестратор рендеринга.

```js
class Renderer {
  constructor(ctx) { this.ctx = ctx; }
  renderBackground() { ... }
  renderEntities(entities) { ... }
  renderHUD(state, player) { ... }
  renderOverlays(state) { ... } // start screen, game over, pause
}
```

---

## Этап 6: Точки входа и интеграция

### Шаг 6.1: Обновить `game.js`
**Что:** Минимальный entry point.

```js
import { GameEngine } from './engine/GameEngine.js';

const canvas = document.getElementById('gameCanvas');
const engine = new GameEngine(canvas);
engine.init();
```

### Шаг 6.2: Обновить `index.html`
**Что:** Подключить модули через `<script type="module">`.

```html
<script type="module" src="game.js"></script>
```

Мобильные кнопки перенести в `InputHandler.js`.

---

## Этап 7: Тесты

### Шаг 7.1: Обновить `tests/tanks.spec.js`
**Что:** Адаптировать тесты под новый API.

Изменения:
- `page.evaluate(() => player.x)` → `page.evaluate(() => engine.getState().player.x)`
- `page.evaluate(() => applyPowerUp('life'))` → `page.evaluate(() => engine.player.applyPowerUp('life'))`
- Добавить тесты для отдельных систем

### Шаг 7.2: Добавить новые тесты
- `test('WaveSystem spawns boss on wave 5')`
- `test('CollisionSystem detects bullet vs enemy')`
- `test('AudioManager plays sound without errors')`
- `test('InputHandler normalizes WASD and arrows')`

---

## Критерии приёмки

### Функциональные
| # | Критерий | Как проверить |
|---|----------|---------------|
| F1 | Игра запускается и отображается | Playwright screenshot test |
| F2 | Движение игрока идентично | Сравнение координат после WASD |
| F3 | Стрельба работает (все 4 оружия) | Проверка пуль и урона |
| F4 | Враги всех 5 типов появляются и двигаются | Проверка `enemies.length > 0` |
| F5 | Система волн работает (босс на 5-й) | Проверка `currentWave % 5 === 0` |
| F6 | Бонусы подбираются и применяются | Проверка `player.weapon`, `lives`, `ammo` |
| F7 | Препятствия разрушаются | Проверка `obstacles.length` уменьшается |
| F8 | Game Over при lives === 0 | Проверка `gameOver === true` |
| F9 | Рестарт сбрасывает состояние | Проверка score=0, lives=3, ammo=30 |
| F10 | Звуки воспроизводятся | Проверка отсутствия ошибок AudioContext |
| F11 | Мобильное управление работает | Touch events на кнопках |
| F12 | Пауза (ESC) останавливает update | Проверка frozen state |

### Нефункциональные
| # | Критерий | Как проверить |
|---|----------|---------------|
| NF1 | `game.js` ≤ 50 строк | wc -l tanks/game.js |
| NF2 | Нет глобальных переменных кроме `window.engine` | ESLint no-global-assign |
| NF3 | Каждая функция ≤ 50 строк | lint rule max-lines-per-function |
| NF4 | Все 20 существующих тестов проходят | `npx playwright test` |
| NF5 | FPS ≥ 55 (было ≥ 55) | Benchmark gameLoop |
| NF6 | Размер bundle < 50KB gzip | webpack --mode production --stats=minimal |

---

## Порядок выполнения

1. **Этап 1** — Config + Entity (1 час)
2. **Этап 2** — Сущности (4 часа) — Player, Bullet, Enemy, Obstacle, PowerUp, AmmoCrate, Particle
3. **Этап 3** — Системы (3 часа) — Collision, Wave, Spawn, Score
4. **Этап 4** — Движок (3 часа) — Input, Audio, GameEngine
5. **Этап 5** — Рендеринг (2 часа) — Tank, Boss, HUD, Effect, Renderer
6. **Этап 6** — Интеграция (1 час) — game.js, index.html
7. **Этап 7** — Тесты (2 часа) — адаптация + новые

**Итого: ~16 часов**

---

## Rollback план

Если рефакторинг вызывает критические баги:
1. Вернуть оригинальный `tanks/game.js` из git
2. Удалить папки `engine/`, `entities/`, `systems/`, `renderer/`
3. Зафиксировать rollback commit
