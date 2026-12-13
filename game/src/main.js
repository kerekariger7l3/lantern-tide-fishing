// Entry point: canvas, game loop, and screenshot-shot handling.
import { VIEW } from './config.js';
import { W, update } from './world.js';
import { render } from './render.js';
import { attachInput, endFrame } from './input.js';
import { seedRng } from './random.js';
import { poseShot } from './shots.js';

const canvas = document.getElementById('game');
canvas.width = VIEW.w;
canvas.height = VIEW.h;
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seed = Number(params.get('seed') || '1');

if (shot) {
  poseShot(shot, seed);
  // Render the posed real state a few times so gradients and glow settle,
  // then tell the screenshot tooling the frame is ready.
  let frames = 0;
  const drawShot = () => {
    render(ctx);
    frames++;
    if (frames < 4) requestAnimationFrame(drawShot);
    else window.__shotReady = true;
  };
  requestAnimationFrame(drawShot);
} else {
  seedRng((Date.now() % 2147483647) || 7);
  // Stock the harbor behind the start screen.
  poseShot('start', seed);
  W.phase = 'start';
  attachInput(canvas);
  let last = performance.now();
  const loop = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    update(dt);
    render(ctx);
    endFrame();
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}
