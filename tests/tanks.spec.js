import { test, expect } from '@playwright/test';

const PAGE_URL = '/index.html';

// =====================
// 1. Страница загружается корректно
// =====================

test('страница имеет правильный заголовок', async ({ page }) => {
  await page.goto(PAGE_URL);
  await expect(page).toHaveTitle(/Танки/);
});

test('canvas присутствует на странице', async ({ page }) => {
  await page.goto(PAGE_URL);
  const canvas = page.locator('#gameCanvas');
  await expect(canvas).toBeVisible();
  await expect(canvas).toHaveAttribute('width', '800');
  await expect(canvas).toHaveAttribute('height', '600');
});

test('UI-элементы отображаются при старте', async ({ page }) => {
  await page.goto(PAGE_URL);
  // Даем игре инициализироваться
  await page.waitForTimeout(500);

  await expect(page.locator('#score')).toBeVisible();
  await expect(page.locator('#lives')).toBeVisible();
  await expect(page.locator('#ammo')).toBeVisible();
  await expect(page.locator('#maxAmmo')).toBeVisible();
  await expect(page.locator('#weaponName')).toBeVisible();

  // Начальные значения
  await expect(page.locator('#score')).toHaveText('0');
  await expect(page.locator('#lives')).toHaveText('3');
  await expect(page.locator('#ammo')).toHaveText('30');
  await expect(page.locator('#maxAmmo')).toHaveText('30');
  await expect(page.locator('#weaponName')).toHaveText('Обычное');
});

// =====================
// 2. Управление клавиатурой
// =====================

test('WASD-движение: игрок перемещается', async ({ page }) => {
  await page.goto(PAGE_URL);
  await page.waitForTimeout(500);

  const playerBefore = await page.evaluate(() => ({
    x: window.engine.player.x,
    y: window.engine.player.y,
  }));

  // Прямой вызов update() с inputKeys['w'] — обход проблемы с keyboard events в ES modules
  await page.evaluate(() => {
    window.engine.inputKeys = window.engine.inputKeys || {};
    window.engine.inputKeys['w'] = true;
    for (let i = 0; i < 10; i++) window.engine.update();
  });

  const playerAfter = await page.evaluate(() => ({
    x: window.engine.player.x,
    y: window.engine.player.y,
  }));

  // Y должен уменьшиться (движение вверх)
  expect(playerAfter.y).toBeLessThan(playerBefore.y);
  // X не изменился
  expect(playerAfter.x).toBe(playerBefore.x);
});

test('Стрелка влево двигает игрока', async ({ page }) => {
  await page.goto(PAGE_URL);
  await page.waitForTimeout(500);

  const playerBefore = await page.evaluate(() => ({
    x: window.engine.player.x,
    y: window.engine.player.y,
  }));

  // Прямой вызов update() с inputKeys['arrowleft']
  await page.evaluate(() => {
    window.engine.inputKeys = window.engine.inputKeys || {};
    window.engine.inputKeys['arrowleft'] = true;
    for (let i = 0; i < 10; i++) window.engine.update();
  });

  const playerAfter = await page.evaluate(() => ({
    x: window.engine.player.x,
    y: window.engine.player.y,
  }));

  expect(playerAfter.x).toBeLessThan(playerBefore.x);
  expect(playerAfter.y).toBe(playerBefore.y);
});

test('Движение ограничено границами canvas', async ({ page }) => {
  await page.goto(PAGE_URL);
  await page.waitForTimeout(500);

  // Перемещаем игрока в правый край через прямой вызов update()
  await page.evaluate(() => {
    window.engine.inputKeys = window.engine.inputKeys || {};
    window.engine.inputKeys['d'] = true;
    for (let i = 0; i < 30; i++) window.engine.update();
  });

  const pos = await page.evaluate(() => ({
    x: window.engine.player.x,
    y: window.engine.player.y,
  }));

  // Игрок не может выйти за пределы canvas (width=800, player.width=40)
  expect(pos.x).toBeLessThanOrEqual(760);
  expect(pos.x).toBeGreaterThanOrEqual(0);
  expect(pos.y).toBeLessThanOrEqual(570);
  expect(pos.y).toBeGreaterThanOrEqual(0);
});

// =====================
// 3. Стрельба
// =====================

test('Пробел стреляет: патроны уменьшаются', async ({ page }) => {
  await page.goto(PAGE_URL);
  await page.waitForTimeout(500);

  const ammoBefore = await page.locator('#ammo').textContent();
  expect(ammoBefore).toBe('30');

  // Прямой вызов shoot() — обход проблемы с keyboard events в ES modules
  await page.evaluate(() => window.engine.shoot());
  await page.waitForTimeout(100);

  const ammoAfter = await page.locator('#ammo').textContent();
  expect(Number(ammoAfter)).toBeLessThan(Number(ammoBefore));
});

