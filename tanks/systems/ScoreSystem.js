// =====================
// СИСТЕМА ОЧКОВ
// =====================
export class ScoreSystem {
  constructor(highScoreKey) {
    this.score = 0;
    this.highScore = parseInt(localStorage.getItem(highScoreKey || 'tanksHighScore')) || 0;
  }

  add(points) {
    this.score += points;
  }

  checkHighScore() {
    if (this.score > this.highScore) {
      this.highScore = this.score;
      localStorage.setItem(this.highScoreKey || 'tanksHighScore', this.highScore);
      return true;
    }
    return false;
  }

  reset() {
    this.score = 0;
  }
}
