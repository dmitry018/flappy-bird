export const WIDTH = 400;
export const HEIGHT = 600;
export const GROUND_HEIGHT = 80;
export const FLOOR_Y = HEIGHT - GROUND_HEIGHT;
export const BIRD_X = 100;
export const BIRD_RADIUS = 14;
export const GRAVITY = 0.45;
export const FLAP = -7.5;
export const MAX_FALL = 12;
export const PIPE_WIDTH = 60;
export const PIPE_GAP = 150;
export const PIPE_SPEED = 2.5;
export const PIPE_SPACING = 220;

const PIPE_MARGIN = 60;
const SPAWN_X = WIDTH - 40;

export class Game {
  constructor(random = Math.random) {
    this.random = random;
    this.reset();
  }

  reset() {
    this.state = "ready";
    this.score = 0;
    this.groundOffset = 0;
    this.bird = { x: BIRD_X, y: HEIGHT / 2 - 30, vy: 0 };
    this.pipes = [];
    this.spawnPipe(SPAWN_X);
    this.spawnPipe(SPAWN_X + PIPE_SPACING);
    this.spawnPipe(SPAWN_X + PIPE_SPACING * 2);
  }

  flap() {
    if (this.state === "over") this.reset();
    if (this.state === "ready") this.state = "playing";
    if (this.state === "playing") this.bird.vy = FLAP;
  }

  spawnPipe(x) {
    const min = PIPE_MARGIN;
    const max = FLOOR_Y - PIPE_GAP - PIPE_MARGIN;
    this.pipes.push({
      x,
      gapY: min + this.random() * (max - min),
      passed: false,
    });
  }

  update() {
    if (this.state !== "playing") return;

    this.bird.vy = Math.min(this.bird.vy + GRAVITY, MAX_FALL);
    this.bird.y += this.bird.vy;
    this.groundOffset = (this.groundOffset + PIPE_SPEED) % 24;

    for (const pipe of this.pipes) {
      pipe.x -= PIPE_SPEED;
      if (!pipe.passed && pipe.x + PIPE_WIDTH < this.bird.x) {
        pipe.passed = true;
        this.score += 1;
      }
    }

    const last = this.pipes[this.pipes.length - 1];
    if (last.x <= WIDTH - PIPE_SPACING) {
      this.spawnPipe(last.x + PIPE_SPACING);
    }

    this.pipes = this.pipes.filter((pipe) => pipe.x + PIPE_WIDTH > -16);

    if (this.hitsBoundary() || this.hitsPipe()) {
      this.state = "over";
    }
  }

  hitsBoundary() {
    return (
      this.bird.y + BIRD_RADIUS >= FLOOR_Y ||
      this.bird.y - BIRD_RADIUS <= 0
    );
  }

  hitsPipe() {
    const left = this.bird.x - BIRD_RADIUS;
    const top = this.bird.y - BIRD_RADIUS;
    const size = BIRD_RADIUS * 2;

    return this.pipes.some((pipe) => {
      const overlapsX = left + size >= pipe.x && left <= pipe.x + PIPE_WIDTH;
      if (!overlapsX) return false;
      return top < pipe.gapY || top + size > pipe.gapY + PIPE_GAP;
    });
  }
}