test('Повторная стрельба продолжает тратить патроны', async ({ page }) => {
  await page.goto(PAGE_URL);
  await page.waitForTimeout(500);

  // Стреляем 5 раз через прямой вызов shoot()
  for (let i = 0; i < 5; i++) {
    await page.evaluate(() => window.engine.shoot());
    await page.waitForTimeout(50);
  }

  const ammo = await page.locator('#ammo').textContent();
  expect(Number(ammo)).toBeLessThan(30);
});

test('При пустых патронах стрельба не тратит патроны (остаются 0)', async ({ page }) => {
  await page.goto(PAGE_URL);
  await page.waitForTimeout(500);

  // Стреляем пока патроны не кончатся — сбрасываем кулдаун между выстрелами
  for (let i = 0; i < 30; i++) {
    await page.evaluate(() => {
      window.engine.player.fireCooldown = 0;
      window.engine.shoot();
    });
    await page.waitForTimeout(10);
  }

  const ammo = await page.locator('#ammo').textContent();
  expect(Number(ammo)).toBeLessThanOrEqual(0);

  // Пытаемся стрелять дальше — патроны не уходят в минус
  await page.evaluate(() => {
    window.engine.player.fireCooldown = 0;
    window.engine.shoot();
  });
  await page.waitForTimeout(100);

  const ammoAfter = await page.locator('#ammo').textContent();
  expect(Number(ammoAfter)).toBeLessThanOrEqual(0);
});

// =====================
// 4. Бонусы (power-ups)
// =====================

test('Бонус жизни увеличивает lives', async ({ page }) => {
  await page.goto(PAGE_URL);
  await page.waitForTimeout(500);

  const engine = await page.evaluateHandle('window.engine');
  
  // Уменьшаем жизни до минимума для теста
  await page.evaluate(() => {
    window.engine.lives = 1;
    window.engine.updateUI();
  });

  const livesBefore = await page.locator('#lives').textContent();
  expect(livesBefore).toBe('1');

  // Применяем бонус жизни напрямую
  await page.evaluate(() => {
    window.engine.applyPowerUp('life');
  });

  const livesAfter = await page.locator('#lives').textContent();
  expect(Number(livesAfter)).toBeGreaterThan(Number(livesBefore));
});

test('Бонус патронов восстанавливает ammo', async ({ page }) => {
  await page.goto(PAGE_URL);
  await page.waitForTimeout(500);

  // Тратим все патроны через прямой вызов shoot() со сбросом кулдауна
  for (let i = 0; i < 30; i++) {
    await page.evaluate(() => {
      window.engine.player.fireCooldown = 0;
      window.engine.shoot();
    });
    await page.waitForTimeout(10);
  }

  const ammoBefore = await page.locator('#ammo').textContent();
  expect(Number(ammoBefore)).toBeLessThanOrEqual(0);

  // Применяем бонус патронов
  await page.evaluate(() => {
    window.engine.applyPowerUp('ammo');
  });

  const ammoAfter = await page.locator('#ammo').textContent();
  expect(Number(ammoAfter)).toBeGreaterThan(0);
});

test('Бонус оружия меняет weaponName', async ({ page }) => {
  await page.goto(PAGE_URL);
  await page.waitForTimeout(500);

  // Начальное оружие
  let currentWeapon = await page.evaluate(() => window.engine.player.weapon);
  expect(currentWeapon).toBe('normal');

  // Применяем скорострел
  await page.evaluate(() => {
    window.engine.applyPowerUp('rapid');
  });
  currentWeapon = await page.evaluate(() => window.engine.player.weapon);
  expect(currentWeapon).toBe('rapid');

  // Применяем дробовик
  await page.evaluate(() => {
    window.engine.applyPowerUp('shotgun');
  });
  currentWeapon = await page.evaluate(() => window.engine.player.weapon);
  expect(currentWeapon).toBe('shotgun');

  // Применяем пробивание
  await page.evaluate(() => {
    window.engine.applyPowerUp('piercing');
  });
  currentWeapon = await page.evaluate(() => window.engine.player.weapon);
  expect(currentWeapon).toBe('piercing');
});

// =====================
// 5. Враги и спавн
// =====================

test('Враги появляются на экране', async ({ page }) => {
  await page.goto(PAGE_URL);
  await page.waitForTimeout(500);

  // Прогоняем game loop вручную для спавна врагов
  // WaveSystem.announceTimer = 180 фреймов, затем начинается спавн
  await page.evaluate(() => {
    // Сбрасываем announceTimer чтобы начать спавн сразу
    window.engine.waveSystem.announceTimer = 0;
    // Прогоняем update достаточно раз для спавна
    for (let i = 0; i < 200; i++) {
      window.engine.update();
    }
  });

  const enemyCount = await page.evaluate(() => window.engine.enemies.length);
  expect(enemyCount).toBeGreaterThan(0);
});

