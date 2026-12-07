// Pointer and keyboard input: convert client pixels to field pixels through the
// renderer's view transform, then hand the game its clicks and hovers.
import { FIELD } from './config.js';

export function createInput(canvas, view, world) {
  function toField(event) {
    const rect = canvas.getBoundingClientRect();
    const ratio = window.devicePixelRatio || 1;
    const x = (event.clientX - rect.left) * ratio;
    const y = (event.clientY - rect.top) * ratio;
    return {
      x: (x - view.x) / view.scale,
      y: (y - view.y) / view.scale,
    };
  }

  function inside(p) {
    return p.x >= 0 && p.x <= FIELD.width && p.y >= 0 && p.y <= FIELD.height;
  }

  canvas.addEventListener('pointermove', (event) => {
    const p = toField(event);
    if (!inside(p)) {
      world.state.hoverId = null;
      canvas.style.cursor = 'default';
      return;
    }
    world.hoverAt(p.x, p.y);
    canvas.style.cursor = world.state.hoverId ? 'pointer' : 'default';
  });

  canvas.addEventListener('pointerdown', (event) => {
    const p = toField(event);
    if (inside(p)) world.clickAt(p.x, p.y);
  });

  window.addEventListener('keydown', (event) => {
    if (event.code === 'Space' || event.code === 'Enter') {
      event.preventDefault();
      const { screen } = world.state;
      if (screen !== 'play') world.clickAt(FIELD.width / 2, FIELD.height / 2);
    } else if (event.code === 'KeyR') {
      world.start();
    }
  });
}
