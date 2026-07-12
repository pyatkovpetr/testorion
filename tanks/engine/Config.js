// =====================
// КОНФИГУРАЦИЯ
// =====================
export const CONFIG = {
  CANVAS: { width: 800, height: 600 },
  PLAYER: {
    x: 400, y: 550, width: 40, height: 30, speed: 5, maxAmmo: 30,
    color: '#4CAF50', trackColor: '#2E7D32', turretColor: '#388E3C'
  },
  WEAPONS: {
    normal:  { name: 'Обычное', color: '#FFEB3B', bulletSpeed: 8,  bulletWidth: 4, bulletHeight: 10, fireRate: 1, damage: 1 },
    rapid:   { name: 'Скорострел', color: '#00E5FF', bulletSpeed: 10, bulletWidth: 3, bulletHeight: 8, fireRate: 3, damage: 1 },
    shotgun: { name: 'Дробовик', color: '#FF9100', bulletSpeed: 7,  bulletWidth: 4, bulletHeight: 8, fireRate: 1, damage: 1, pellets: 5 },
    piercing:{ name: 'Пробивание', color: '#E040FB', bulletSpeed: 12, bulletWidth: 6, bulletHeight: 14, fireRate: 1, damage: 3 }
  },
  ENEMY_TYPES: {
    basic:  { name: 'Обычный', hp: 1, speed: 1.5, score: 10, shootRate: 0.003, color: '#f44336', trackColor: '#B71C1C', turretColor: '#D32F2F', size: 1 },
    fast:   { name: 'Быстрый', hp: 1, speed: 3,   score: 15, shootRate: 0.002, color: '#FFEB3B', trackColor: '#F57F17', turretColor: '#FBC02D', size: 0.8 },
    heavy:  { name: 'Тяжёлый', hp: 5, speed: 0.8, score: 25, shootRate: 0.005, color: '#9C27B0', trackColor: '#6A1B9A', turretColor: '#7B1FA2', size: 1.3 },
    shooter:{ name: 'Стрелок', hp: 2, speed: 1,   score: 20, shootRate: 0.015, color: '#03A9F4', trackColor: '#0277BD', turretColor: '#0288D1', size: 1 },
    boss:   { name: 'БОСС', hp: 30, speed: 0.5, score: 100, shootRate: 0.025, color: '#FF1744', trackColor: '#B71C1C', turretColor: '#D50000', size: 2 }
  },
  POWERUP_TYPES: {
    ammo:    { color: '#4CAF50', symbol: 'A', label: '+15 ПАТРОНЫ' },
    rapid:   { color: '#00E5FF', symbol: 'R', label: 'СКОРОСТРЕЛ!' },
    shotgun: { color: '#FF9100', symbol: 'S', label: 'ДРОБОВИК!' },
    piercing:{ color: '#E040FB', symbol: 'P', label: 'ПРОБИВАНИЕ!' },
    life:    { color: '#FF5252', symbol: '+', label: '+1 ЖИЗНЬ!' }
  },
  WAVES: { baseEnemies: 5, scalePerWave: 2, bossInterval: 5 },
  SPAWN: { maxEnemies: 8, ammoCrateMax: 2, ammoCrateLifetime: 900, ammoCrateSpawnInterval: 600 },
  AUDIO: { poolSize: 10 },
  INVINCIBLE_FRAMES: 90,
  INVINCIBLE_BLINK_INTERVAL: 5,
  WAVE_ANNOUNCE_FRAMES: 180,
  WAVE_CLEAR_FRAMES: 120,
  HIGH_SCORE_KEY: 'tanksHighScore'
};
