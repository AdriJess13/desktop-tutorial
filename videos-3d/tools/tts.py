"""One spoken line as a trimmed float32 mono clip: speak(text, speed) -> (samples, rate).
Uses Kokoro when KOKORO_DIR is set (kokoro-v1.0.onnx + voices-v1.0.bin there, voice KOKORO_VOICE, default em_alex),
otherwise Piper with the .onnx voice in PIPER_VOICE."""
import os, subprocess, sys, tempfile, wave
import numpy as np
_k = None
def speak(text, speed=1.0):
    global _k
    if os.environ.get('KOKORO_DIR'):
        if _k is None:
            from kokoro_onnx import Kokoro
            d = os.environ['KOKORO_DIR']; _k = Kokoro(os.path.join(d, 'kokoro-v1.0.onnx'), os.path.join(d, 'voices-v1.0.bin'))
        a, sr = _k.create(text, voice=os.environ.get('KOKORO_VOICE', 'em_alex'), speed=speed, lang='es')
        a = np.asarray(a, np.float32)
    else:
        tmp = tempfile.mktemp(suffix='.wav')
        subprocess.run([sys.executable, '-m', 'piper', '-m', os.environ['PIPER_VOICE'], '-f', tmp, '--length-scale', str(round(0.92 / speed, 3))], input=text.encode(), check=True, capture_output=True)
        with wave.open(tmp) as w: sr = w.getframerate(); a = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
        os.remove(tmp)
    v = np.nonzero(np.abs(a) > 0.01)[0]
    return a[max(0, v[0] - int(sr * 0.014)): v[-1] + int(sr * 0.07)], sr

def write(path, a, sr):
    with wave.open(path, 'w') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes((np.clip(a, -1, 1) * 32767).astype(np.int16).tobytes())
