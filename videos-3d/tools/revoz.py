"""Re-voices a finished long film without re-rendering its picture: each line of voz/<name>.txt is spoken again
(tools/tts.py) at the start time the film already uses, sped up a little only if it would run into the next line.
python3 tools/revoz.py <name> <film duration> <start1> <start2> ...   -> voz/<name>.wav"""
import os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from tts import speak, write
name, D, starts = sys.argv[1], float(sys.argv[2]), [float(x) for x in sys.argv[3:]]
here = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'voz')
lines = [l.strip() for l in open(os.path.join(here, name + '.txt'), encoding='utf-8') if l.strip()]
assert len(lines) == len(starts), (len(lines), len(starts))
clips, sr = [], None
for i, (line, t0) in enumerate(zip(lines, starts)):
    room = (starts[i + 1] - 0.12 if i + 1 < len(starts) else D - 0.35) - t0
    speed = 1.0
    for _ in range(4):
        c, sr = speak(line, speed)
        if len(c) / sr <= room: break
        speed = min(1.45, speed * len(c) / sr / room * 1.02)
    print(f'line {i + 1}: {t0:.2f} +{len(c) / sr:.2f}s (room {room:.2f}, speed {speed:.2f})')
    clips.append(c)
out = np.zeros(int(D * sr) + sr, np.float32)
for t0, c in zip(starts, clips): a = int(t0 * sr); out[a:a + len(c)] += c[:len(out) - a]
write(os.path.join(here, name + '.wav'), out[:int(D * sr)], sr)
