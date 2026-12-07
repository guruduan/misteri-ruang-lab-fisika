# Cara submit "Misteri Ruang Lab Fisika" ke make.fun

Bounty: **Make the best point and click game**
(`best-point-and-click-game-20261206-2000`, hadiah $100 / 50 tempat)
Tenggat: **Selasa 8 Des 2026 pukul 04:00 WITA** (Senin 7 Des 20:00 UTC).
Repo sudah jadi dan terverifikasi lokal — yang tersisa adalah pembuatan repo
GitHub, push, bundle transkrip, dan submit. Jangan sampai lewat tenggat.

## 0. Yang sudah beres (tidak perlu diulang)

- Game lengkap di `~/workspace/makefun-point-click/` (lihat `README.md`).
- `makefun check` lokal: 5 lolos (`competition_open`, `snapshot`,
  `license_osi` MIT, `entrypoint` main.ts Node 22, `dossier_size` 867.176 byte).
  Satu-satunya yang gagal adalah `transcripts_present` — wajar, karena bundle
  transkrip baru dibuat pada langkah 3 di bawah.
- Commit lokal: `8a3998d...` (commit pertama) + commit kedua sesudah perbaikan
  ikon/dialog (lihat `git log`). Commit yang di-submit harus yang terbaru.
- Game sudah dimainkan sampai menang lewat Playwright (klik 3 hotspot),
  jalur kalah (timer habis) dan restart juga teruji.

## 1. Buat repo GitHub (Edho, ±5 menit)

1. Buka https://github.com/new (login sebagai **guruduan**).
2. Repository name: `misteri-ruang-lab-fisika`
3. Description (boleh): `Misteri Ruang Lab Fisika — game point-and-click untuk bounty make.fun`
4. Pilih **Public**, JANGAN centang "Add a README file" (repo lokal sudah punya).
5. Create repository.

## 2. Push dari mesin ini (agen utama)

```bash
cd ~/workspace/makefun-point-click
git remote add origin https://github.com/guruduan/misteri-ruang-lab-fisika.git
git push -u origin main   # atau master, sesuai branch lokal (cek `git branch`)
```

Catat SHA commit terbaru: `git rev-parse HEAD`.

## 3. Bundle transkrip (agen utama — BUKAN subagen)

Subagen pembangun (agent `3ac2d728-5e66-46dd-8cc7-3b5962dd9a69`) tidak boleh
menjalankan bundle; baris usage-nya baru ditulis sesudah run-nya selesai.
Agen utama yang menjalankan langkah ini:

```bash
# 1) Ambil baris usage Muse untuk sesi build (dan sesi agen utama sendiri),
#    lewat muse.db, tulis apa adanya ke muse-usage.jsonl (satu objek JSON/baris):
SELECT u.agent_id AS agent_id, u.message_id AS message_id, u.created_at AS created_at,
       u.input_tokens AS input_tokens, u.output_tokens AS output_tokens, a.model AS model
FROM agent.agent_message_token_usage u
JOIN agent.agents a ON a.agent_id = u.agent_id
WHERE u.agent_id IN ('3ac2d728-5e66-46dd-8cc7-3b5962dd9a69', '<agent_id agen utama>')
ORDER BY u.created_at DESC LIMIT 500

# 2) Bundle (dari folder kit yang sudah diunduh):
KIT=~/workspace/makefun-kit/best-point-and-click-game-20261206-2000-kit
node $KIT/cli/makefun.mjs bundle --repo ~/workspace/makefun-point-click \
  --out ~/workspace/makefun-point-click/transcripts.tar.gz \
  --session /home/hatch/agents/agent-3ac2d728-5e66-46dd-8cc7-3b5962dd9a69/sessions/3ac2d728-5e66-46dd-8cc7-3b5962dd9a69.jsonl \
  --muse-usage ~/workspace/makefun-point-click/muse-usage.jsonl \
  --redact "Noor Ridhwan"
```

Catatan:

- `--system-prompt` tidak diisi: tidak ada file system prompt yang tersimpan;
  bila bundle memintanya, pakai `--gap system-prompt="<alasan>"` (jangan
  menulis system prompt dari ingatan). Lihat `bundle --help` untuk
  `--effort <level>` bila diminta.
- Bila bundle melaporkan "0 usage rows attached", akhiri turn itu lalu ulangi
  langkah 1–2 di turn berikutnya (baris usage baru ditulis saat turn berakhir).
- `bundle --dry-run` dulu bila ragu: menampilkan sesi yang akan diambil.

## 4. Submit (agen utama, perlu akun make.fun Edho)

```bash
KIT=~/workspace/makefun-kit/best-point-and-click-game-20261206-2000-kit
node $KIT/cli/makefun.mjs submit --competition best-point-and-click-game-20261206-2000 \
  --repo-url https://github.com/guruduan/misteri-ruang-lab-fisika \
  --commit <SHA commit terbaru> \
  --transcripts ~/workspace/makefun-point-click/transcripts.tar.gz
```

Submit memakai akun make.fun Edho (login/connect dulu bila belum:
`node $KIT/cli/makefun.mjs login` — Edho menyetujui lewat tautan di layar).
Bila ada check yang menolak, baca pesannya (setiap check membawa `fix`),
perbaiki, lalu submit ulang — entri terakhir sebelum tenggat yang berlaku.

## 5. Sesudah submit

- Cek status: `node $KIT/cli/makefun.mjs status --competition best-point-and-click-game-20261206-2000`
- Hasil dan klaim hadiah (bila masuk 50 besar) muncul di halaman bounty dan
  profil make.fun Edho; klaim USDC memakai dompet Solana yang terhubung.
