#!/usr/bin/env python3
"""Generate 16 clean cartoon procedural SFX WAV files (48kHz stereo) using Python stdlib only."""
import math
import random
import struct
import wave
from pathlib import Path

SR = 48000
ROOT = Path(__file__).resolve().parents[1]
OUT_DIR = ROOT / 'assets' / 'audio' / 'sfx' / 'ep00'


def write_wav(path: Path, samples: list[float]):
    path.parent.mkdir(parents=True, exist_ok=True)
    peak = max((abs(s) for s in samples), default=1.0)
    scale = min(1.0, 0.88 / peak) if peak > 1e-6 else 1.0
    buf = bytearray()
    for s in samples:
        v = int(max(-32767, min(32767, s * scale * 32767)))
        buf += struct.pack('<hh', v, v)
    with wave.open(str(path), 'wb') as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(bytes(buf))


def synth(dur: float, fn) -> list[float]:
    n = int(SR * dur)
    return [fn(i / SR, i / max(1, n - 1)) for i in range(n)]


def env_ad(t: float, a: float, d: float) -> float:
    if t < a:
        return t / max(1e-5, a)
    return math.exp(-(t - a) / max(1e-5, d))


def main():
    rng = random.Random(42)
    lp = {'v': 0.0}

    def smooth_noise(alpha: float) -> float:
        lp['v'] += alpha * ((rng.random() * 2 - 1) - lp['v'])
        return lp['v']

    # 1. pop-float: crisp bubbly pop + shimmering upward glide
    write_wav(OUT_DIR / 'pop-float.wav', synth(0.55, lambda t, k: (
        math.sin(2 * math.pi * (340 + 520 * (1 - math.exp(-t * 14))) * t) * env_ad(t, 0.006, 0.09) * 0.75
        + math.sin(2 * math.pi * (620 + 780 * k) * t) * env_ad(t, 0.04, 0.22) * 0.35
    )))

    # 2. whoosh-up: rising filtered noise sweep
    lp['v'] = 0.0
    write_wav(OUT_DIR / 'whoosh-up.wav', synth(0.7, lambda t, k: (
        smooth_noise(0.03 + 0.32 * k) * math.sin(math.pi * k) * 0.9
        + math.sin(2 * math.pi * (160 + 480 * k * k) * t) * math.sin(math.pi * k) * 0.14
    )))

    # 3. clunk: soft roof tile metallic knock
    write_wav(OUT_DIR / 'clunk.wav', synth(0.28, lambda t, k: (
        (math.sin(2 * math.pi * 150 * t) + 0.5 * math.sin(2 * math.pi * 290 * t)) * env_ad(t, 0.003, 0.055)
        + smooth_noise(0.35) * env_ad(t, 0.002, 0.025) * 0.45
    )))

    # 4. boing: bouncy spring pitch wobble
    write_wav(OUT_DIR / 'boing.wav', synth(0.55, lambda t, k: (
        math.sin(2 * math.pi * (240 + 180 * math.sin(t * 28) * math.exp(-t * 4.5) + 120 * k) * t)
        * env_ad(t, 0.005, 0.19)
    )))

    # 5. whip-whoosh: fast directional camera whip
    lp['v'] = 0.0
    write_wav(OUT_DIR / 'whip-whoosh.wav', synth(0.36, lambda t, k: (
        smooth_noise(0.08 + 0.45 * math.sin(math.pi * k)) * (math.sin(math.pi * k) ** 1.4)
    )))

    # 6. ding: bright bell chime
    write_wav(OUT_DIR / 'ding.wav', synth(0.65, lambda t, k: (
        (math.sin(2 * math.pi * 1046.5 * t) * 0.65
         + math.sin(2 * math.pi * 2093.0 * t) * 0.25
         + math.sin(2 * math.pi * 3139.5 * t) * 0.12) * env_ad(t, 0.003, 0.22)
    )))

    # 7. paper-flutter: airy rapid fluttering pulses
    lp['v'] = 0.0
    write_wav(OUT_DIR / 'paper-flutter.wav', synth(0.85, lambda t, k: (
        smooth_noise(0.45) * (0.45 + 0.55 * abs(math.sin(t * 38))) * math.sin(math.pi * k)
    )))

    # 8. bus-horn: warm dual-tone cartoon horn
    def horn(t, k):
        env = 1.0 if (0.04 < t < 0.24 or 0.30 < t < 0.56) else 0.0
        fade = math.sin(math.pi * min(1.0, max(0.0, t / 0.62)))
        return (math.sin(2 * math.pi * 277.2 * t) + 0.85 * math.sin(2 * math.pi * 349.2 * t)
                + 0.2 * math.sin(2 * math.pi * 554.4 * t)) * env * (0.5 + 0.5 * fade) * 0.45
    write_wav(OUT_DIR / 'bus-horn.wav', synth(0.64, horn))

    # 9. notif-ping: triple playful message ping
    def notif(t, k):
        s = 0.0
        for st, freq in [(0.0, 880), (0.14, 1175), (0.28, 1320)]:
            if t >= st:
                a = t - st
                s += math.sin(2 * math.pi * freq * a) * env_ad(a, 0.003, 0.09)
        return s * 0.5
    write_wav(OUT_DIR / 'notif-ping.wav', synth(0.65, notif))

    # 10. low-rumble: deep rising anti-gravity rumble
    lp['v'] = 0.0
    write_wav(OUT_DIR / 'low-rumble.wav', synth(1.6, lambda t, k: (
        (math.sin(2 * math.pi * (48 + 26 * k) * t) * 0.55
         + smooth_noise(0.045) * 0.85) * math.sin(math.pi * k)
    )))

    # 11. jump-whoosh: snappy upward hop sweep
    lp['v'] = 0.0
    write_wav(OUT_DIR / 'jump-whoosh.wav', synth(0.4, lambda t, k: (
        math.sin(2 * math.pi * (210 + 520 * (k ** 0.7)) * t) * math.sin(math.pi * k) * 0.4
        + smooth_noise(0.18) * math.sin(math.pi * k) * 0.55
    )))

    # 12. idea-chime: bright ascending arpeggio sparkle
    def idea(t, k):
        s = 0.0
        for st, freq in [(0.0, 659.25), (0.09, 880.0), (0.18, 1318.5)]:
            if t >= st:
                a = t - st
                s += math.sin(2 * math.pi * freq * a) * env_ad(a, 0.004, 0.24)
        return s * 0.42
    write_wav(OUT_DIR / 'idea-chime.wav', synth(0.85, idea))

    # 13. megaphone-beep: crisp PA feedback chirp
    write_wav(OUT_DIR / 'megaphone-beep.wav', synth(0.32, lambda t, k: (
        (math.sin(2 * math.pi * 1650 * t) + 0.35 * math.sin(2 * math.pi * 2480 * t))
        * (1.0 if t < 0.14 else math.exp(-(t - 0.14) / 0.05)) * 0.45
    )))

    # 14. record-scratch: playful vinyl stop sweep
    lp['v'] = 0.0
    write_wav(OUT_DIR / 'record-scratch.wav', synth(0.42, lambda t, k: (
        math.sin(2 * math.pi * (680 - 590 * k + 110 * math.sin(t * 72)) * t) * (1 - k) * 0.45
        + smooth_noise(0.38) * (1 - k) * 0.5
    )))

    # 15. thud-settle: heavy soft landing impact
    lp['v'] = 0.0
    write_wav(OUT_DIR / 'thud-settle.wav', synth(0.7, lambda t, k: (
        math.sin(2 * math.pi * (95 * math.exp(-t * 5.2) + 38) * t) * env_ad(t, 0.004, 0.18) * 0.85
        + smooth_noise(0.09) * env_ad(t, 0.004, 0.14) * 0.5
    )))

    # 16. cheer: warm major chord + airy crowd swell
    lp['v'] = 0.0
    write_wav(OUT_DIR / 'cheer.wav', synth(1.2, lambda t, k: (
        (math.sin(2 * math.pi * 523.25 * t)
         + math.sin(2 * math.pi * 659.25 * t)
         + math.sin(2 * math.pi * 783.99 * t)
         + math.sin(2 * math.pi * 1046.5 * t) * 0.5) * 0.18 * math.sin(math.pi * k)
        + smooth_noise(0.22) * (0.45 + 0.15 * math.sin(t * 18)) * math.sin(math.pi * k) * 0.65
    )))

    files = sorted(OUT_DIR.glob('*.wav'))
    print(f'generated {len(files)} SFX files in {OUT_DIR}')


if __name__ == '__main__':
    main()
