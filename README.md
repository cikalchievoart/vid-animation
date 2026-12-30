# vid-animation

Seri video pendek vertikal bergaya Roblox (`1080×1920`, `9:16`, `30fps`) dengan **Miko** sebagai karakter utama permanen, dibangun dengan pendekatan **Clean Architecture** agar mudah dikembangkan untuk banyak episode.

## Struktur Clean Architecture

Arah dependensi dijaga satu arah dari luar ke dalam:

```text
vid-animation/
├── characters/                   # Domain data: preset karakter (miko.json)
├── assets/
│   └── audio/
│       ├── bgm/                  # Musik latar (roblox-story-backsound.mp3)
│       ├── sfx/                  # Efek suara (per episode / bersama)
│       └── vo/                   # Voiceover / narasi
├── src/                          # Pure ES modules (@roblox)
│   ├── core/                     # math, geometry, stage, faces, poses, captions
│   ├── domain/                   # hair/, clothing/, characters/
│   ├── world/                    # studio, base-sets, effects
│   ├── runtime/                  # template.html + boot.js (HyperFrames)
│   └── index.js                  # Public facade (@roblox)
├── pipeline/                     # Infra Python (tanpa logika 3D)
│   ├── paths.py                  # Resolusi path repo
│   ├── workspace.py              # Build .work/ & recursive link modul
│   ├── audio.py                  # FFmpeg mixing BGM / SFX / VO
│   ├── qa.py                     # Validasi ffprobe, black frames, audio level, contact sheet
│   ├── render.py                 # CLI render, snapshot, remix audio, QA
│   └── new_video.py              # Scaffolder episode baru
└── videos/
    ├── _template/                # Blueprint folder episode baru
    └── 00-character-showcase/    # Showcase & visual regression test Miko
```

## Karakter Utama

Preset **Miko** disimpan sebagai single source of truth di [`characters/miko.json`](./characters/miko.json):
- Rambut PBR layered 3D **two-block** dengan barber taper undercut fade
- Jaket zip-up biru royal polos lengan panjang (terbuka)
- Kaos dalam putih dengan tulisan vektor **`LOL`** dan emoji **😜**
- Celana jeans indigo dengan detail twill, saku, topstitch, cuff, dan sabuk
- Sneakers putih dengan aksen biru royal

## Struktur Folder per Video

Setiap judul video memiliki satu folder sendiri di dalam `videos/<slug>/`:

```text
videos/01-judul-video/
├── plan.md       # Konsep, hook, shot list, dan checklist QA
├── script.md     # Naskah, VO, caption layar, dan cue SFX/BGM
├── spec.json     # Konfigurasi durasi, cast, audio, dan file output
├── scene.js      # Koreografi 3D & timeline (ES module, import dari @roblox)
└── out/          # Hasil render (.mp4), contact sheet (.sheet.jpg), dan snapshot
```

## Perintah Utama

```bash
# 1. Buat folder episode baru dari template
python3 pipeline/new_video.py 01-judul-video --title "Judul Video" --duration 15.0

# 2. Ambil snapshot cepat + grid contact sheet untuk inspeksi visual
python3 pipeline/render.py videos/01-judul-video/spec.json \
  --snap 0,1.5,3.0 \
  --grid videos/01-judul-video/out/preview-grid.png

# 3. Full render (video + audio mixing + contact sheet + QA otomatis)
python3 pipeline/render.py videos/01-judul-video/spec.json

# 4. Render video tanpa audio
python3 pipeline/render.py videos/01-judul-video/spec.json --no-audio

# 5. Remix audio (BGM/SFX/VO) ke MP4 yang sudah ada tanpa re-render 3D
python3 pipeline/render.py videos/01-judul-video/spec.json --remix-audio

# 6. Jalankan validasi QA saja pada MP4 yang sudah ada
python3 pipeline/render.py videos/01-judul-video/spec.json --qa-only
```
