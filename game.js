const gameArea = document.getElementById('gameArea');
const player = document.getElementById('player');
const scoreDisplay = document.getElementById('score');
const livesDisplay = document.getElementById('lives');
const speedDisplay = document.getElementById('speed');
const startButton = document.getElementById('startButton');
const resetButton = document.getElementById('resetButton');

let score = 0;
let lives = 3;
let speed = 1;
let animationId = null;
let isRunning = false;
let playerX = 0;
let keys = { left: false, right: false };

const gameAreaRect = gameArea.getBoundingClientRect();
const bounds = {
  minX: 0,
  maxX: gameAreaRect.width - 48,
};

function updateHUD() {
  scoreDisplay.textContent = score;
  livesDisplay.textContent = lives;
  speedDisplay.textContent = speed;
}

function resetGame() {
  score = 0;
  lives = 3;
  speed = 1;
  playerX = bounds.maxX / 2;
  player.style.left = `${playerX}px`;
  gameArea.querySelectorAll('.star, .asteroid').forEach((node) => node.remove());
  updateHUD();
}

function createFallingItem(type) {
  const item = document.createElement('div');
  item.classList.add(type);
  item.style.left = `${Math.random() * (bounds.maxX - 24)}px`;
  item.style.top = '-40px';
  item.dataset.speed = (1 + Math.random() * 0.6) * speed;
  if (type === 'star') {
    item.dataset.value = 10;
  }
  gameArea.appendChild(item);
}

function movePlayer() {
  if (keys.left) {
    playerX -= 6;
  }
  if (keys.right) {
    playerX += 6;
  }
  playerX = Math.max(bounds.minX, Math.min(bounds.maxX, playerX));
  player.style.left = `${playerX}px`;
}

function detectCollision(a, b) {
  const rectA = a.getBoundingClientRect();
  const rectB = b.getBoundingClientRect();
  return !(
    rectA.right < rectB.left ||
    rectA.left > rectB.right ||
    rectA.bottom < rectB.top ||
    rectA.top > rectB.bottom
  );
}

function updateItems() {
  const items = Array.from(gameArea.querySelectorAll('.star, .asteroid'));
  items.forEach((item) => {
    const currentTop = parseFloat(item.style.top);
    item.style.top = `${currentTop + parseFloat(item.dataset.speed)}px`;
    if (parseFloat(item.style.top) > gameAreaRect.height) {
      item.remove();
      return;
    }

    if (detectCollision(item, player)) {
      if (item.classList.contains('star')) {
        score += parseInt(item.dataset.value, 10);
      } else {
        lives -= 1;
        if (lives <= 0) {
          endGame();
        }
      }
      item.remove();
    }
  });
}

function gameLoop() {
  if (!isRunning) {
    return;
  }

  movePlayer();
  updateItems();
  updateHUD();

  if (Math.random() < 0.04) createFallingItem('star');
  if (Math.random() < 0.03) createFallingItem('asteroid');

  
  if (score > 60) {
    speed = 2;
  } else if (score > 140) {
    speed = 3;
  }

  animationId = requestAnimationFrame(gameLoop);
}

function startGame() {
  if (isRunning) return;
  resetGame();
  isRunning = true;
  startButton.textContent = 'Juego en marcha';
  startButton.disabled = true;
  animationId = requestAnimationFrame(gameLoop);
}

function endGame() {
  isRunning = false;
  startButton.textContent = 'Iniciar juego';
  startButton.disabled = false;
  cancelAnimationFrame(animationId);
  alert(`Juego terminado. Puntuación final: ${score}`);
}

function handleKeyDown(event) {
  if (event.key === 'ArrowLeft' || event.key === 'a' || event.key === 'A') {
    keys.left = true;
  }
  if (event.key === 'ArrowRight' || event.key === 'd' || event.key === 'D') {
    keys.right = true;
  }
}

function handleKeyUp(event) {
  if (event.key === 'ArrowLeft' || event.key === 'a' || event.key === 'A') {
    keys.left = false;
  }
  if (event.key === 'ArrowRight' || event.key === 'd' || event.key === 'D') {
    keys.right = false;
  }
}

window.addEventListener('keydown', handleKeyDown);
window.addEventListener('keyup', handleKeyUp);
startButton.addEventListener('click', startGame);
resetButton.addEventListener('click', resetGame);

resetGame();
