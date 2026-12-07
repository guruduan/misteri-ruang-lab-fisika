// Boot: load the painted scene, stage a ?shot= scene when asked, run the loop.
// In shot mode the timer is frozen and the pulse phase is fixed, so screenshots
// are deterministic; window.__ready tells the screenshot script a frame is done.
import { FIELD } from './config.js';
import { createWorld } from './world.js';
import { createRenderer } from './render.js';
import { createInput } from './input.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');

const world = createWorld();
window.__game = world; // for local play-testing only
const scene = new Image();
scene.src = './assets/scene.jpg';
const renderer = createRenderer(canvas, scene);
createInput(canvas, renderer.view, world);

let shotStaged = false;
let last = performance.now();

function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  if (shot && !shotStaged) {
    stageShot(shot, world);
    shotStaged = true;
  }
  if (!shot) world.tick(dt);
  // Frozen pulse phase in shot mode; live time otherwise.
  const t = shot ? 0.6 : world.state.elapsed;
  renderer.draw(world.state, t);
  const found = world.state.found.size;
  status.textContent = `Misteri Ruang Lab Fisika: ${found} dari 3 alat ditemukan, ${Math.ceil(world.state.timeLeft)} detik lagi.`;
  if (scene.complete && scene.naturalWidth > 0) window.__ready = true;
  requestAnimationFrame(frame);
}

scene.addEventListener('load', () => { window.__ready = true; });
scene.addEventListener('error', () => { window.__ready = true; });
requestAnimationFrame(frame);
