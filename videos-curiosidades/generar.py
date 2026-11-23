"""Genera vídeos verticales (1080x1920) para TikTok / Reels / Shorts a partir de historias.py.

Voz en off: Piper (offline, voz es_ES). Visual: fondo degradado animado, sticker de título,
emoji grande con animación, subtítulos palabra a palabra y barra de progreso. Música generada.

Uso: python3 generar.py [id-historia ...]   (sin argumentos genera todas)
"""
import math
import os
import subprocess
import sys
import wave
from multiprocessing import Pool

import numpy as np
from PIL import Image, ImageDraw, ImageFont

from historias import HISTORIAS

AQUI = os.path.dirname(os.path.abspath(__file__))
SALIDA = os.path.join(AQUI, "salida")
TMP = os.environ.get("VIDEO_TMP", os.path.join(AQUI, ".tmp"))
VOZ = os.environ.get("PIPER_VOICE", os.path.join(AQUI, "voces", "es.onnx"))

W, H, FPS = 1080, 1920, 30
SR = 22050
FONT_BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
FONT_EMOJI = "/usr/share/fonts/truetype/noto/NotoColorEmoji.ttf"
AMARILLO = (255, 214, 0)
PAUSA = 0.28  # silencio entre frases (s)


# ---------------------------------------------------------------- audio
def tts(texto, ruta):
    subprocess.run(
        [sys.executable, "-m", "piper", "-m", VOZ, "-f", ruta, "--length-scale", "0.9"],
        input=texto.encode("utf-8"), check=True, capture_output=True,
    )
    with wave.open(ruta) as w:
        datos = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768
        assert w.getframerate() == SR
    # recortar silencio inicial/final
    voz = np.nonzero(np.abs(datos) > 0.01)[0]
    if len(voz):
        datos = datos[max(0, voz[0] - 400): voz[-1] + 1200]
    return datos


