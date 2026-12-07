// Drawing only: the world's state and the current screen in, pixels out.
// The 1280x720 playfield is scaled to fit the window and centred (like the kit's
// starter). The painted scene is one image; everything else is canvas vector art
// and text, so the screenshots are crisp at any window size.
import { FIELD, FONT, HOTSPOTS, PALETTE, TOOLS } from './config.js';
import { SCREEN_LOSE, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN } from './world.js';

const HUD_H = 46;
const DIALOGUE = { x: 24, y: 560, w: FIELD.width - 48, h: 82 };
const INVENTORY = { x: 24, y: 650, w: FIELD.width - 48, h: 64 };
const SLOT = 44;

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(test).width > maxWidth && line !== '') {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line !== '') lines.push(line);
  return lines.slice(0, 2);
}

function fmtTime(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

/** Small vector icons for the inventory slots, drawn at (cx, cy) inside `size`. */
function drawIcon(ctx, icon, cx, cy, size, found) {
  const s = size / 44;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(s, s);
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = found ? '#2b2113' : '#8f887a';
  ctx.fillStyle = found ? '#2b2113' : '#8f887a';
  if (icon === 'key') {
    ctx.beginPath(); ctx.arc(-8, -6, 7, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-2, -1); ctx.lineTo(12, 13); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(7, 8); ctx.lineTo(11, 4); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(10, 11); ctx.lineTo(14, 7); ctx.stroke();
  } else if (icon === 'torch') {
    // Horizontal flashlight, head right, with a soft light cone.
    ctx.fillRect(-16, -5, 18, 10);
    ctx.fillRect(2, -7, 7, 14);
    ctx.beginPath(); ctx.moveTo(9, -7); ctx.lineTo(17, -11); ctx.lineTo(17, 11); ctx.lineTo(9, 7); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255, 214, 120, 0.35)';
    ctx.beginPath(); ctx.moveTo(17, -7); ctx.lineTo(30, -13); ctx.lineTo(30, 13); ctx.lineTo(17, 7); ctx.closePath(); ctx.fill();
  } else if (icon === 'ammeter') {
    // Analog gauge: round dial, tick marks, needle pointing up-right.
    ctx.beginPath(); ctx.arc(0, 0, 13, 0, Math.PI * 2); ctx.stroke();
    for (const a of [-0.9, -0.45, 0, 0.45, 0.9]) {
      const x1 = Math.sin(a) * 9;
      const y1 = -Math.cos(a) * 9;
      const x2 = Math.sin(a) * 12;
      const y2 = -Math.cos(a) * 12;
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    }
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(8, -8); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, 2, 0, Math.PI * 2); ctx.fill();
  } else if (icon === 'magnet') {
    ctx.strokeStyle = found ? '#c0392b' : '#8f887a';
    ctx.lineWidth = 7;
    ctx.beginPath(); ctx.arc(0, -2, 10, Math.PI, 0); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-10, -2); ctx.lineTo(-10, 12); ctx.moveTo(10, -2); ctx.lineTo(10, 12); ctx.stroke();
    ctx.fillStyle = '#dfe3e6';
    ctx.fillRect(-13, 9, 6, 6); ctx.fillRect(7, 9, 6, 6);
  } else if (icon === 'lens') {
    // Convex lens on a short handle, tilted like a magnifier.
    ctx.save(); ctx.rotate(0.45);
    ctx.beginPath(); ctx.ellipse(0, -3, 6, 12, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(-2, -6, 2, 5, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, 9); ctx.lineTo(0, 18); ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

export function createRenderer(canvas, sceneImage) {
  const context = canvas.getContext('2d');
  const view = { scale: 1, x: 0, y: 0 };

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    const width = Math.round(window.innerWidth * ratio);
    const height = Math.round(window.innerHeight * ratio);
    canvas.width = width;
    canvas.height = height;
    view.scale = Math.min(width / FIELD.width, height / FIELD.height);
    view.x = (width - FIELD.width * view.scale) / 2;
    view.y = (height - FIELD.height * view.scale) / 2;
  }

  const fonts = new Map();
  function text(value, x, y, size, color, align, weight = '') {
    const key = `${weight}${size}`;
    if (!fonts.has(key)) fonts.set(key, `${weight ? weight + ' ' : ''}${size}px ${FONT}`);
    context.font = fonts.get(key);
    context.fillStyle = color;
    context.textAlign = align;
    context.fillText(value, x, y);
  }

  function drawScene() {
    if (sceneImage.complete && sceneImage.naturalWidth > 0) {
      context.drawImage(sceneImage, 0, 0, FIELD.width, FIELD.height);
    } else {
      context.fillStyle = '#3a2f22';
      context.fillRect(0, 0, FIELD.width, FIELD.height);
    }
    // Gentle top shade so the HUD text stays readable over the bright scene.
    const grad = context.createLinearGradient(0, 0, 0, 90);
    grad.addColorStop(0, 'rgba(10, 12, 18, 0.55)');
    grad.addColorStop(1, 'rgba(10, 12, 18, 0)');
    context.fillStyle = grad;
    context.fillRect(0, 0, FIELD.width, 90);
  }

  function drawHotspots(state, t) {
    for (const h of HOTSPOTS) {
      const found = state.found.has(h.id);
      const hovered = state.hoverId === h.id;
      const pulse = found ? 0 : Math.sin(t * 3 + h.x) * 0.5 + 0.5;
      const r = h.r + (found ? 0 : pulse * 5);
      context.save();
      context.lineWidth = hovered ? 5 : 3.5;
      context.strokeStyle = found ? PALETTE.ringFound : PALETTE.ring;
      context.globalAlpha = found ? 0.95 : 0.55 + pulse * 0.4;
      context.beginPath();
      context.arc(h.x, h.y, r, 0, Math.PI * 2);
      context.stroke();
      context.globalAlpha = found ? 0.10 : 0.10 + pulse * 0.08;
      context.fillStyle = found ? PALETTE.ringFound : '#ffe9a8';
      context.beginPath();
      context.arc(h.x, h.y, r, 0, Math.PI * 2);
      context.fill();
      context.restore();
      if (found) {
        text('✓', h.x, h.y + 2, 52, PALETTE.ringFound, 'center', 'bold');
      }
      // Label pill inside the ring's lower edge.
      const label = h.name;
      context.font = `bold 17px ${FONT}`;
      const w = context.measureText(label).width + 26;
      const ly = h.y + h.r - 16;
      context.fillStyle = 'rgba(14, 18, 26, 0.85)';
      roundRect(context, h.x - w / 2, ly - 13, w, 26, 13);
      context.fill();
      context.strokeStyle = found ? PALETTE.ringFound : PALETTE.goldDim;
      context.lineWidth = 1.5;
      context.stroke();
      text(label, h.x, ly + 6, 17, found ? PALETTE.green : PALETTE.gold, 'center', 'bold');
    }
  }

  function drawSparkles(state) {
    for (const s of state.sparkles) {
      context.globalAlpha = Math.max(0, s.life / 0.7);
      context.fillStyle = '#ffe9a8';
      context.beginPath();
      context.arc(s.x, s.y, 4, 0, Math.PI * 2);
      context.fill();
    }
    context.globalAlpha = 1;
  }

  function drawHud(state) {
    context.fillStyle = PALETTE.hud;
    context.fillRect(0, 0, FIELD.width, HUD_H);
    context.fillStyle = PALETTE.hudLine;
    context.fillRect(0, HUD_H, FIELD.width, 2);
    context.textBaseline = 'alphabetic';
    text('MISTERI RUANG LAB FISIKA', 24, 31, 21, PALETTE.gold, 'left', 'bold');
    const urgent = state.screen === SCREEN_PLAY && state.timeLeft <= 15;
    text(`BEL ${fmtTime(state.timeLeft)}`, FIELD.width / 2, 31, 22, urgent ? PALETTE.red : PALETTE.text, 'center', 'bold');
    // Timer bar under the clock.
    const barW = 180;
    const barX = FIELD.width / 2 - barW / 2;
    context.fillStyle = 'rgba(255,255,255,0.18)';
    roundRect(context, barX, 38, barW, 5, 2.5);
    context.fill();
    context.fillStyle = urgent ? PALETTE.red : PALETTE.gold;
    roundRect(context, barX, 38, barW * Math.max(0, state.timeLeft / 90), 5, 2.5);
    context.fill();
    text(`ALAT ${state.found.size}/3`, FIELD.width - 24, 31, 21, PALETTE.text, 'right', 'bold');
  }

  function drawDialogue(state) {
    context.fillStyle = PALETTE.panel;
    roundRect(context, DIALOGUE.x, DIALOGUE.y, DIALOGUE.w, DIALOGUE.h, 12);
    context.fill();
    context.strokeStyle = PALETTE.goldDim;
    context.lineWidth = 1.5;
    context.stroke();
    context.textBaseline = 'alphabetic';
    text('RAKA', DIALOGUE.x + 22, DIALOGUE.y + 30, 18, PALETTE.gold, 'left', 'bold');
    context.font = `20px ${FONT}`;
    const lines = wrapText(context, state.dialogue, DIALOGUE.w - 44);
    lines.forEach((line, i) => {
      text(line, DIALOGUE.x + 22, DIALOGUE.y + 58 + i * 26, 20, PALETTE.text, 'left');
    });
  }

  function drawInventory(state) {
    context.fillStyle = PALETTE.hud;
    roundRect(context, INVENTORY.x, INVENTORY.y, INVENTORY.w, INVENTORY.h, 12);
    context.fill();
    context.strokeStyle = PALETTE.hudLine;
    context.lineWidth = 1.5;
    context.stroke();
    context.textBaseline = 'alphabetic';
    text('INVENTARIS', INVENTORY.x + 20, INVENTORY.y + 39, 16, PALETTE.muted, 'left', 'bold');
    let x = INVENTORY.x + 150;
    for (const tool of TOOLS) {
      context.fillStyle = PALETTE.slot;
      roundRect(context, x, INVENTORY.y + 10, SLOT, SLOT, 8);
      context.fill();
      context.strokeStyle = PALETTE.slotEdge;
      context.lineWidth = 1.5;
      context.stroke();
      drawIcon(context, tool.icon, x + SLOT / 2, INVENTORY.y + 10 + SLOT / 2, 40, true);
      text(tool.name, x + SLOT / 2, INVENTORY.y + 60, 12, PALETTE.muted, 'center');
      x += 118;
    }
    // Divider, then the three found-item slots (dimmed until found).
    context.fillStyle = 'rgba(255,255,255,0.25)';
    context.fillRect(x - 18, INVENTORY.y + 12, 2, 40);
    for (const h of HOTSPOTS) {
      const found = state.found.has(h.id);
      context.fillStyle = found ? PALETTE.slot : PALETTE.slotDim;
      roundRect(context, x, INVENTORY.y + 10, SLOT, SLOT, 8);
      context.fill();
      context.strokeStyle = found ? PALETTE.gold : 'rgba(255,255,255,0.12)';
      context.lineWidth = 1.5;
      context.stroke();
      if (found) drawIcon(context, h.icon, x + SLOT / 2, INVENTORY.y + 10 + SLOT / 2, 40, true);
      else {
        context.font = `bold 20px ${FONT}`;
        context.fillStyle = 'rgba(255,255,255,0.25)';
        context.textAlign = 'center';
        context.fillText('?', x + SLOT / 2, INVENTORY.y + 38);
      }
      text(h.item, x + SLOT / 2, INVENTORY.y + 60, 12, found ? PALETTE.text : PALETTE.muted, 'center');
      x += 118;
    }
    text('Temukan 3 alat sebelum bel berbunyi!', FIELD.width - 44, INVENTORY.y + 39, 15, PALETTE.muted, 'right');
  }

  function drawPanel(title, lines, prompt, titleColor) {
    const w = 640;
    const h = 210 + lines.length * 30;
    const x = (FIELD.width - w) / 2;
    const y = (FIELD.height - h) / 2;
    context.fillStyle = 'rgba(8, 10, 14, 0.55)';
    context.fillRect(0, 0, FIELD.width, FIELD.height);
    context.fillStyle = PALETTE.panel;
    roundRect(context, x, y, w, h, 16);
    context.fill();
    context.strokeStyle = PALETTE.panelEdge;
    context.lineWidth = 2;
    context.stroke();
    context.textBaseline = 'alphabetic';
    text(title, FIELD.width / 2, y + 72, 44, titleColor, 'center', 'bold');
    lines.forEach((line, i) => {
      text(line, FIELD.width / 2, y + 122 + i * 30, 21, PALETTE.muted, 'center');
    });
    text(prompt, FIELD.width / 2, y + h - 36, 22, PALETTE.gold, 'center', 'bold');
  }

  function draw(state, t) {
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.fillStyle = '#11141b';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);
    drawScene();
    if (state.screen === SCREEN_TITLE) {
      drawHud(state);
      drawPanel(
        'MISTERI RUANG LAB FISIKA',
        ['Tiga alat praktikum hilang sebelum bel berbunyi.', 'Klik Lemari Alat, Papan Tulis, dan Meja Lab', 'untuk menemukan semuanya. Waktu: 90 detik.'],
        'Klik atau tekan Spasi untuk mulai',
        PALETTE.gold,
      );
      return;
    }
    drawHotspots(state, t);
    drawSparkles(state);
    drawHud(state);
    drawDialogue(state);
    drawInventory(state);
    if (state.screen === SCREEN_WIN) {
      drawPanel(
        'KASUS TERPECAHKAN!',
        ['Ketiga alat ditemukan sebelum bel berbunyi.', `Sisa waktu: ${Math.ceil(state.timeLeft)} detik.`, 'Raka siap praktikum. Kerja bagus, detektif!'],
        'Klik atau tekan Spasi untuk main lagi',
        PALETTE.green,
      );
    } else if (state.screen === SCREEN_LOSE) {
      drawPanel(
        'BEL BERBUNYI!',
        [`Kamu menemukan ${state.found.size} dari 3 alat.`, 'Bel berbunyi sebelum semuanya ketemu.', 'Coba lagi — kali ini lebih cepat!'],
        'Klik atau tekan Spasi untuk coba lagi',
        PALETTE.red,
      );
    }
  }

  resize();
  window.addEventListener('resize', resize);
  return { draw, view };
}
