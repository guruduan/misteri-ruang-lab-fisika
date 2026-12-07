// The game state and rules: screens, the 90-second bell timer, hotspot clicks,
// the dialogue line and the win/lose conditions. No drawing here.
import { FIELD, HOTSPOTS, INTRO_LINE, TIMER_SECONDS } from './config.js';
import { sfx } from './audio.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_WIN = 'win';
export const SCREEN_LOSE = 'lose';

export function createWorld() {
  const state = {
    screen: SCREEN_TITLE,
    timeLeft: TIMER_SECONDS,
    found: new Set(),
    dialogue: INTRO_LINE,
    hoverId: null,
    sparkles: [],
    elapsed: 0,
    won: false,
    /** When true the timer never ticks and animations freeze (screenshot mode). */
    frozen: false,
  };

  function reset() {
    state.screen = SCREEN_TITLE;
    state.timeLeft = TIMER_SECONDS;
    state.found = new Set();
    state.dialogue = INTRO_LINE;
    state.hoverId = null;
    state.sparkles = [];
    state.elapsed = 0;
    state.won = false;
  }

  function start() {
    reset();
    state.screen = SCREEN_PLAY;
  }

  function foundCount() {
    return state.found.size;
  }

  function burst(x, y) {
    for (let i = 0; i < 14; i += 1) {
      const a = (i / 14) * Math.PI * 2;
      const speed = 60 + (i % 4) * 30;
      state.sparkles.push({ x, y, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed - 40, life: 0.7 });
    }
  }

  function clickHotspot(h) {
    if (state.found.has(h.id)) {
      state.dialogue = h.againLine;
      sfx.click();
      return;
    }
    state.found.add(h.id);
    state.dialogue = h.foundLine;
    burst(h.x, h.y);
    if (state.found.size === HOTSPOTS.length) {
      state.screen = SCREEN_WIN;
      state.won = true;
      state.dialogue = 'Ketiga alat ketemu! Praktikum bisa jalan!';
      sfx.win();
    } else {
      sfx.found();
    }
  }

  /** A click (or tap) at field coordinates. Returns true when it did something. */
  function clickAt(x, y) {
    sfx.unlock();
    if (state.screen === SCREEN_TITLE) {
      start();
      return true;
    }
    if (state.screen === SCREEN_WIN || state.screen === SCREEN_LOSE) {
      start();
      return true;
    }
    // Play screen: nearest hotspot within its radius wins the click.
    let best = null;
    let bestD = Infinity;
    for (const h of HOTSPOTS) {
      const d = Math.hypot(x - h.x, y - h.y);
      if (d <= h.r && d < bestD) { best = h; bestD = d; }
    }
    if (best) {
      clickHotspot(best);
      return true;
    }
    sfx.click();
    return false;
  }

  function hoverAt(x, y) {
    if (state.screen !== SCREEN_PLAY) { state.hoverId = null; return; }
    state.hoverId = null;
    for (const h of HOTSPOTS) {
      if (Math.hypot(x - h.x, y - h.y) <= h.r) { state.hoverId = h.id; return; }
    }
  }

  function tick(dt) {
    state.elapsed += dt;
    for (const s of state.sparkles) {
      s.life -= dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.vy += 160 * dt;
    }
    state.sparkles = state.sparkles.filter((s) => s.life > 0);
    if (state.frozen || state.screen !== SCREEN_PLAY) return;
    state.timeLeft -= dt;
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      state.screen = SCREEN_LOSE;
      sfx.bell();
    }
  }

  return { state, reset, start, foundCount, clickAt, hoverAt, tick };
}