def musica(dur):
    """Arpegio suave y alegre (Am - F - C - G) con pulso ligero."""
    n = int(round(dur * SR))
    out = np.zeros(n, dtype=np.float32)
    bpm = 112
    paso = 60 / bpm / 2  # corcheas
    acordes = [[57, 60, 64, 69], [53, 57, 60, 65], [48, 55, 60, 64], [55, 59, 62, 67]]
    nota_len = int(0.6 * SR)
    t = np.arange(nota_len) / SR
    env = np.exp(-t * 6)
    i = 0
    while i * paso < dur:
        acorde = acordes[(i // 8) % 4]
        midi = acorde[[0, 1, 2, 3, 2, 1, 3, 2][i % 8]] + 12
        f = 440 * 2 ** ((midi - 69) / 12)
        tono = (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(4 * np.pi * f * t)) * env
        a = int(i * paso * SR)
        b = min(n, a + nota_len)
        out[a:b] += tono[: b - a] * 0.5
        if i % 8 == 0:  # bajo
            fb = 440 * 2 ** ((acorde[0] - 12 - 69) / 12)
            lb = min(n - a, int(paso * 8 * SR))
            tb = np.arange(lb) / SR
            out[a:a + lb] += np.sin(2 * np.pi * fb * tb) * np.exp(-tb * 1.5) * 0.6
        if i % 2 == 0:  # pulso tipo bombo suave
            lk = min(n - a, int(0.15 * SR))
            tk = np.arange(lk) / SR
            out[a:a + lk] += np.sin(2 * np.pi * (60 + 80 * np.exp(-tk * 30)) * tk) * np.exp(-tk * 25) * 0.5
        i += 1
    out /= max(1e-6, np.abs(out).max())
    fade = int(1.5 * SR)
    out[-fade:] *= np.linspace(1, 0, fade)
    out[: int(0.3 * SR)] *= np.linspace(0, 1, int(0.3 * SR))
    return out * 0.09


def sfx_whoosh():
    n = int(0.32 * SR)
    t = np.arange(n) / SR
    ruido = np.random.default_rng(1).standard_normal(n).astype(np.float32)
    # filtro paso bajo simple que se abre (barrido)
    out = np.zeros(n, np.float32); y = 0.0
    for i in range(n):
        a = 0.02 + 0.25 * (i / n)
        y += a * (ruido[i] - y); out[i] = y
    env = np.sin(np.pi * t / t[-1]) ** 2
    return out / np.abs(out).max() * env * 0.22


def sfx_zap():
    n = int(0.45 * SR)
    t = np.arange(n) / SR
    rng = np.random.default_rng(2)
    crackle = rng.standard_normal(n) * (rng.random(n) < 0.25)
    zumbido = np.sign(np.sin(2 * np.pi * (900 - 700 * t / t[-1]) * t))
    out = (0.6 * crackle + 0.4 * zumbido) * np.exp(-t * 7)
    return (out / np.abs(out).max() * 0.35).astype(np.float32)


IMPACTO = {"⚡", "💥"}


# ---------------------------------------------------------------- tiempos
def tiempos_palabras(texto, ini, dur):
    """Reparte la duración de la frase entre palabras según su longitud (+ pausas por puntuación)."""
    palabras = texto.split()
    pesos = []
    for p in palabras:
        peso = len(p) + 2
        if p[-1] in ",.?!:;":
            peso += 4
        pesos.append(peso)
    total = sum(pesos)
    res, t = [], ini
    for p, w in zip(palabras, pesos):
        d = dur * w / total
        res.append((p, t, t + d))
        t += d
    return res


def agrupar(palabras, max_chars=16, max_pal=3):
    grupos, actual = [], []
    for item in palabras:
        txt = " ".join(x[0] for x in actual + [item])
        if actual and (len(txt) > max_chars or len(actual) >= max_pal):
            grupos.append(actual)
            actual = []
        actual.append(item)
        if item[0][-1] in ".?!":
            grupos.append(actual)
            actual = []
    if actual:
        grupos.append(actual)
    return grupos


# ---------------------------------------------------------------- gráficos
def hex2rgb(h):
    h = h.lstrip("#")
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def degradado(c1, c2):
    a, b = np.array(hex2rgb(c1), np.float32), np.array(hex2rgb(c2), np.float32)
    y = np.linspace(0, 1, H)[:, None, None]
    x = np.linspace(0, 1, W)[None, :, None]
    mezcla = np.clip(0.75 * y + 0.25 * x, 0, 1)
    img = a * (1 - mezcla) + b * mezcla
    return Image.fromarray(img.astype(np.uint8), "RGB")


def emoji_img(e, tam):
    f = ImageFont.truetype(FONT_EMOJI, 109)
    lienzo = Image.new("RGBA", (220, 160), (0, 0, 0, 0))
    ImageDraw.Draw(lienzo).text((10, 10), e, font=f, embedded_color=True)
    lienzo = lienzo.crop(lienzo.getbbox())
    r = tam / max(lienzo.size)
    return lienzo.resize((int(lienzo.width * r), int(lienzo.height * r)), Image.LANCZOS)


def envolver(texto, fuente, ancho, draw):
    lineas, actual = [], ""
    for p in texto.split():
        prueba = (actual + " " + p).strip()
        if draw.textlength(prueba, font=fuente) <= ancho:
            actual = prueba
        else:
            lineas.append(actual)
            actual = p
    lineas.append(actual)
    return lineas


def sticker_titulo(titulo):
    f = ImageFont.truetype(FONT_BOLD, 74)
    tmp = ImageDraw.Draw(Image.new("RGB", (10, 10)))
    lineas = envolver(titulo, f, 900, tmp)
    if len(lineas) == 2:  # equilibrar las dos líneas
        pal = titulo.split()
        mejor = min(range(1, len(pal)), key=lambda i: abs(tmp.textlength(" ".join(pal[:i]), font=f) - tmp.textlength(" ".join(pal[i:]), font=f)))
        lineas = [" ".join(pal[:mejor]), " ".join(pal[mejor:])]
    alto_l = 92
    ancho = int(max(tmp.textlength(l, font=f) for l in lineas)) + 90
    alto = alto_l * len(lineas) + 60
    img = Image.new("RGBA", (ancho + 20, alto + 20), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    d.rounded_rectangle((10, 18, ancho + 10, alto + 18), 34, fill=(0, 0, 0, 90))
    d.rounded_rectangle((4, 4, ancho + 4, alto + 4), 34, fill=AMARILLO)
    for i, l in enumerate(lineas):
        lw = tmp.textlength(l, font=f)
        d.text((4 + (ancho - lw) / 2, 34 + i * alto_l), l, font=f, fill=(20, 20, 20))
    return img


def ease_back(x):
    x = min(max(x, 0), 1)
    c1, c3 = 1.70158, 2.70158
    return 1 + c3 * (x - 1) ** 3 + c1 * (x - 1) ** 2


# ---------------------------------------------------------------- render
def generar(h):
    os.makedirs(SALIDA, exist_ok=True)
    tmpdir = os.path.join(TMP, h["id"])
    os.makedirs(tmpdir, exist_ok=True)

    # 1) voz
    partes, segs, t = [np.zeros(int(0.35 * SR), np.float32)], [], 0.35
    for i, (texto, emoji) in enumerate(h["segmentos"]):
        a = tts(texto, os.path.join(tmpdir, f"s{i}.wav"))
        d = len(a) / SR
        segs.append({"texto": texto, "emoji": emoji, "ini": t, "fin": t + d})
        partes += [a, np.zeros(int(PAUSA * SR), np.float32)]
        t += d + PAUSA
    voz = np.concatenate(partes + [np.zeros(int(1.0 * SR), np.float32)])
    dur = len(voz) / SR
    mezcla = voz * 0.95 + musica(dur)[: len(voz)]
    for s in segs[1:]:  # sonido en cada cambio de escena
        fx = sfx_zap() if s["emoji"].split()[0] in IMPACTO else sfx_whoosh()
        a = max(0, int((s["ini"] - 0.22) * SR))
        b = min(len(mezcla), a + len(fx))
        mezcla[a:b] += fx[: b - a]
    mezcla = np.clip(mezcla / max(1.0, np.abs(mezcla).max()), -1, 1)
    wav = os.path.join(tmpdir, "audio.wav")
    with wave.open(wav, "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((mezcla * 32767).astype(np.int16).tobytes())

    # 2) subtítulos
    grupos = []
    for s in segs:
        for g in agrupar(tiempos_palabras(s["texto"], s["ini"], s["fin"] - s["ini"])):
            grupos.append(g)
    for i, g in enumerate(grupos):  # que cada grupo se vea hasta que empiece el siguiente
        fin = grupos[i + 1][0][1] if i + 1 < len(grupos) else dur
        g.append(("", g[-1][2], fin))

    # 3) recursos
    fondo = degradado(*h["colores"])
    titulo = sticker_titulo(h["titulo"])
    emojis, extra = {}, {}
    for s in segs:
        partes_e = s["emoji"].split()
        emojis[s["emoji"]] = emoji_img(partes_e[0], 440)
        extra[s["emoji"]] = [emoji_img(e, 170) for e in partes_e[1:]]
    f_sub = ImageFont.truetype(FONT_BOLD, 104)
    f_sub_big = ImageFont.truetype(FONT_BOLD, 100)
    f_mini = ImageFont.truetype(FONT_BOLD, 34)
    rng = np.random.default_rng(len(h["id"]))
    burbujas = [(rng.uniform(0, W), rng.uniform(0, H), rng.uniform(60, 220), rng.uniform(0.2, 0.6), rng.uniform(0, 6.28))
                for _ in range(9)]

    salida = os.path.join(SALIDA, h["id"] + ".mp4")
    ff = subprocess.Popen(
        ["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}",
         "-r", str(FPS), "-i", "-", "-i", wav, "-c:v", "libx264", "-preset", "medium", "-crf", "21",
         "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "160k", "-shortest", "-movflags", "+faststart", salida],
        stdin=subprocess.PIPE,
    )

    n = int(dur * FPS)
    for fi in range(n):
        t = fi / FPS
        img = fondo.copy()
        capa = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        d = ImageDraw.Draw(capa)
        # burbujas de fondo
        for (bx, by, r, v, ph) in burbujas:
            y = (by - t * 40 * v) % (H + 400) - 200
            x = bx + 40 * math.sin(t * v + ph)
            d.ellipse((x - r, y - r, x + r, y + r), fill=(255, 255, 255, 18))
        img.paste(capa, (0, 0), capa)

        # segmento actual
        seg = segs[0]
        for s in segs:
            if t >= s["ini"] - 0.15:
                seg = s
        # emoji con "pop" y flotación
        k = 1.0 if seg is segs[0] else ease_back((t - (seg["ini"] - 0.15)) / 0.35)
        esc = max(0.05, k) * (1 + 0.03 * math.sin(t * 3))
        em = emojis[seg["emoji"]]
        ew, eh = max(1, int(em.width * esc)), max(1, int(em.height * esc))
        emr = em.resize((ew, eh), Image.BILINEAR)
        cy = 820 + int(14 * math.sin(t * 2.2))
        img.paste(emr, ((W - ew) // 2, cy - eh // 2), emr)
        # emojis acompañantes que orbitan alrededor
        comp = extra[seg["emoji"]]
        for j, ce in enumerate(comp):
            kj = 1.0 if seg is segs[0] else ease_back((t - (seg["ini"] + 0.1 + 0.12 * j)) / 0.35)
            if kj <= 0.02:
                continue
            ang = t * 0.9 + j * 2 * math.pi / len(comp) + 0.6
            cw, ch = max(1, int(ce.width * kj)), max(1, int(ce.height * kj))
            cer = ce.resize((cw, ch), Image.BILINEAR)
            px = W // 2 + int(390 * math.cos(ang)) - cw // 2
            py = cy + int(320 * math.sin(ang)) - ch // 2
            img.paste(cer, (px, py), cer)

        # título (entra con pop al inicio y se queda arriba)
        kt = 1
        tw, th = max(1, int(titulo.width * kt)), max(1, int(titulo.height * kt))
        tr = titulo.resize((tw, th), Image.BILINEAR) if kt != 1 else titulo
        img.paste(tr, ((W - tw) // 2, 190 + (titulo.height - th) // 2), tr)

        d = ImageDraw.Draw(img)
        # subtítulos
        for g in grupos:
            if g[0][1] <= t < g[-1][2]:
                palabras = [p for p in g if p[0]]
                fuente = f_sub
                textos = [p[0].upper() for p in palabras]
                esp = d.textlength(" ", font=fuente)
                anchos = [d.textlength(x, font=fuente) for x in textos]
                total = sum(anchos) + esp * (len(textos) - 1)
                fuente_usada = fuente
                if total > W - 100:  # reducir si no cabe
                    fuente_usada = ImageFont.truetype(FONT_BOLD, int(104 * (W - 100) / total))
                    esp = d.textlength(" ", font=fuente_usada)
                    anchos = [d.textlength(x, font=fuente_usada) for x in textos]
                    total = sum(anchos) + esp * (len(textos) - 1)
                x = (W - total) / 2
                y = 1330
                for (p, a, b), txt, aw in zip(palabras, textos, anchos):
                    if True:
                        color = AMARILLO if a <= t < b else (255, 255, 255)
                        d.text((x, y), txt, font=fuente_usada, fill=color,
                               stroke_width=9, stroke_fill=(0, 0, 0), anchor="la")
                    x += aw + esp
                break

        # barra de progreso + firma
        d.rounded_rectangle((60, H - 120, W - 60, H - 108), 6, fill=(255, 255, 255))
        d.rounded_rectangle((63, H - 117, W - 63, H - 111), 4, fill=(60, 60, 80))
        d.rounded_rectangle((60, H - 120, 60 + (W - 120) * t / dur, H - 108), 6, fill=AMARILLO)
        d.text((W / 2, H - 180), "Curiosidades del día a día", font=f_mini, fill=(255, 255, 255), anchor="mm")

        dt = t - seg["ini"] + 0.2
        if seg is not segs[0] and 0 <= dt < 0.3:  # pequeño zoom al cambiar de escena
            z = 1 + 0.06 * (1 - dt / 0.3) ** 2
            cw, ch = int(W / z), int(H / z)
            img = img.crop(((W - cw) // 2, (H - ch) // 2, (W + cw) // 2, (H + ch) // 2)).resize((W, H), Image.BILINEAR)
        if seg["emoji"].split()[0] in IMPACTO and 0 <= dt < 0.5:  # sacudida + destello
            amp = 26 * (1 - dt / 0.5)
            dx, dy = int(amp * math.sin(fi * 2.7)), int(amp * math.cos(fi * 3.3))
            base = Image.new("RGB", (W, H), (255, 255, 255))
            base.paste(img, (dx, dy))
            img = base
            if dt < 0.15:
                img = Image.blend(img, Image.new("RGB", (W, H), (255, 255, 230)), 0.55 * (1 - dt / 0.15))
        ff.stdin.write(img.tobytes())
    ff.stdin.close()
    ff.wait()
    print("OK", salida, f"{dur:.1f}s", flush=True)
    return salida


if __name__ == "__main__":
    ids = sys.argv[1:]
    lista = [h for h in HISTORIAS if not ids or h["id"] in ids]
    with Pool(min(4, len(lista))) as p:
        p.map(generar, lista)
