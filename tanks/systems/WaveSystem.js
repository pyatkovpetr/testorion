// =====================
// СИСТЕМА ВОЛН
// =====================
export class WaveSystem {
  constructor(config) {
    this.currentWave = 0;
    this.enemiesInWave = 0;
    this.maxEnemiesInWave = 5;
    this.transition = false;
    this.announceTimer = config.WAVE_ANNOUNCE_FRAMES || 180;
    this.clearTimer = config.WAVE_CLEAR_FRAMES || 120;
    this.spawnQueue = [];
    this.spawnIndex = 0;
    this.enemySpawnTimer = 0;
  }

  startNewWave(CONFIG) {
    this.currentWave++;
    this.announceTimer = CONFIG.WAVE_ANNOUNCE_FRAMES || 180;
    this.spawnQueue = [];
    this.spawnIndex = 0;

    if (this.currentWave % 5 === 0) {
      this.enemiesInWave = 0;
      this.maxEnemiesInWave = 1;
      return [{ type: 'boss', frame: 0 }]; // boss spawn signal
    } else {
      this.maxEnemiesInWave = CONFIG.WAVES.baseEnemies + this.currentWave * CONFIG.WAVES.scalePerWave;
      this.enemiesInWave = 0;
      
      const types = ['basic'];
      if (this.currentWave >= 2) types.push('fast');
      if (this.currentWave >= 3) types.push('shooter');
      if (this.currentWave >= 4) types.push('heavy');
      
      const batchCount = Math.min(3, Math.ceil(this.maxEnemiesInWave / 5));
      for (let i = 0; i < batchCount; i++) {
        const delay = i * 30;
        for (let j = 0; j < Math.ceil(this.maxEnemiesInWave / batchCount); j++) {
          this.spawnQueue.push({ type: types[Math.floor(Math.random() * types.length)], frame: delay + j * 15 });
        }
      }
      return null;
    }
  }

  update(enemies, maxEnemiesOnScreen) {
    if (this.transition) {
      this.clearTimer--;
      if (this.clearTimer <= 0) {
        this.transition = false;
        return 'new_wave';
      }
      return null;
    }
    
    if (this.announceTimer > 0) {
      this.announceTimer--;
      return null;
    }

    // Спавн через очередь
    if (this.spawnQueue && this.spawnIndex < this.spawnQueue.length) {
      const nextSpawn = this.spawnQueue[this.spawnIndex];
      if (nextSpawn.frame <= 0 && enemies.length < maxEnemiesOnScreen) {
        this.spawnQueue[this.spawnIndex].frame = -1; // mark processed
        return { type: this.spawnQueue[this.spawnIndex].type, fromQueue: true };
      } else {
        nextSpawn.frame--;
      }
    }

    // Обычный спавн
    this.enemySpawnTimer++;
    const spawnRate = Math.max(20, 60 - this.currentWave * 3);
    if (this.enemySpawnTimer >= spawnRate && this.enemiesInWave < this.maxEnemiesInWave && enemies.length < maxEnemiesOnScreen) {
      const types = ['basic'];
      if (this.currentWave >= 2) types.push('fast');
      if (this.currentWave >= 3) types.push('shooter');
      if (this.currentWave >= 4) types.push('heavy');
      this.enemySpawnTimer = 0;
      return { type: types[Math.floor(Math.random() * types.length)], fromQueue: false };
    }

    return null;
  }

  checkComplete() {
    if (this.enemiesInWave >= this.maxEnemiesInWave && this.spawnQueue.every(s => s.frame <= 0 || s.frame === -1)) {
      if (enemies.length === 0) {
        this.transition = true;
        return true;
      }
    }
    return false;
  }

  isBossWave() {
    return this.currentWave > 0 && this.currentWave % 5 === 0;
  }

  reset() {
    this.currentWave = 0;
    this.enemiesInWave = 0;
    this.maxEnemiesInWave = 5;
    this.transition = false;
    this.announceTimer = 180;
    this.clearTimer = 0;
    this.spawnQueue = [];
    this.spawnIndex = 0;
    this.enemySpawnTimer = 0;
  }
}
