"""Builds a film's voiceover track: one spoken line per row of voz/<name>.txt, each placed at its start time.
python3 tools/voz.py <name> <start1> <start2> ...   (needs PIPER_VOICE = path to the .onnx voice)"""
import os, subprocess, sys, wave
import numpy as np
name, starts = sys.argv[1], [float(x) for x in sys.argv[2:]]
here = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'voz')
lines = [l.strip() for l in open(os.path.join(here, name + '.txt'), encoding='utf-8') if l.strip()]
assert len(lines) == len(starts), (len(lines), len(starts))
SR = 22050
out = np.zeros(int((starts[-1] + 12) * SR), np.float32)
end = 0
for i, (line, t0) in enumerate(zip(lines, starts)):
    tmp = os.path.join(here, f'.{name}_{i}.wav')
    subprocess.run([sys.executable, '-m', 'piper', '-m', os.environ['PIPER_VOICE'], '-f', tmp, '--length-scale', '0.92'], input=line.encode(), check=True, capture_output=True)
    with wave.open(tmp) as w:
        d = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
    os.remove(tmp)
    v = np.nonzero(np.abs(d) > 0.01)[0]
    d = d[max(0, v[0] - 300): v[-1] + 1500]
    a = int(t0 * SR)
    if a < end: print(f'line {i + 1} overlaps the previous one by {(end - a) / SR:.2f}s')
    out[a:a + len(d)] += d; end = a + len(d)
    print(f'line {i + 1}: {t0:.2f} -> {end / SR:.2f}')
out = out[:end + SR // 2]
with wave.open(os.path.join(here, name + '.wav'), 'w') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(out, -1, 1) * 32767).astype(np.int16).tobytes())