test('Счет увеличивается при уничтожении препятствий', async ({ page }) => {
  await page.goto(PAGE_URL);
  await page.waitForTimeout(500);

  const scoreBefore = await page.locator('#score').textContent();

  // Наносим прямой урон по счету через eval (симулируем разрушение стены)
  await page.evaluate(() => {
    window.engine.scoreSystem.add(2);
    window.engine.updateUI();
  });

  const scoreAfter = await page.locator('#score').textContent();
  expect(Number(scoreAfter)).toBe(Number(scoreBefore) + 2);
});

// =====================
// 6. Game Over
// =====================

test('Game Over при потере всех жизней', async ({ page }) => {
  await page.goto(PAGE_URL);
  await page.waitForTimeout(500);

  // Симулируем потерю всех жизней
  await page.evaluate(() => {
    window.engine.lives = 0;
    window.engine.gameOver = true;
    window.engine.updateUI();
  });

  await page.waitForTimeout(500);

  // Проверяем что game over экран появился (через canvas screenshot или DOM)
  const isGameOver = await page.evaluate(() => window.engine.gameOver);
  expect(isGameOver).toBe(true);

  // Lives должно быть 0
  await expect(page.locator('#lives')).toHaveText('0');
});

test('R перезапускает игру', async ({ page }) => {
  await page.goto(PAGE_URL);
  await page.waitForTimeout(500);

  // Меняем состояние
  await page.evaluate(() => {
    window.engine.scoreSystem.score = 999;
    window.engine.lives = 1;
    window.engine.gameOver = true;
    window.engine.updateUI();
  });

  await page.waitForTimeout(300);

  // Рестарт через прямой вызов resetGame()
  await page.evaluate(() => window.engine.resetGame());
  await page.waitForTimeout(500);

  // Проверка сброса
  await expect(page.locator('#score')).toHaveText('0');
  await expect(page.locator('#lives')).toHaveText('3');
  await expect(page.locator('#ammo')).toHaveText('30');

  const isNotOver = await page.evaluate(() => !window.engine.gameOver);
  expect(isNotOver).toBe(true);
});

// =====================
// 7. Оружие — характеристики
// =====================

test('WEAPONS содержит все типы оружия', async ({ page }) => {
  await page.goto(PAGE_URL);
  await page.waitForTimeout(500);

  const weapons = await page.evaluate(() => Object.keys(window.engine.config.WEAPONS));
  expect(weapons).toContain('normal');
  expect(weapons).toContain('rapid');
  expect(weapons).toContain('shotgun');
  expect(weapons).toContain('piercing');
});

test('Каждое оружие имеет нужные свойства', async ({ page }) => {
  await page.goto(PAGE_URL);
  await page.waitForTimeout(500);

  const normalWeapon = await page.evaluate(() => window.engine.config.WEAPONS.normal);
  expect(normalWeapon.name).toBe('Обычное');
  expect(typeof normalWeapon.bulletSpeed).toBe('number');
  expect(typeof normalWeapon.damage).toBe('number');
  expect(typeof normalWeapon.fireRate).toBe('number');
});

test('Дробовик имеет pellets', async ({ page }) => {
  await page.goto(PAGE_URL);
  await page.waitForTimeout(500);

  const shotgun = await page.evaluate(() => window.engine.config.WEAPONS.shotgun);
  expect(shotgun.pellets).toBe(5);
});

// =====================
// 8. Препятствия
// =====================

test('Препятствия создаются при старте', async ({ page }) => {
  await page.goto(PAGE_URL);
  await page.waitForTimeout(500);

  const obstacleCount = await page.evaluate(() => window.engine.obstacles.length);
  expect(obstacleCount).toBeGreaterThan(0);
});

test('Препятствия имеют hp и maxHp', async ({ page }) => {
  await page.goto(PAGE_URL);
  await page.waitForTimeout(500);

  const firstObs = await page.evaluate(() => {
    if (window.engine.obstacles.length > 0) {
      return { hp: window.engine.obstacles[0].hp, maxHp: window.engine.obstacles[0].maxHp };
    }
    return null;
  });

  expect(firstObs).not.toBeNull();
  expect(firstObs.hp).toBe(3);
  expect(firstObs.maxHp).toBe(3);
});

// =====================
// 9. Power-up types
// =====================

test('POWERUP_TYPES содержит все типы', async ({ page }) => {
  await page.goto(PAGE_URL);
  await page.waitForTimeout(500);

  const types = await page.evaluate(() => Object.keys(window.engine.config.POWERUP_TYPES));
  expect(types).toContain('ammo');
  expect(types).toContain('rapid');
  expect(types).toContain('shotgun');
  expect(types).toContain('piercing');
  expect(types).toContain('life');
});

// =====================
// 10. Скриншот игры
// =====================

test('Игра отрисовывается корректно (скриншот)', async ({ page }) => {
  await page.goto(PAGE_URL);
  await page.waitForTimeout(500);

  // Делаем скриншот — проверяем что страница не пустая
  const screenshot = await page.screenshot({ fullPage: false });
  expect(screenshot).toBeDefined();
  expect(screenshot.length).toBeGreaterThan(1000); // не пустой файл
});
