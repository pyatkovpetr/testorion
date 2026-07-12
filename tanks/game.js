// =====================
// ТОЧКА ВХОДА — Игра «Танки»
// =====================
import { GameEngine } from './engine/GameEngine.js';

const canvas = document.getElementById('gameCanvas');
const engine = new GameEngine(canvas);

// Глобальный доступ для тестов и мобильного управления
window.engine = engine;
window.shoot = () => engine.shoot();
window.resetGame = () => engine.resetGame();
window.startGame = () => engine.startGame();
window.togglePause = () => engine.togglePause();

// Мобильное управление (синхронизация с InputHandler)
const touchBtns = document.querySelectorAll('.touch-btn');
let lastFireTime = 0;

touchBtns.forEach(btn => {
  const key = btn.dataset.key;
  
  const activate = (e) => {
    e.preventDefault();
    if (key === 'fire') {
      const now = Date.now();
      if (now - lastFireTime > 150) {
        lastFireTime = now;
        window.shoot();
      }
    } else {
      engine.inputKeys = engine.inputKeys || {};
      engine.inputKeys[key] = true;
    }
  };
  
  const deactivate = (e) => {
    e.preventDefault();
    if (key !== 'fire') {
      engine.inputKeys = engine.inputKeys || {};
      engine.inputKeys[key] = false;
    }
  };
  
  btn.addEventListener('touchstart', activate, { passive: false });
  btn.addEventListener('touchend', deactivate, { passive: false });
  btn.addEventListener('mousedown', activate);
  btn.addEventListener('mouseup', deactivate);
  btn.addEventListener('mouseleave', deactivate);
});

// Клавиатурное управление
document.addEventListener('keydown', (e) => {
  // Отслеживание клавиш движения для inputKeys
  if (['w','a','s','d','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)) {
    engine.inputKeys = engine.inputKeys || {};
    engine.inputKeys[e.key.toLowerCase()] = true;
    e.preventDefault();
  }

  if (e.key === 'Enter' && !engine.gameStarted) {
    e.preventDefault();
    engine.startGame();
    return;
  }

  if (e.key === 'Escape' && engine.gameStarted && !engine.gameOver) {
    e.preventDefault();
    engine.togglePause();
    return;
  }

  if (e.key === ' ' && !engine.gameOver && engine.gameStarted && !engine.paused) {
    e.preventDefault();
    engine.shoot();
  }

  if (e.key.toLowerCase() === 'r') {
    engine.resetGame();
  }
});

document.addEventListener('keyup', (e) => {
  if (['w','a','s','d','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)) {
    engine.inputKeys = engine.inputKeys || {};
    engine.inputKeys[e.key.toLowerCase()] = false;
  }
});

// Visibility change — пауза при сворачивании вкладки
document.addEventListener('visibilitychange', () => {
  if (document.hidden && engine.gameStarted && !engine.gameOver) {
    engine.gamePausedByVisibility = true;
  } else {
    engine.gamePausedByVisibility = false;
  }
});

// Инициализация и запуск
engine.init();
engine.gameLoop();
