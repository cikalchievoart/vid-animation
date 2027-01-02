# Plan Produksi: Tiap Diomelin, Dapat Sejuta

Reading this as: 1-minute vertical Roblox-style comedic story reel for Indonesian TikTok/Shorts/Reels viewers, with a fast greedy-chaos voice, dial ENERGY 3 / RHYTHM 3 / MOTION 3.

## 1. Konsep & Payoff

Episode `00-character-showcase` memakai cerita komedi baru berjudul **Tiap Diomelin, Dapat Sejuta**. Di kota ini, setiap kali seseorang mengomel kepada tokoh utama, saldo langsung bertambah sejuta. Setelah Kakak membeli mobil sport dan bocah komplek membeli lapangan bola dari hasil diomelin, Miko (pemakai kaos `LOL`) menjadi serakah sampai memicu tsunami uang akibat mengeprank seluruh Emak komplek. Miko menyelamatkan rumah Nenek dengan menyapu jalan dan mencuci piring sampai Emak terharu, lalu mendapati celengannya kosong dan diam-diam menjatuhkan Tupperware kesayangan Emak di meja makan.

## 2. Standar Skala Proporsional & Anti-Tembus

Seluruh dunia diskalakan ulang secara konsisten terhadap tinggi karakter `5.2` unit (`1 m ≈ 3.15` unit), dengan jarak bebas minimal `2.2` unit antara karakter dan props/dinding pada setiap shot:

| Objek | Dimensi (W x H x D) | Keterangan Proporsi |
|-------|---------------------|---------------------|
| Karakter (`miko`, NPC) | `~3.8 x 5.2 x 1.2` | Acuan dasar (`y = 0` di telapak sepatu) |
| Mobil sedan | `5.6 x 4.8 x 13.2` | Jelas lebih lebar dan jauh lebih panjang dari karakter |
| Mobil sport | `5.8 x 4.1 x 13.8` | Rendah, lebar, ber-spoiler belakang |
| Bus sekolah | `7.0 x 8.8 x 22.0` | Menjulang jauh di atas kepala warga |
| Rumah 1 lantai | `14.0 x 16.2 x 12.0` | Pintu `3.2 x 6.8`, kanopi teras di `y = 8.6` |
| Rumah 2 lantai | `14.0 x 21.5 x 12.0` | Balkon lega di `y = 9.2` |
| Jalan raya & trotoar | `16.5` jalan, `4.8` trotoar | Rumah di `x = ±22.5`, tiang lampu di `x = ±8.5` |
| Meja makan dapur | `4.8 x 2.65 x 3.4` | Tinggi pas sepinggang karakter, Tupperware di atasnya |

## 3. Pipeline Audio (ElevenLabs Liam)

Voiceover dibuat per beat melalui `pipeline/tts.py` menggunakan ElevenLabs model `eleven_multilingual_v2`, `speed: 1.14`, jeda `0.14` detik, dan suara **Liam** (`TX3LPaxmHKxFdv7VOQHJ`, dengan urutan fallback Charlie, Will, Chris tanpa Adam). API key tetap tersimpan lokal di `.env` (gitignored). Musik latar `assets/audio/bgm/roblox-story-backsound.mp3` dicampur dengan sidechain ducking (`bgmVolume: 0.22`), 19 cue SFX yang dikunci otomatis ke `spec.beats`, dan normalisasi `-14 LUFS`.

## 4. Arsitektur Visual & Props Baru

Enam sistem grafis tetap aktif: procedural geometry (`props-rich.js`, `neighborhood.js`), paired PBR textures (`pbr.js`), Rayleigh/Mie atmospheric scattering sky (`sky.js`), volumetric raymarched clouds (`clouds.js`), deterministic GPU particles (`gpu-particles.js`), dan directional/radial HDR motion blur (`stage.js`). Props baru khusus cerita: `makeSportsCar`, `makeClothesline`, `makeMiniSoccerField`, `makeMoneyStack`, `makeMoneyWave`, `makeWifiRouter`, `makeBroom`, `makeDishCounter`, `makePiggyBank`, dan `makeTupperwareTable`.

## 5. Checklist QA

- [ ] Naskah 13 beat baru tersimpan tanpa em dash
- [ ] VO ElevenLabs suara Liam (bukan Adam) berhasil dibuat dan tersinkron ke `spec.json`
- [ ] Skala mobil, bus, rumah, pintu, dan teras proporsional terhadap karakter `5.2` unit
- [ ] Seluruh 13 beat lulus inspeksi snapshot tanpa clipping karakter ke props/dinding
- [ ] Full render MP4 + audio mix lulus 11 cek QA otomatis `pipeline/render.py`
