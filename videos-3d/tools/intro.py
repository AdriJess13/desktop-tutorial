"""Puts a short "¿Sabías que...?" opening in front of a finished film.
python3 tools/intro.py <film.mp4> <out.mp4> "<spoken question>" "<line 2 of the title>"   (needs PIPER_VOICE)
The opening is the film's first picture, softened and slowly pushed in, with a big title that pops in, the spoken
question, and a whoosh into the film. Then the film plays as it is."""
import os, subprocess, sys, tempfile, wave
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

film, out, said, line2 = sys.argv[1:5]
W, H, FPS = 1080, 1920, 30
FONT = '/usr/share/fonts/opentype/inter/InterDisplay-Black.otf'
tmp = tempfile.mkdtemp()

# the spoken question
subprocess.run([sys.executable, '-m', 'piper', '-m', os.environ['PIPER_VOICE'], '-f', f'{tmp}/q.wav', '--length-scale', '0.92'], input=said.encode(), check=True, capture_output=True)
with wave.open(f'{tmp}/q.wav') as w:
    sr = w.getframerate(); v = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
nz = np.nonzero(np.abs(v) > 0.01)[0]; v = v[max(0, nz[0] - 300): nz[-1] + 1500]
D = round(0.25 + len(v) / sr + 0.55, 2)

# the picture: the film's first good frame, blurred and darkened, slowly pushed in, title popping in line by line
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', '0.6', '-i', film, '-frames:v', '1', f'{tmp}/f.png'], check=True)
base = Image.open(f'{tmp}/f.png').convert('RGB').resize((W, H)).filter(ImageFilter.GaussianBlur(14))
base = Image.blend(base, Image.new('RGB', (W, H), (10, 12, 30)), 0.45)
f1, f2 = ImageFont.truetype(FONT, 150), ImageFont.truetype(FONT, 84)
def wrap(text, font, maxw):
    words, lines, cur = text.split(), [], ''
    for wd in words:
        t = (cur + ' ' + wd).strip()
        if font.getlength(t) > maxw and cur: lines.append(cur); cur = wd
        else: cur = t
    return lines + [cur]
title, sub = wrap('¿Sabías que...?', f1, 960), wrap(line2, f2, 940)
def pop(u):  # 0 -> 1 with a small overshoot
    if u <= 0: return 0
    if u >= 1: return 1
    return 1 + 2.7 * (u - 1) ** 3 + 1.7 * (u - 1) ** 2
# sound (the encoder reads it as its second input): the question, a soft rising swell and a whoosh into the film
n = int(D * sr); a = np.zeros(n, np.float32); s0 = int(0.25 * sr); a[s0:s0 + len(v)] += v[:n - s0]
t = np.arange(n) / sr; rng = np.random.default_rng(3)
swell = np.sin(2 * np.pi * (330 + 220 * t / D) * t) * 0.05 * np.minimum(1, t / 0.4) * np.exp(-((t - D) / 0.9) ** 2 * 0.5)
noise = np.convolve(rng.standard_normal(n), np.ones(40) / 40, 'same') * 0.35 * np.exp(-((t - (D - 0.15)) / 0.18) ** 2)
a += swell + noise
with wave.open(f'{tmp}/a.wav', 'w') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes((np.clip(a, -1, 1) * 32767).astype(np.int16).tobytes())
enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                        '-i', f'{tmp}/a.wav', '-c:v', 'libx264', '-crf', '18', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-shortest', f'{tmp}/intro.mp4'], stdin=subprocess.PIPE)
frames = int(D * FPS)
for i in range(frames):
    tt = i / FPS
    z = 1 + 0.06 * tt / D
    im = base.resize((int(W * z), int(H * z))).crop((int(W * (z - 1) / 2), int(H * (z - 1) / 2), int(W * (z - 1) / 2) + W, int(H * (z - 1) / 2) + H))
    layer = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(layer)
    y = 640
    for k, ln in enumerate(title):
        s = pop((tt - 0.05 - 0.08 * k) / 0.35)
        if s > 0:
            g = Image.new('RGBA', (W, 220), (0, 0, 0, 0)); gd = ImageDraw.Draw(g)
            gd.text((W / 2, 110), ln, font=f1, fill=(255, 214, 0), anchor='mm', stroke_width=10, stroke_fill=(20, 20, 40))
            g = g.resize((max(1, int(W * s)), max(1, int(220 * s))))
            layer.alpha_composite(g, (int((W - g.width) / 2), int(y + 110 - g.height / 2)))
        y += 170
    y += 120
    for k, ln in enumerate(sub):
        u = min(1, max(0, (tt - 0.45 - 0.12 * k) / 0.3))
        if u > 0: d.text((W / 2, y + 40 * (1 - u)), ln, font=f2, fill=(255, 255, 255, int(255 * u)), anchor='mm', stroke_width=6, stroke_fill=(20, 20, 40, int(255 * u)))
        y += 108
    fade = min(1, max(0, (tt - (D - 0.2)) / 0.2))
    im = Image.alpha_composite(im.convert('RGBA'), layer).convert('RGB')
    if fade > 0: im = Image.blend(im, Image.new('RGB', (W, H), (255, 255, 255)), 0.6 * fade)
    enc.stdin.write(im.tobytes())
enc.stdin.close(); enc.wait()

# join: re-encode both so the cut is clean, sound levelled to about -15 LUFS
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{tmp}/intro.mp4', '-i', film, '-filter_complex',
                '[0:v]fps=30,format=yuv420p[v0];[1:v]fps=30,format=yuv420p[v1];[0:a]aresample=48000,aformat=channel_layouts=stereo,loudnorm=I=-15:TP=-1.5[a0];[1:a]aresample=48000,aformat=channel_layouts=stereo[a1];[v0][a0][v1][a1]concat=n=2:v=1:a=1[v][a]',
                '-map', '[v]', '-map', '[a]', '-c:v', 'libx264', '-preset', 'slow', '-crf', '21', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', out], check=True)
print('intro', D, 's ->', out)
