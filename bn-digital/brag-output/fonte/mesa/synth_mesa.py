# Trilha original dos vídeos "mesa" da BN Digital (110 BPM, Lá maior). Sem samples de terceiros.
# uso: python3 synth_mesa.py config.json  (gera trilha.wav na pasta atual)
import sys, json, numpy as np, wave
cfg = json.load(open(sys.argv[1]))
SR = 44100; DUR = cfg["dur"]; N = int(SR * DUR); BPM = 110; BEAT = 60 / BPM
OUTRO = cfg["outro"]; BODY = cfg["body"]      # BODY: quando entram kick/hat/baixo
L = np.zeros(N); R = np.zeros(N); rng = np.random.default_rng(7)
def note(f): return 440.0 * 2 ** ((f - 69) / 12)
def env(n, a, d, s, r, hold):
    e = np.zeros(n); ia, idd, ih, ir = int(a*SR), int(d*SR), int(hold*SR), int(r*SR)
    e[:ia] = np.linspace(0, 1, ia, endpoint=False); e[ia:ia+idd] = np.linspace(1, s, idd, endpoint=False); e[ia+idd:ih] = s
    end = min(n, ih + ir); e[ih:end] = s * np.linspace(1, 0, end - ih); return e
def onepole(x, fc):
    a = np.exp(-2 * np.pi * fc / SR); y = np.zeros_like(x); acc = 0.0
    for i in range(len(x)): acc = (1 - a) * x[i] + a * acc; y[i] = acc
    return y
def add(sig, start, gain=1.0, pan=0.0):
    i = int(start * SR); j = min(N, i + len(sig)); s = sig[: j - i] * gain
    L[i:j] += s * np.sqrt((1 - pan) / 2); R[i:j] += s * np.sqrt((1 + pan) / 2)
chords = [[57, 61, 64, 69], [54, 57, 61, 66], [50, 54, 57, 62], [52, 56, 59, 64]]
seg = BEAT * 8; k = 0; start = 0.0
while start < OUTRO:
    dur = min(seg, OUTRO - start) + 0.3; n = int(dur * SR); tt = np.arange(n) / SR; sig = np.zeros(n)
    for m in chords[k % 4]:
        for det in (-0.08, 0.08): sig += 2 * ((tt * note(m) * 2 ** (det / 12)) % 1) - 1
    sig = onepole(onepole(sig, 900), 1400) * env(n, 0.35, 0.5, 0.8, 0.4, dur - 0.4); add(sig, start, 0.035); k += 1; start += seg
n = int(4.0 * SR); tt = np.arange(n) / SR; sig = np.zeros(n)
for m in [45, 57, 64, 69, 73, 76]: sig += np.sin(2*np.pi*note(m)*tt) + 0.3*np.sin(4*np.pi*note(m)*tt)
add(sig * np.exp(-tt * 0.9) * np.minimum(1, tt / 0.02), OUTRO, 0.06)
def kick():
    n = int(0.35 * SR); tt = np.arange(n) / SR; f = 50 + 70 * np.exp(-tt * 30); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 9)
def hat():
    n = int(0.06 * SR); x = rng.standard_normal(n); x = x - onepole(x, 6000); return x * np.exp(-np.arange(n) / SR * 60)
b = BODY
while b < OUTRO - 0.2: add(kick(), b, 0.45); add(hat(), b + BEAT / 2, 0.05, 0.3); b += BEAT
roots = [33, 30, 26, 28]; start = BODY
while start < OUTRO - 0.2:
    m = roots[int(start // seg) % 4]; n = int(BEAT * 0.9 * SR); tt = np.arange(n) / SR
    add(np.sin(2*np.pi*note(m+12)*tt) * env(n, 0.01, 0.1, 0.6, 0.08, BEAT*0.8), start, 0.12); start += BEAT
def pluck(m, d=0.6):
    n = int(d * SR); tt = np.arange(n) / SR; f = note(m)
    return (np.sin(2*np.pi*f*tt) + 0.4*np.sin(4*np.pi*f*tt) + 0.15*np.sin(6*np.pi*f*tt)) * np.exp(-tt * 7) * np.minimum(1, tt / 0.004)
def whoosh(d=0.5):
    n = int(d * SR); x = rng.standard_normal(n); tt = np.arange(n) / SR
    return (onepole(x, 1800) - onepole(x, 300)) * np.sin(np.pi * tt / d) ** 2
for c in cfg["cortes"]: add(whoosh(), c - 0.32, 0.18)
for tm, m, d, g, p in cfg["plucks"]: add(pluck(m, d), tm, g, p)
mix = np.stack([L, R], 1); fade = np.ones(N); fs = int((DUR - 1.2) * SR); fade[fs:] = np.linspace(1, 0, N - fs) ** 1.5
mix *= fade[:, None]; mix = np.tanh(mix * 1.6) / np.tanh(1.6); mix *= 0.85 / np.max(np.abs(mix))
with wave.open("trilha.wav", "wb") as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype("<i2").tobytes())
print("ok", mix.shape)
