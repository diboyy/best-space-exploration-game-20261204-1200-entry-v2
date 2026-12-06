// Stormchart Run — entrypoint. One clear job: boot the game, run the fixed-step
// loop, and wire the canvas to input. Screenshots stage via ?shot= and freeze.

import { VIEW_WIDTH, VIEW_HEIGHT } from './config.js';
import { createWorld, updateFlight, updateWorld } from './world.js';
import { drawGame } from './render.js';
import { handleClick, handleHover, handleKey } from './input.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const seed = params.get('seed') || '1';
const shot = params.get('shot');

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

let world;
let frozen = false;
if (shot) {
  world = stageShot(seed, shot);
  frozen = true;
} else {
  world = createWorld(seed);
}

function toCanvasCoords(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (VIEW_WIDTH / rect.width),
    y: (event.clientY - rect.top) * (VIEW_HEIGHT / rect.height),
  };
}

canvas.addEventListener('click', (event) => {
  const pos = toCanvasCoords(event);
  const action = handleClick(world, pos.x, pos.y);
  if (action === 'restart') world = createWorld(seed);
});

canvas.addEventListener('mousemove', (event) => {
  const pos = toCanvasCoords(event);
  handleHover(world, pos.x, pos.y);
});

window.addEventListener('keydown', (event) => {
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(event.key)) {
    event.preventDefault();
  }
  const action = handleKey(world, event.key);
  if (action === 'restart') world = createWorld(seed);
});

const STEP = 1 / 60;
let last = performance.now();
let accumulator = 0;
let paints = 0;

function frame(now) {
  const elapsed = Math.min(0.25, (now - last) / 1000);
  last = now;
  if (!frozen) {
    accumulator += elapsed;
    while (accumulator >= STEP) {
      accumulator -= STEP;
      if (world.screen === 'flying') updateFlight(world, STEP);
      updateWorld(world, STEP);
    }
  }
  drawGame(ctx, world);
  paints += 1;
  if (paints === 2) window.__shotReady = true;
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
