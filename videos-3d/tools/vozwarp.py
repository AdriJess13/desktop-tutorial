"""Long voiced version of a finished style, without touching its animation: each spoken line is matched to one stretch
of the film, and that stretch is slowed down to last as long as the line. Writes voz/<name>.wav and styles/<base>-voz.js.
python3 tools/vozwarp.py <name> <base style> a0 b0 a1 b1 ...   (one style-time stretch [a, b] per line of voz/<name>.txt)"""
import json, os, subprocess, sys, wave
import numpy as np
name, base, cuts = sys.argv[1], sys.argv[2], [float(x) for x in sys.argv[3:]]
here = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
lines = [l.strip() for l in open(os.path.join(here, 'voz', name + '.txt'), encoding='utf-8') if l.strip()]
segs = list(zip(cuts[0::2], cuts[1::2])); assert len(segs) == len(lines)
SR, GAP = 22050, 0.45
clips = []
for i, line in enumerate(lines):
    tmp = os.path.join(here, 'voz', f'.{name}_{i}.wav')
    subprocess.run([sys.executable, '-m', 'piper', '-m', os.environ['PIPER_VOICE'], '-f', tmp, '--length-scale', '0.92'], input=line.encode(), check=True, capture_output=True)
    with wave.open(tmp) as w: d = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
    os.remove(tmp); v = np.nonzero(np.abs(d) > 0.01)[0]; clips.append(d[max(0, v[0] - 300): v[-1] + 1500])
starts, t = [], 0.35
for c in clips: starts.append(round(t, 2)); t += len(c) / SR + GAP
end = round(starts[-1] + len(clips[-1]) / SR + 1.2, 2)
# warp keys [video time, style time]: each stretch begins a little before its line
keys = [[0, segs[0][0]]] + [[round(starts[i] - 0.2, 2), segs[i][0]] for i in range(1, len(segs))] + [[end, segs[-1][1]]]
out = np.zeros(int(end * SR) + SR, np.float32)
for s, c in zip(starts, clips): a = int(s * SR); out[a:a + len(c)] += c
with wave.open(os.path.join(here, 'voz', name + '.wav'), 'w') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(out[:int(end * SR)], -1, 1) * 32767).astype(np.int16).tobytes())
open(os.path.join(here, 'styles', base + '-voz.js'), 'w').write(
    '// Long voiced version of ' + base + ': the film is slowed down stretch by stretch to follow the voice (see tools/vozwarp.py).\n'
    'window.VOZWRAP = ' + json.dumps({'base': base, 'duration': end, 'voice': {'file': f'voz/{name}.wav', 'lines': starts}, 'warp': keys}) + ';\n')
print(name, 'duration', end, 'lines', starts, 'warp', keys)
