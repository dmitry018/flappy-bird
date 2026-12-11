import { Game } from "./game.js";
import { Music } from "./audio.js";
import { render } from "./ui/render.js";
import { bindControls } from "./input.js";
import { loadBest, saveBest, loadMuted, saveMuted } from "./storage.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const scoreEl = document.getElementById("score");
const bestEl = document.getElementById("best");
const overlayEl = document.getElementById("overlay");
const overlayTextEl = document.getElementById("overlay-text");
const overlayBtn = document.getElementById("overlay-btn");
const soundEl = document.getElementById("sound");

const STEP = 1000 / 60;

const game = new Game();
const music = new Music();
let muted = loadMuted();
let best = loadBest();
let lastTime = performance.now();
let acc = 0;
let lastState = "";
let lastScore = -1;

music.setMuted(muted);

function renderSound() {
  soundEl.textContent = muted ? "Звук: вимк" : "Звук: увімк";
  soundEl.setAttribute("aria-pressed", String(muted));
}

function action() {
  game.flap();
  if (!muted && game.state === "playing") music.start();
}

function syncHud() {
  if (game.score !== lastScore) {
    lastScore = game.score;
    scoreEl.textContent = game.score;
  }

  if (game.score > best) {
    best = game.score;
    saveBest(best);
    bestEl.textContent = best;
  }

  if (game.state === lastState) return;
  lastState = game.state;

  if (game.state === "ready") {
    overlayTextEl.textContent = "Натисни, щоб почати";
    overlayBtn.textContent = "Грати";
    overlayEl.hidden = false;
  } else if (game.state === "playing") {
    overlayEl.hidden = true;
  } else {
    music.stop();
    overlayTextEl.textContent = `Гру закінчено. Рахунок: ${game.score}`;
    overlayBtn.textContent = "Ще раз";
    overlayEl.hidden = false;
  }
}

function frame(now) {
  const dt = Math.min(now - lastTime, 100);
  lastTime = now;
  acc += dt;

  while (acc >= STEP) {
    game.update();
    acc -= STEP;
  }

  render(ctx, game, now);
  syncHud();
  requestAnimationFrame(frame);
}

document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    music.stop();
  } else if (!muted && game.state === "playing") {
    music.start();
  }
});

soundEl.addEventListener("click", () => {
  muted = !muted;
  saveMuted(muted);
  music.setMuted(muted);
  if (!muted && game.state === "playing") music.start();
  renderSound();
  soundEl.blur();
});

bestEl.textContent = best;
renderSound();
bindControls({ onAction: action, overlayEl });
syncHud();
requestAnimationFrame(frame);
