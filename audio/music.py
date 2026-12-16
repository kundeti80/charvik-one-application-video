import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
from scipy.io import wavfile

SR = 44100
DUR = 44.0
N = int(SR * DUR)
rng = np.random.default_rng(7)
L = np.zeros(N); R = np.zeros(N)

T0 = 7.35            # reveal hit
TF = 36.2            # final hit
BAR = (TF - T0) / 14
BEAT = BAR / 4

def idx(t): return int(t * SR)

def saw(f, n, harm=None):
    t = np.arange(n) / SR
    out = np.zeros(n)
    hmax = harm or max(1, int(12000 / f))
    for k in range(1, hmax + 1):
        out += np.sin(2 * np.pi * f * k * t + rng.uniform(0, 6.28)) / k
    return out * 0.6

def lp(x, fc, order=2):
    sos = butter(order, min(fc, SR / 2 - 100) / (SR / 2), 'low', output='sos')
    return sosfilt(sos, x)

def hp(x, fc, order=2):
    sos = butter(order, fc / (SR / 2), 'high', output='sos')
    return sosfilt(sos, x)

def env(n, a, r, sustain=True):
    e = np.ones(n)
    na = max(1, int(a * SR)); nr = max(1, int(r * SR))
    e[:na] = np.linspace(0, 1, na)
    if nr < n: e[-nr:] *= np.linspace(1, 0, nr)
    return e

def add(sig, t, gl=1.0, gr=1.0):
    i = idx(t); j = min(N, i + len(sig))
    if j <= i: return
    L[i:j] += sig[:j - i] * gl; R[i:j] += sig[:j - i] * gr

# chord roots (Dm, Bb, F, C) — notes in Hz
CH = [
    (73.42, [293.66, 349.23, 440.00]),   # Dm
    (58.27, [233.08, 293.66, 349.23]),   # Bb
    (87.31, [261.63, 349.23, 440.00]),   # F
    (65.41, [261.63, 329.63, 392.00]),   # C
]

def chord_at(t):
    b = int(np.floor((t - T0) / BAR)) % 4
    return CH[b]

# ---------- intro drone (0 -> T0) ----------
n = idx(T0 + 0.5)
d = saw(36.71, n, 40) + saw(36.9, n, 40) + saw(73.42, n, 30) * 0.5
d = lp(d, 400) * env(n, 2.0, 0.6) * 0.18
add(d, 0.0)

# ---------- sub/trailer hit ----------
def hit(t, size=1.0):
    n = int(5.0 * SR); tt = np.arange(n) / SR
    f = 30 + 90 * np.exp(-tt * 18)
    ph = 2 * np.pi * np.cumsum(f) / SR
    sub = np.sin(ph) * np.exp(-tt * 1.1)
    noise = lp(rng.standard_normal(n), 2500) * np.exp(-tt * 6) * 0.5
    br = (saw(36.71, n, 60) + saw(37.1, n, 60) + saw(73.42, n, 50) * 0.7)
    br = lp(br, 900) * np.exp(-tt * 0.9) * 0.6
    s = (sub * 0.9 + noise + br) * size
    add(s * 0.55, t - 0.01)

hit(0.05, 0.55)
hit(T0, 1.0)
hit(TF, 1.15)

# ---------- risers ----------
def riser(t_end, length):
    n = int(length * SR); tt = np.arange(n) / SR
    out = np.zeros(n)
    noise = rng.standard_normal(n)
    chunks = 40
    for c in range(chunks):
        a = c * n // chunks; b = (c + 1) * n // chunks
        fc = 300 * (40 ** (c / chunks))
        out[a:b] = lp(noise[a - 2000 if a > 2000 else 0:b], fc)[-(b - a):]
    f = 200 * (8 ** (tt / length))
    tone = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.25
    e = (tt / length) ** 2.2
    add((out * 0.35 + tone) * e * 0.5, t_end - length)

riser(T0, 2.6)
riser(TF, 3.0)

# ---------- pads ----------
t = T0
while t < DUR:
    root, notes = chord_at(t + 0.01)
    n = int(BAR * SR) + int(0.6 * SR)
    p = np.zeros(n)
    for f in notes:
        p += saw(f, n, 25) + saw(f * 1.004, n, 25)
    p = lp(p, 1800 if t > 15 else 1100) * env(n, 0.35, 0.6) * 0.045
    if t >= TF + BAR * 2:
        break
    add(p, t, 0.9, 1.1)
    t += BAR

# final sustained chord (Dm add9) to the end
n = idx(DUR - TF)
p = np.zeros(n)
for f in [146.83, 220.0, 293.66, 329.63, 349.23, 440.0]:
    p += saw(f, n, 20) + saw(f * 1.005, n, 20)
p = lp(p, 1500) * env(n, 0.1, 4.0) * 0.04
add(p, TF)

