"""Efeitos sonoros sintetizados (sem banco de sons): passo pesado, chiado do poste, latido, grilos,
toque de celular, susto e um "whoosh". Uso: python3 sfx/gerar_sfx.py public/sfx"""
import sys
import wave
import numpy as np

SR = 44100
out = sys.argv[1] if len(sys.argv) > 1 else "public/sfx"
rng = np.random.default_rng(7)


def save(name, x):
    x = np.asarray(x, dtype=np.float64)
    x = x / (np.max(np.abs(x)) + 1e-9) * 0.9
    with wave.open(f"{out}/{name}.wav", "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((x * 32767).astype(np.int16).tobytes())


def t(d):
    return np.arange(int(SR * d)) / SR


def lowpass(x, a):
    y = np.zeros_like(x)
    acc = 0.0
    for i, v in enumerate(x):
        acc += a * (v - acc)
        y[i] = acc
    return y


# passo pesado: batida grave + estalo de madeira/pedra
tt = t(1.2)
f = 55 * np.exp(-tt * 2.5) + 28
thump = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 5.5)
crack = lowpass(rng.standard_normal(len(tt)), 0.25) * np.exp(-tt * 30) * 0.6
save("passo", thump + crack)

# chiado elétrico do poste piscando
tt = t(0.32)
buzz = np.sign(np.sin(2 * np.pi * 120 * tt)) * 0.4 + rng.standard_normal(len(tt)) * 0.5
env = np.exp(-tt * 9) * (1 + 0.6 * (rng.random(len(tt)) > 0.97))
save("zap", lowpass(buzz * env, 0.5))

# latido: rajada com tom caindo
def latido(d=0.22):
    tt = t(d)
    f0 = 520 * np.exp(-tt * 4)
    ph = 2 * np.pi * np.cumsum(f0) / SR
    tone = sum(np.sin(k * ph) / k for k in range(1, 7))
    noise = lowpass(rng.standard_normal(len(tt)), 0.35)
    env = np.minimum(1, tt * 60) * np.exp(-tt * 14)
    return (tone * 0.7 + noise * 0.5) * env


seq = np.zeros(int(SR * 1.6))
for s in (0.0, 0.32, 0.95):
    b = latido()
    i = int(s * SR)
    seq[i:i + len(b)] += b
save("latido", seq)

# grilos (fundo da noite), 6 s em loop
tt = t(6.0)
gr = np.zeros_like(tt)
for f0, rate, ph in ((4300, 2.6, 0.0), (4700, 3.1, 1.3), (3900, 2.2, 2.1)):
    chirp = (np.sin(2 * np.pi * rate * tt + ph) > 0.55).astype(float)
    trill = (np.sin(2 * np.pi * 34 * tt) > 0).astype(float)
    gr += np.sin(2 * np.pi * f0 * tt) * lowpass(chirp * trill, 0.02)
save("grilos", gr)

# toque de celular: melodia simples repetida (3 s)
notes = [(659, 0.16), (784, 0.16), (988, 0.16), (784, 0.16), (659, 0.3), (0, 0.5)]
mel = []
for fr, d in notes:
    tt = t(d)
    env = np.minimum(1, tt * 200) * np.exp(-tt * 6)
    mel.append((np.sin(2 * np.pi * fr * tt) + 0.3 * np.sin(4 * np.pi * fr * tt)) * env if fr else np.zeros(len(tt)))
one = np.concatenate(mel)
save("toque", np.concatenate([one, one]))

# susto: cluster dissonante + ruído subindo e cortando
tt = t(1.8)
cl = sum(np.sin(2 * np.pi * f * tt + rng.random() * 6) for f in (110, 116.5, 155, 233, 247, 311, 466, 494))
cl *= np.minimum(1, tt * 40) * np.exp(-tt * 1.6)
hit = lowpass(rng.standard_normal(len(tt)), 0.6) * np.exp(-tt * 7)
save("susto", cl * 0.7 + hit)

# whoosh de corte
tt = t(0.6)
n = rng.standard_normal(len(tt))
env = np.sin(np.pi * np.clip(tt / 0.6, 0, 1)) ** 2
save("whoosh", lowpass(n, 0.08) * env)
print("ok")
