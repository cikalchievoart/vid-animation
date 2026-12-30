# Plan Produksi — __TITLE__

## 1. Konsep & Hook
- **Slug**: `__SLUG__`
- **Ide Utama**: (Tuliskan premis singkat 1–2 kalimat)
- **Hook (0–2 detik pertama)**: (Apa yang bikin penonton berhenti scroll?)
- **Payoff / Punchline**: (Momen klimaks atau penutup)

## 2. Spesifikasi Teknis
- **Resolusi**: 1080 × 1920 (9:16 vertical)
- **FPS**: 30 fps
- **Target Durasi**: __DURATION__ detik
- **Safe Area**: Top `220px` – Bottom `1500px`, sisi kiri/kanan `100px`

## 3. Cast & Karakter
- `miko` (Main Character — `characters/miko.json`)
- (Tambahkan karakter pendukung / NPC jika ada)

## 4. Lokasi, Set & Props
- **Lokasi / Set**: (Misal: `makeStudioSet`, `makeRoom`, `makeStreet`, atau set custom di `src/world/`)
- **Props Utama**: (Daftar props dari `PROPS` atau custom)
- **Pencahayaan / Mood**: (Cerah siang / studio / dramatis)

## 5. Shot List / Timeline
| Shot | Waktu | Framing / Kamera | Aksi Utama | Catatan |
|------|-------|------------------|------------|---------|
| 1 | 0.0 – 2.0s | Medium / Close-up | Hook pembuka | Pastikan ekspresi jelas |
| 2 | 2.0 – __DURATION__s | Wide / 3/4 | Aksi & payoff | Cek safe zone caption |

## 6. Checklist QA
- [ ] Snapshot keyframe dicek (`--snap` + `--grid`) dan tidak ada clipping / glitch rambut/baju
- [ ] Semua caption berada di dalam safe zone (`y: 220..1500`)
- [ ] Audio BGM / SFX / VO seimbang dan tidak clipping (`max_volume < -0.1 dB`)
- [ ] `pipeline/render.py` QA report seluruhnya `PASS`
