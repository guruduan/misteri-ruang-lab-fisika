// Tiny WebAudio sound effects, synthesized in code: no audio files, no network.
// Everything is a no-op until the first user gesture resumes the AudioContext.
let ctx = null;

function ac() {
  if (ctx === null) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      ctx = AC ? new AC() : null;
    } catch {
      ctx = null;
    }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}

function tone(freq, start, dur, type = 'sine', vol = 0.12) {
  const c = ac();
  if (!c) return;
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0, c.currentTime + start);
  gain.gain.linearRampToValueAtTime(vol, c.currentTime + start + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + start + dur);
  osc.connect(gain).connect(c.destination);
  osc.start(c.currentTime + start);
  osc.stop(c.currentTime + start + dur + 0.05);
}

export const sfx = {
  /** Prime the context from a user gesture. */
  unlock() { ac(); },
  click() { tone(660, 0, 0.08, 'triangle', 0.08); },
  /** Two-note chime when an item is found. */
  found() { tone(523.25, 0, 0.18, 'sine', 0.14); tone(783.99, 0.12, 0.28, 'sine', 0.14); },
  /** Short fanfare for the win panel. */
  win() { [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, i * 0.12, 0.3, 'triangle', 0.13)); },
  /** School bell: three quick rings, for the lose panel. */
  bell() { for (let i = 0; i < 3; i += 1) { tone(1174.66, i * 0.35, 0.3, 'square', 0.05); tone(1567.98, i * 0.35, 0.3, 'sine', 0.06); } },
};