# ---------- bass pulse (8ths) from T0 to TF ----------
t = T0; k = 0
while t < TF - 0.01:
    root, _ = chord_at(t + 0.01)
    n = int(BEAT / 2 * SR * 0.95)
    s = saw(root, n, 20) + np.sin(2 * np.pi * root / 2 * np.arange(n) / SR) * 0.8
    fc = 500 if t < 15.5 else 900
    s = lp(s, fc) * env(n, 0.005, 0.06) * (0.20 if t > 15.5 else 0.14)
    add(s, t)
    t += BEAT / 2; k += 1

# ---------- arpeggio (16ths) from 2.0s ----------
t = 2.0 - (T0 - 2.0) % (BEAT / 4) ; step = 0
while t < TF - 0.05:
    if t < 0: t += BEAT / 4; continue
    root, notes = chord_at(max(t, T0) + 0.01) if t >= T0 else CH[0]
    seq = [notes[0], notes[1], notes[2], notes[0] * 2, notes[2], notes[1]]
    f = seq[step % len(seq)] * 2
    n = int(BEAT / 4 * SR * 0.9)
    s = saw(f, n, 10)
    prog = min(1, max(0, (t - 2) / (TF - 2)))
    s = lp(s, 800 + 5000 * prog) * env(n, 0.003, 0.08) * (0.035 + 0.03 * prog)
    pan = 0.5 + 0.35 * np.sin(step * 0.7)
    add(s, t, 1 - pan + 0.3, pan + 0.3)
    t += BEAT / 4; step += 1

# ---------- drums ----------
def kick(t, g=1.0):
    n = int(0.45 * SR); tt = np.arange(n) / SR
    f = 45 + 110 * np.exp(-tt * 30)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 7)
    s += lp(rng.standard_normal(n), 4000) * np.exp(-tt * 120) * 0.3
    add(s * 0.5 * g, t)

def snare(t, g=1.0):
    n = int(0.35 * SR); tt = np.arange(n) / SR
    nz = hp(rng.standard_normal(n), 1200) * np.exp(-tt * 14)
    tone = np.sin(2 * np.pi * 190 * tt) * np.exp(-tt * 25)
    s = nz * 0.35 + tone * 0.3
    # tiny room
    ir = rng.standard_normal(int(0.4 * SR)) * np.exp(-np.arange(int(0.4 * SR)) / SR * 9) * 0.03
    s = fftconvolve(s, ir)[:n * 2] + np.pad(s, (0, n))
    add(s * 0.5 * g, t, 0.95, 1.05)

def hat(t, g=1.0, open_=False):
    n = int((0.25 if open_ else 0.06) * SR); tt = np.arange(n) / SR
    s = hp(rng.standard_normal(n), 7000) * np.exp(-tt * (12 if open_ else 70))
    add(s * 0.12 * g, t, 1.1, 0.9)

DRUM_IN = T0 + 4 * BAR
BREAK_START = T0 + 11 * BAR          # breath before "unified" section
BREAK_END = T0 + 11.5 * BAR
DROP = TF - BAR / 2
t = T0; b = 0
while t < DROP - 0.01:
    beat_in_bar = b % 4
    if t >= DRUM_IN and not (BREAK_START <= t < BREAK_END):
        kick(t)
        if beat_in_bar in (1, 3): snare(t)
        hat(t + BEAT / 2, 1.0, open_=(beat_in_bar == 3))
        hat(t + BEAT / 4, 0.5); hat(t + 3 * BEAT / 4, 0.5)
    elif t < DRUM_IN and t >= T0:
        if beat_in_bar == 0: kick(t, 0.7)
        hat(t + BEAT / 2, 0.6)
    t += BEAT; b += 1
# snare roll into final hit
for i in range(16):
    tt = DROP - BAR / 2 + i * (BAR / 2) / 16
    if tt > BREAK_END: snare(tt, 0.25 + 0.6 * i / 16)

# ---------- master ----------
mix = np.stack([L, R], 1)
# simple stereo reverb send
ir_n = int(2.2 * SR)
irL = rng.standard_normal(ir_n) * np.exp(-np.arange(ir_n) / SR * 2.6)
irR = rng.standard_normal(ir_n) * np.exp(-np.arange(ir_n) / SR * 2.6)
wetL = fftconvolve(lp(L, 5000), irL)[:N] * 0.012
wetR = fftconvolve(lp(R, 5000), irR)[:N] * 0.012
mix[:, 0] += wetL; mix[:, 1] += wetR
# fade end
fe = int(3.0 * SR); mix[-fe:] *= np.linspace(1, 0, fe)[:, None] ** 1.5
mix = np.tanh(mix * 1.4) / np.tanh(1.4)
mix /= np.max(np.abs(mix)) * 1.12
wavfile.write("music.wav", SR, (mix * 32767).astype(np.int16))
print("ok", BAR, BEAT)
