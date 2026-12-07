// Config: the playfield, the timer, the hotspots and the palette.
// Hotspot coordinates are in the 1280x720 field, matched to game/assets/scene.jpg
// (1920x1080, scaled by 2/3): cabinet right, blackboard upper-left, lab table lower-left.
export const FIELD = { width: 1280, height: 720 };
export const TIMER_SECONDS = 90;
export const FONT = "'Trebuchet MS', 'Segoe UI', Verdana, sans-serif";

export const PALETTE = {
  hud: 'rgba(16, 20, 28, 0.82)',
  hudLine: 'rgba(255, 214, 120, 0.55)',
  panel: 'rgba(14, 18, 26, 0.88)',
  panelEdge: '#ffd678',
  text: '#f5f1e6',
  muted: '#cfc8b8',
  gold: '#ffd678',
  goldDim: '#b8933f',
  green: '#7ddc8a',
  red: '#ff7a6e',
  ring: '#ffe9a8',
  ringFound: '#7ddc8a',
  slot: 'rgba(255, 255, 255, 0.10)',
  slotEdge: 'rgba(255, 255, 255, 0.35)',
  slotDim: 'rgba(255, 255, 255, 0.05)',
};

// The three hotspots. Each one yields one missing lab item; the dialogue line
// names the inventory tool Raka uses there, so the two starting tools both matter.
export const HOTSPOTS = [
  {
    id: 'cabinet',
    name: 'Lemari Alat',
    x: 920, y: 320, r: 120,
    tool: 'Kunci Lemari',
    item: 'Amperemeter',
    icon: 'ammeter',
    foundLine: 'Kunci Lemari membuka lemari... Amperemeter ketemu!',
    againLine: 'Lemari sudah terbuka. Amperemeter sudah di tangan.',
  },
  {
    id: 'board',
    name: 'Papan Tulis',
    x: 270, y: 235, r: 85,
    tool: 'Senter',
    item: 'Magnet Batang',
    icon: 'magnet',
    foundLine: 'Senter menyorot kolong papan tulis... Magnet batang menempel di sana!',
    againLine: 'Papan tulis sudah diperiksa. Tidak ada lagi di sini.',
  },
  {
    id: 'table',
    name: 'Meja Lab',
    x: 250, y: 460, r: 80,
    tool: 'Senter',
    item: 'Lensa Cembung',
    icon: 'lens',
    foundLine: 'Senter menyorot laci meja lab... Lensa cembung berkilau di dalamnya!',
    againLine: 'Laci meja lab sudah kosong. Lensa sudah ditemukan.',
  },
];

// The two tools Raka starts with (the inventory strip always shows these two).
export const TOOLS = [
  { id: 'key', name: 'Kunci Lemari', icon: 'key' },
  { id: 'torch', name: 'Senter', icon: 'torch' },
];

export const INTRO_LINE =
  'Bel berbunyi 90 detik lagi — tiga alat praktikum hilang! Cari sebelum terlambat!';
export const HINT_LINE =
  'Klik benda yang bercahaya: Lemari Alat, Papan Tulis, dan Meja Lab.';
