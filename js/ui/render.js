import {
  WIDTH,
  HEIGHT,
  FLOOR_Y,
  GROUND_HEIGHT,
  PIPE_WIDTH,
  PIPE_GAP,
  BIRD_RADIUS,
} from "../game.js";

const CLOUDS = [
  { x: 40, y: 90, scale: 1 },
  { x: 180, y: 150, scale: 0.8 },
  { x: 320, y: 70, scale: 1.2 },
  { x: 250, y: 235, scale: 0.6 },
  { x: 90, y: 265, scale: 0.7 },
];

const reduceMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)"
).matches;

const backgroundImage = new Image();
backgroundImage.src = "assets/background.png";

export function render(ctx, game, time) {
  drawSky(ctx);
  drawPipes(ctx, game.pipes);
  drawGround(ctx, game.groundOffset);
  drawBird(ctx, game.bird, game.state === "ready" ? time : null);
  drawScore(ctx, game.score, game.state);
}

function drawSky(ctx) {
    if (backgroundImage.complete && backgroundImage.naturalWidth > 0) {
        ctx.drawImage(backgroundImage, 0, 0, WIDTH, HEIGHT);
        return;
    }

    const sky = ctx.createLinearGradient(0, 0, 0, FLOOR_Y);
    sky.addColorStop(0, "#4ec0ca");
    sky.addColorStop(1, "#d6f2e6");

    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, WIDTH, FLOOR_Y);
}


function drawClouds(ctx, time) {
  const span = WIDTH + 140;
  ctx.save();
  ctx.globalAlpha = 0.8;
  ctx.fillStyle = "#ffffff";

  for (const cloud of CLOUDS) {
    const drift = (cloud.x - time * 0.015 * cloud.scale) % span;
    const x = ((drift + span) % span) - 60;
    const r = 18 * cloud.scale;

    blob(ctx, x, cloud.y, r);
    blob(ctx, x + r * 0.9, cloud.y + r * 0.25, r * 0.75);
    blob(ctx, x - r * 0.9, cloud.y + r * 0.25, r * 0.7);
    blob(ctx, x, cloud.y - r * 0.45, r * 0.65);
  }

  ctx.restore();
}

function blob(ctx, x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function drawPipes(ctx, pipes) {
  for (const pipe of pipes) {
    const gapBottom = pipe.gapY + PIPE_GAP;

    drawPipeBody(ctx, pipe.x, -20, pipe.gapY + 20);
    drawPipeCap(ctx, pipe.x - 4, pipe.gapY - 24);
    drawPipeBody(ctx, pipe.x, gapBottom, FLOOR_Y - gapBottom + 20);
    drawPipeCap(ctx, pipe.x - 4, gapBottom);
  }
}

function drawPipeBody(ctx, x, y, height) {
  ctx.fillStyle = "#6cc24a";
  ctx.fillRect(x, y, PIPE_WIDTH, height);
  ctx.strokeStyle = "#2f6b21";
  ctx.lineWidth = 3;
  ctx.strokeRect(x + 1.5, y + 1.5, PIPE_WIDTH - 3, height - 3);
}

function drawPipeCap(ctx, x, y) {
  const width = PIPE_WIDTH + 8;
  ctx.fillStyle = "#7ed957";
  ctx.fillRect(x, y, width, 24);
  ctx.strokeStyle = "#2f6b21";
  ctx.lineWidth = 3;
  ctx.strokeRect(x + 1.5, y + 1.5, width - 3, 21);
}

function drawGround(ctx, offset) {
  ctx.fillStyle = "#ded895";
  ctx.fillRect(0, FLOOR_Y, WIDTH, GROUND_HEIGHT);

  ctx.fillStyle = "#9ee06a";
  ctx.fillRect(0, FLOOR_Y, WIDTH, 14);

  ctx.strokeStyle = "rgba(0, 0, 0, 0.07)";
  ctx.lineWidth = 12;
  for (let x = -offset - 24; x < WIDTH + 24; x += 24) {
    ctx.beginPath();
    ctx.moveTo(x, FLOOR_Y + 14);
    ctx.lineTo(x - 10, HEIGHT);
    ctx.stroke();
  }

  ctx.strokeStyle = "#7ab84f";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, FLOOR_Y);
  ctx.lineTo(WIDTH, FLOOR_Y);
  ctx.stroke();
}

function drawBird(ctx, bird, readyTime) {
  const bob = readyTime === null ? 0 : Math.sin(readyTime / 250) * 6;
  const angle =
    readyTime === null
      ? Math.max(-0.5, Math.min(1.2, bird.vy * 0.07))
      : 0;

  ctx.save();
  ctx.translate(bird.x, bird.y + bob);
  ctx.rotate(angle);

  ctx.beginPath();
  ctx.arc(0, 0, BIRD_RADIUS, 0, Math.PI * 2);
  ctx.fillStyle = "#ffd93b";
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = "#e0a800";
  ctx.stroke();

  ctx.beginPath();
  ctx.ellipse(-4, 3, 7, 5, -0.2, 0, Math.PI * 2);
  ctx.fillStyle = "#f5c518";
  ctx.fill();
  ctx.strokeStyle = "#e0a800";
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(5, -5, 5, 0, Math.PI * 2);
  ctx.fillStyle = "#ffffff";
  ctx.fill();
  ctx.strokeStyle = "#d9d9d9";
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(6.5, -5, 2.4, 0, Math.PI * 2);
  ctx.fillStyle = "#1d1d1d";
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(9, 1);
  ctx.lineTo(22, 5);
  ctx.lineTo(9, 9);
  ctx.closePath();
  ctx.fillStyle = "#f28c28";
  ctx.fill();
  ctx.strokeStyle = "#c96a10";
  ctx.stroke();

  ctx.restore();
}

function drawScore(ctx, score, state) {
  if (state === "ready") return;

  ctx.save();
  ctx.font = "700 48px system-ui, 'Segoe UI', Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  ctx.lineWidth = 6;
  ctx.strokeStyle = "rgba(0, 0, 0, 0.35)";
  ctx.strokeText(String(score), WIDTH / 2, 36);
  ctx.fillStyle = "#ffffff";
  ctx.fillText(String(score), WIDTH / 2, 36);
  ctx.restore();
}
