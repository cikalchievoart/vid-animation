# Plan Produksi — Miko Character Showcase

## 1. Konsep & Tujuan
- **Slug**: `00-character-showcase`
- **Tujuan**: Referensi visual & regression test resmi untuk karakter utama permanen **Miko** (`characters/miko.json`).
- **Fitur yang Diuji**:
  - Rambut 3D PBR realistic **two-block** + barber taper undercut fade + dahi bersih (tanpa garis hitam).
  - Jaket zip-up biru royal polos (`#2563eb`) lengan panjang terbuka.
  - Kaos putih dalam dengan teks vektor tebal **`LOL`** + emoji **😜 iOS style**.
  - Celana jeans indigo dengan twill, kantong depan/belakang, topstitch ganda, cuff, dan sabuk.
  - Sneakers putih dengan aksen biru royal.

## 2. Spesifikasi Teknis
- **Resolusi**: 1080 × 1920 (9:16 vertical)
- **FPS**: 30 fps
- **Durasi**: 6.0 detik
- **Safe Area**: Top `220px` – Bottom `1500px`, sisi kiri/kanan `100px`

## 3. Cast & Set
- **Cast**: `miko` (`characters/miko.json`)
- **Set**: `makeStudioSet` (pedestal putih/slate dengan cincin aksen `#2563eb` + rim light `#dceaff`)

## 4. Shot List / Timeline
| Shot | Waktu | Kamera | Aksi | Label |
|------|-------|--------|------|-------|
| 1 | 0.00 – 3.00s | Full body `(0, 3.25, 10.6)` | Turntable 360° (0°, 36°, 90°, 180°, 270°, 360°) | DEPAN / 3/4 DEPAN / SAMPING / BELAKANG / SAMPING 2 |
| 2 | 3.00 – 4.40s | Close-up `(0.68, 4.10, 5.45)` | Siklus 4 ekspresi wajah | HAPPY / SHOCK / AWKWARD / FOCUS |
| 3 | 4.40 – 5.05s | 3/4 action `(3.4, 3.55, 10.2)` | Lari (`POSES.run`) | LARI |
| 4 | 5.05 – 5.55s | 3/4 action `(3.6, 3.8, 11.4)` | Jongkok → lompat heroik (`POSES.leap`) | LOMPAT |
| 5 | 5.55 – 6.00s | 3/4 payoff `(2.6, 3.4, 10.2)` | Mendarat → sorak (`POSES.cheer`) | YEAY! |

## 5. Checklist QA
- [x] Karakter Miko terkunci & bebas regresi visual
- [x] Semua label di `y = 255` dan `y = 1455` (aman dari safe area Instagram/Shorts)
- [x] Audio BGM (`roblox-story-backsound.mp3`) ter-mix mulus & lolos QA
