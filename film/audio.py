# 配樂和音效：沿用遊戲的都節音階和音效配方，全部用程式合成；發音用遊戲的語音檔
import json, subprocess, wave
import numpy as np
SR = 44100; TAU = 2 * np.pi; BEAT = 2.3 / 8
SCALE = [293.7, 311.1, 392, 440, 466.2, 587.3, 622.3]
TUNE = [0, -1, 2, -1, 3, 4, 3, -1, 2, -1, 1, 0, -1, -1, 0, -1, 3, -1, 5, -1, 4, 3, 2, -1, 3, -1, 1, -1, 0, -1, -1, -1]
rng = np.random.default_rng(7)
span = lambda d: np.arange(int(round(d * SR))) / SR

def tone(f, d, g, kind='triangle', to=None):
    t = span(d + .02); k = np.minimum(t / d, 1)
    ph = np.cumsum(f * (to / f) ** k if to else np.full(len(t), f)) / SR
    x = {'sine': np.sin(TAU * ph), 'triangle': 2 / np.pi * np.arcsin(np.sin(TAU * ph)), 'square': np.tanh(3 * np.sin(TAU * ph)), 'sawtooth': sum(np.sin(TAU * ph * n) / n for n in range(1, 9)) * .6}[kind]
    return x * g * np.minimum(t / .008, 1) * (1e-4 / g) ** k
FX = {
    'tap': [(0, tone(660, .06, .1))], 'good': [(0, tone(660, .12, .2)), (.08, tone(990, .2, .2))], 'hit': [(0, tone(180, .18, .5, 'square', 50))],
    'crit': [(0, tone(260, .22, .5, 'square', 50)), (0, tone(1320, .25, .15))], 'block': [(0, tone(880, .15, .2, 'sine')), (.04, tone(1174, .25, .2, 'sine'))],
    'slash': [(0, tone(1800, .12, .12, 'sawtooth', 300)), (.03, tone(160, .15, .4, 'square', 60))],
    'magic': [(i * .05, tone(600 + i * 260, .25, .12, 'sine', 1200 + i * 300)) for i in range(4)],
    'heal': [(i * .07, tone(f, .4, .12, 'sine')) for i, f in enumerate((523, 659, 784, 1046))],
    'boom': [(0, tone(120, .6, .7, 'sawtooth', 30)), (0, tone(70, .7, .6, 'square', 28))], 'hurt': [(0, tone(140, .28, .5, 'sawtooth', 60))],
    'win': [(i * .13, tone(SCALE[n] * 2, .4, .2)) for i, n in enumerate((0, 2, 3, 5))]}

def koto(f, d=1.6):
    t = span(d); return sum(np.sin(TAU * f * n * (1 + .0004 * n * n) * t) * np.exp(-(2 + 1.7 * n) * t) / n ** 1.2 for n in range(1, 8)) * np.minimum(t / .003, 1)
def taiko(f=72, d=.7):
    t = span(d); return np.sin(TAU * (f * t + 1.6 * (1 - np.exp(-28 * t)))) * np.exp(-6.5 * t) + rng.standard_normal(len(t)) * np.exp(-90 * t) * .35
def shaker():
    t = span(.07); x = rng.standard_normal(len(t)); return np.diff(x, prepend=0) * np.exp(-60 * t) * .5
def pad(fs, d):
    t = span(d); return sum(np.sin(TAU * f * t + np.sin(TAU * .2 * t + i)) + np.sin(TAU * f * 1.005 * t) for i, f in enumerate(fs)) * np.minimum(np.minimum(t / 1.2, (d - t) / .8), 1).clip(0) / len(fs)
def clip(name):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', f'../voice/{name}.mp3', '-f', 's16le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, '<i2') / 32768

class Mix:
    def __init__(s, dur): s.n = int(round(dur * SR)); s.x = np.zeros((2, s.n))
    def put(s, x, t, g=1, pan=.5):
        i = int(round(t * SR)); n = min(len(x), s.n - i)
        if i >= 0 and n > 0: s.x[0, i:i + n] += x[:n] * g * (1 - pan) * 2; s.x[1, i:i + n] += x[:n] * g * pan * 2
    def drive(s, t0, t1, g=1): # 太鼓和琴的主旋律
        for k in range(int((t1 - t0) / BEAT + 1e-6)):
            t, n = t0 + k * BEAT, TUNE[k % 32]
            if k % 8 in (0, 3, 6): s.put(taiko(66 if k % 8 == 0 else 84), t, (.34 if k % 8 == 0 else .2) * g)
            s.put(shaker(), t, .07 * g, .65); s.put(shaker(), t + BEAT / 2, .04 * g, .35)
            if n >= 0: s.put(koto(SCALE[n]), t, .15 * g, .38); s.put(koto(SCALE[n] * 2, .9), t, .045 * g, .6)
            if k % 8 == 0: s.put(koto(SCALE[0 if k % 16 == 0 else 2] / 2, 2.2), t, .17 * g)
    def cues(s, log):
        for t, kind, n in log:
            if kind == 'say': s.put(clip(n), t, 1)
            else:
                for d, x in FX[n]: s.put(x, t + d, .34)
    def save(s, name, tail):
        t = np.arange(s.n) / SR; x = s.x * np.clip((s.n / SR - t) / tail, 0, 1); x = np.tanh(x * 1.25); peak = np.abs(x).max()
        assert np.isfinite(peak) and peak > .05
        with wave.open(name, 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x.T / peak * .88 * 32767).astype('<i2').tobytes())

load = lambda n: json.load(open(f'build/{n}.json', encoding='utf-8'))
m = Mix(30.45); log = load('intro')
for i, n in enumerate([0, 2, 3, 5, 4, 3, 2, 3, 5, 6, 5, 3]): m.put(koto(SCALE[n], 2.2), .3 + i * .42, .16, .35 + i % 3 * .15)
m.put(pad([146.8, 220, 293.7], 6), 0, .07); m.put(pad([73.4, 77.8, 110], 5.4), 5.3, .16)
for i in range(7): m.put(taiko(52, 1), 5.9 + i * .66, .3)
m.drive(10.6, 21.15); m.drive(21.15, 24.95, .8)
for i in range(8): m.put(taiko(90), 24.05 + i * .125, .06 + i * .03)
m.put(pad([146.8, 220, 293.7, 440], 5.2), 25.05, .1); m.drive(25.65, 29.45, .7); m.cues(log); m.save('build/intro.wav', 1)

cuts = [(a, float(b), float(c)) for a, b, c in map(str.split, open('cuts.txt'))]
m = Mix(sum(c - b for _, b, c in cuts)); t = 0
for name, a, b in cuts:
    m.cues([(t + x - a, k, n) for x, k, n in load(name) if a - .02 <= x < b]); t += b - a
m.put(pad([73.4, 77.8, 110], 4.7), 0, .16); m.drive(4.5, t - 2, .62); m.put(pad([146.8, 220, 293.7, 440], 5), t - 5, .09); m.save('build/promo.wav', 1)
