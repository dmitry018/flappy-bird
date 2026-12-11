const MASTER_VOLUME = 0.18;
const TEMPO = 128;
const STEP_TIME = 60 / TEMPO / 2;
const LOOKAHEAD = 0.15;
const TIMER_MS = 25;

const MELODY = [
  72, 76, 79, 76, 79, 76, 74, 72,
  69, 72, 76, 72, 74, 72, 69, null,
  65, 69, 72, 69, 72, 74, 76, 74,
  67, 71, 74, 79, 74, 71, 67, null,
];

const BASS = [
  48, 48, 48, 48,
  45, 45, 45, 45,
  41, 41, 41, 41,
  43, 43, 43, 43,
];

export class Music {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.timer = null;
    this.playing = false;
    this.muted = false;
    this.step = 0;
    this.nextTime = 0;
  }

  setMuted(value) {
    this.muted = Boolean(value);
    if (this.muted) this.stop();
  }

  start() {
    if (this.muted || this.playing) return;
    this.ensureContext();
    if (!this.ctx) return;

    const resumed = this.ctx.resume();
    if (resumed && typeof resumed.catch === "function") {
      resumed.catch(() => {});
    }

    this.playing = true;
    this.step = 0;

    const now = this.ctx.currentTime;
    this.nextTime = now + 0.08;

    const gain = this.master.gain;
    gain.cancelScheduledValues(now);
    gain.setValueAtTime(Math.max(gain.value, 0.0001), now);
    gain.linearRampToValueAtTime(MASTER_VOLUME, now + 0.6);

    clearInterval(this.timer);
    this.timer = setInterval(() => this.schedule(), TIMER_MS);
    this.schedule();
  }

  stop() {
    if (!this.playing || !this.ctx) return;
    this.playing = false;
    clearInterval(this.timer);
    this.timer = null;

    const now = this.ctx.currentTime;
    const gain = this.master.gain;
    gain.cancelScheduledValues(now);
    gain.setValueAtTime(gain.value, now);
    gain.linearRampToValueAtTime(0.0001, now + 0.2);
  }

  ensureContext() {
    if (this.ctx) return;

    const Context = window.AudioContext || window.webkitAudioContext;
    if (!Context) return;

    this.ctx = new Context();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.0001;
    this.master.connect(this.ctx.destination);
  }

  schedule() {
    if (!this.playing) return;

    const ahead = this.ctx.currentTime + LOOKAHEAD;
    while (this.nextTime < ahead) {
      this.playStep(this.step, this.nextTime);
      this.nextTime += STEP_TIME;
      this.step = (this.step + 1) % MELODY.length;
    }
  }

  playStep(step, time) {
    const note = MELODY[step];
    if (note !== null) {
      this.playNote(note, time, STEP_TIME * 0.85, "square", 0.45);
    }
    if (step % 2 === 0) {
      this.playNote(BASS[step / 2], time, STEP_TIME * 1.8, "triangle", 0.7);
    }
  }

  playNote(midi, time, duration, type, level) {
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(440 * 2 ** ((midi - 69) / 12), time);
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(level, time + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);

    osc.connect(gain);
    gain.connect(this.master);
    osc.start(time);
    osc.stop(time + duration + 0.03);

    osc.onended = () => {
      osc.disconnect();
      gain.disconnect();
    };
  }
}
