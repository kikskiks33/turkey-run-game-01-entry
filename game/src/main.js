// Gobble Dash — the game loop. Title, run, caught or escaped, and back again.
// The world steps at a fixed 60 Hz so a run plays the same on any machine; the
// renderer just draws whatever the world says. ?shot=title|play|caught|escaped
// (with ?seed=N) stages one frozen scene instead, for the screenshots.
import { VIEW, STEP } from './config.js';
import { World, EVENT_CORN, EVENT_FEATHER, EVENT_STUMBLE, EVENT_OVER } from './world.js';
import { render, SCREEN_TITLE, SCREEN_PLAY, SCREEN_OVER } from './render.js';
import { attachInput } from './input.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const statusEl = document.getElementById('status');
const ctx = canvas.getContext('2d');

function fitCanvas() {
  const scale = Math.min(window.innerWidth / VIEW.width, window.innerHeight / VIEW.height);
  canvas.width = VIEW.width;
  canvas.height = VIEW.height;
  canvas.style.width = `${Math.floor(VIEW.width * scale)}px`;
  canvas.style.height = `${Math.floor(VIEW.height * scale)}px`;
}
fitCanvas();
window.addEventListener('resize', fitCanvas);

const params = new URLSearchParams(window.location.search);
const seed = Number.parseInt(params.get('seed') ?? '7', 10) || 7;
const shot = params.get('shot');

const world = new World(seed);
let screen = SCREEN_TITLE;
let best = 0;
try {
  best = Number(localStorage.getItem('gobble-dash-best') ?? '0') || 0;
} catch {
  best = 0;
}

// A few tiny sounds, synthesized — no audio files to ship.
let audioCtx = null;
function chirp(freq, seconds, type = 'sine', gain = 0.08) {
  try {
    audioCtx ??= new (window.AudioContext || window.webkitAudioContext)();
    const osc = audioCtx.createOscillator();
    const amp = audioCtx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    amp.gain.setValueAtTime(gain, audioCtx.currentTime);
    amp.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + seconds);
    osc.connect(amp).connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + seconds);
  } catch {
    // Silence is fine; the game never depends on sound.
  }
}
function announce(text) {
  statusEl.textContent = text;
}

function startRun() {
  world.seed = seed;
  world.reset();
  screen = SCREEN_PLAY;
  announce('Running! Jump the fences, duck the knife, reach the forest.');
}

function showTitle() {
  world.seed = seed;
  world.reset();
  screen = SCREEN_TITLE;
  announce('Gobble Dash. Click or press space to run.');
}

function onGameOver() {
  screen = SCREEN_OVER;
  if (world.score > best) {
    best = Math.floor(world.score);
    try {
      localStorage.setItem('gobble-dash-best', String(best));
    } catch {
      // Best score is a nicety, not a requirement.
    }
  }
  announce(
    world.over === 'escaped'
      ? `Escaped! Score ${Math.floor(world.score)}. Press R to run again.`
      : `Caught at ${Math.floor(world.distance)} metres. Press R to run again.`,
  );
}

const input = attachInput(canvas, {
  onKey(code) {
    if (screen === SCREEN_TITLE && (code === 'Space' || code === 'ArrowUp' || code === 'Enter')) {
      startRun();
      return;
    }
    if (screen === SCREEN_OVER && (code === 'KeyR' || code === 'Space' || code === 'Enter')) {
      startRun();
      return;
    }
  },
  onPointer() {
    if (screen === SCREEN_TITLE || screen === SCREEN_OVER) startRun();
  },
});

let last = performance.now();
let accumulator = 0;

function frame(now) {
  const elapsed = Math.min((now - last) / 1000, 0.1);
  last = now;
  if (screen === SCREEN_PLAY) {
    accumulator += elapsed;
    let guard = 0;
    while (accumulator >= STEP && guard < 5) {
      accumulator -= STEP;
      guard += 1;
      const keys = input.drain();
      const held = input.held('ArrowDown') || input.held('KeyS');
      const stepInput = {
        jump: keys.includes('Space') || keys.includes('ArrowUp') || keys.includes('Pointer') || keys.includes('KeyW'),
        slide: held || keys.includes('ArrowDown') || keys.includes('KeyS'),
      };
      const events = world.step(STEP, stepInput);
      if (events & EVENT_CORN) chirp(660, 0.09);
      if (events & EVENT_FEATHER) {
        chirp(880, 0.1);
        setTimeout(() => chirp(1170, 0.12), 90);
      }
      if (events & EVENT_STUMBLE) chirp(140, 0.25, 'sawtooth', 0.12);
      if (events & EVENT_OVER) {
        if (world.over === 'escaped') {
          chirp(523, 0.12);
          setTimeout(() => chirp(659, 0.12), 110);
          setTimeout(() => chirp(784, 0.2), 220);
        } else {
          chirp(220, 0.4, 'sawtooth', 0.1);
        }
        onGameOver();
      }
    }
    if (guard >= 5) accumulator = 0;
  } else if (screen === SCREEN_TITLE) {
    // The title farmyard idles: clouds drift, the turkey waits.
    world.time += elapsed;
  } else {
    world.time += elapsed;
  }
  render(ctx, world, screen, best);
  requestAnimationFrame(frame);
}

if (shot) {
  // A staged scene for a screenshot: no loop, no input, one honest frame.
  const staged = stageShot(shot, world, seed);
  screen = staged.screen;
  best = staged.best;
  render(ctx, world, screen, best);
  announce(`Gobble Dash, ${shot} scene.`);
} else {
  showTitle();
  requestAnimationFrame(frame);
}
