const holes = document.querySelectorAll(".hole");
const scoreBoard = document.getElementById("score");
const highScoreBoard = document.getElementById("highScore");
const startBtn = document.getElementById("startBtn");

const GAME_DURATION_MS = 15000;
const INITIAL_MIN_PEEP_MS = 600;
const INITIAL_MAX_PEEP_MS = 1200;
const FINAL_MIN_PEEP_MS = 300;
const FINAL_MAX_PEEP_MS = 600;
const HIGH_SCORE_KEY = "whackamole-high-score";

let lastHole;
let timeUp = false;
let score = 0;
let gameRunning = false;
let gameStartTime = 0;
let moleTimeoutId = null;
let highScore = Number(localStorage.getItem(HIGH_SCORE_KEY)) || 0;

highScoreBoard.textContent = highScore;

function randomTime(min, max) {
  return Math.round(Math.random() * (max - min) + min);
}

function randomHole(holes) {
  const idx = Math.floor(Math.random() * holes.length);
  const hole = holes[idx];
  if (hole === lastHole) {
    return randomHole(holes);
  }
  lastHole = hole;
  return hole;
}

function currentPeepRange() {
  const progress = Math.min((Date.now() - gameStartTime) / GAME_DURATION_MS, 1);
  return {
    min: INITIAL_MIN_PEEP_MS + (FINAL_MIN_PEEP_MS - INITIAL_MIN_PEEP_MS) * progress,
    max: INITIAL_MAX_PEEP_MS + (FINAL_MAX_PEEP_MS - INITIAL_MAX_PEEP_MS) * progress,
  };
}

function peep() {
  const { min, max } = currentPeepRange();
  const time = randomTime(min, max);
  const hole = randomHole(holes);
  const mole = document.createElement("div");
  mole.classList.add("mole");
  mole.setAttribute("role", "button");
  mole.setAttribute("tabindex", "0");
  mole.setAttribute("aria-label", "Mole");
  hole.appendChild(mole);
  requestAnimationFrame(() => mole.classList.add("up"));

  mole.addEventListener("click", bonk);
  mole.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      bonk.call(mole);
    }
  });

  moleTimeoutId = setTimeout(() => {
    mole.remove();
    if (!timeUp) peep();
  }, time);
}

function endGame() {
  timeUp = true;
  gameRunning = false;
  clearTimeout(moleTimeoutId);
  document.querySelectorAll(".mole").forEach((mole) => mole.remove());

  if (score > highScore) {
    highScore = score;
    localStorage.setItem(HIGH_SCORE_KEY, String(highScore));
    highScoreBoard.textContent = highScore;
  }

  startBtn.textContent = "Play Again";
  startBtn.disabled = false;
}

function startGame() {
  if (gameRunning) return;
  gameRunning = true;
  score = 0;
  scoreBoard.textContent = score;
  timeUp = false;
  gameStartTime = Date.now();
  startBtn.textContent = "Playing...";
  startBtn.disabled = true;
  peep();
  setTimeout(endGame, GAME_DURATION_MS);
}

function bonk() {
  score++;
  this.remove();
  scoreBoard.textContent = score;
}

startBtn.addEventListener("click", startGame);
