// The screenshot scenes behind ?shot=start|play|found|win. Each one sets a real,
// reachable game state (no fake pixels): the same states a player reaches by
// clicking, with the timer frozen so the frame is identical every time.
import { HOTSPOTS } from './config.js';
import { SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN } from './world.js';

/** Stage `world` for the named shot and return the screen to draw. */
export function stageShot(name, world) {
  const { state } = world;
  world.reset();
  state.frozen = true;
  if (name === 'play') {
    state.screen = SCREEN_PLAY;
    state.found.add('cabinet');
    state.dialogue = HOTSPOTS[0].foundLine;
    state.timeLeft = 62;
    return SCREEN_PLAY;
  }
  if (name === 'found') {
    state.screen = SCREEN_PLAY;
    state.found.add('cabinet');
    state.found.add('table');
    state.dialogue = HOTSPOTS[2].foundLine;
    state.timeLeft = 35;
    return SCREEN_PLAY;
  }
  if (name === 'win') {
    state.screen = SCREEN_WIN;
    state.found.add('cabinet');
    state.found.add('board');
    state.found.add('table');
    state.dialogue = 'Ketiga alat ketemu! Praktikum bisa jalan!';
    state.timeLeft = 41;
    return SCREEN_WIN;
  }
  state.screen = SCREEN_TITLE;
  return SCREEN_TITLE;
}
