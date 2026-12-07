[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/guruduan/misteri-ruang-lab-fisika/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/guruduan/misteri-ruang-lab-fisika/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

Entri untuk [bounty "Make the best point and click game" di make.fun](https://make.fun/bounty/best-point-and-click-game-20261206-2000) — $100 dalam USDC.

# Misteri Ruang Lab Fisika

Sebuah game point-and-click orisinal berbahasa Indonesia: Raka, murid SMA, harus
menemukan tiga alat praktikum yang hilang — amperemeter, magnet batang, dan lensa
cembung — sebelum bel berbunyi 90 detik lagi.

## Cara main

- **Klik** Lemari Alat, Papan Tulis, dan Meja Lab untuk memeriksa ketiganya.
  Setiap tempat menyimpan satu alat yang hilang; Raka memakai Kunci Lemari dan
  Senter dari inventarisnya untuk mengambilnya.
- Setiap penemuan mengubah baris dialog Raka dan mengisi slot alat di strip
  inventaris di bawah layar.
- Temukan ketiganya sebelum timer **BEL** habis untuk membuka layar
  **KASUS TERPECAHKAN!** Kalau bel berbunyi duluan, coba lagi.
- **Spasi / Enter**: mulai atau main lagi. **R**: mulai ulang. Mouse saja
  sudah cukup — game ini murni point-and-click.

## Yang ada di game

- Satu adegan lukis ruang lab Fisika SMA dengan karakter Raka, digambar khusus
  untuk game ini (bukan aset game lain).
- Tiga hotspot yang tampak bisa diklik (cincin berdenyut + label), satu baris
  dialog yang berubah di setiap penemuan, dan strip inventaris berisi dua benda
  (Kunci Lemari dan Senter) plus tiga slot alat yang ditemukan.
- Timer bel 90 detik, layar menang dan layar kalah, efek suara yang dibuat
  dengan WebAudio (tanpa file audio), dan tombol mulai ulang.
- Berjalan offline dari file statis: buka `game/index.html` di desktop Chrome
  (atau jalankan `node serve.ts` lalu buka http://localhost:8080).

## Screenshot

- `screenshots/1-start.jpg` — layar judul di atas adegan lab.
- `screenshots/2-play.jpg` — permainan berjalan: satu alat ditemukan, dialog
  dan inventaris terlihat.
- `screenshots/3-found.jpg` — dua alat ditemukan, timer menipis.
- `screenshots/4-win.jpg` — layar KASUS TERPECAHKAN!

Screenshot diambil dari kode game sendiri lewat `?shot=start|play|found|win`
(lihat `shots.json`); setiap shot memanggungkan keadaan permainan yang nyata
dan bisa dicapai dengan bermain.

## Struktur

- `main.ts` — program penyerahan (Node 22): menyalin `game/` dan `screenshots/`
  ke `/output` dan menulis `dossier.json` lewat `vendor/makefun-game.ts`.
- `game/` — game sebagai file statis: `index.html` + modul ES di `game/src/`
  dan satu gambar adegan di `game/assets/scene.jpg`.
- `vendor/makefun-game.ts` — pustaka make.fun dari kit, disalin tanpa diubah.
- `serve.ts` — server statis kecil untuk mencoba game secara lokal.

## Lisensi

MIT (lihat `LICENSE`). Semua ide, gambar, suara, dan nama adalah karya orisinal
untuk kompetisi ini.
