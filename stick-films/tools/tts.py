# ElevenLabs TTS (voice Brian, eleven_v4) with character timestamps -> narration mp3 + transcript_brian.json (words, seconds).
import base64, json, re, sys, subprocess, urllib.request
d = sys.argv[1]
text = open(f"{d}/input/script.txt", encoding="utf-8").read().strip().replace("\n", " ")
req = urllib.request.Request("https://api.elevenlabs.io/v1/text-to-speech/nPczCjzI2devNBz1zQrb/with-timestamps?output_format=mp3_44100_128",
    data=json.dumps({"text": text, "model_id": "eleven_v4", "language_code": "es"}).encode(),
    headers={"xi-api-key": "dummy", "Content-Type": "application/json"})
r = json.load(urllib.request.urlopen(req, timeout=300))
open(f"{d}/input/narration_brian.mp3", "wb").write(base64.b64decode(r["audio_base64"]))
a = r["alignment"]; ch, st, en = a["characters"], a["character_start_times_seconds"], a["character_end_times_seconds"]
words, cur, depth = [], None, 0
for c, s, e in zip(ch, st, en):
    if c == "[": depth += 1; continue
    if c == "]": depth -= 1; continue
    if depth: continue
    if c.isspace():
        if cur: words.append(cur); cur = None
        continue
    if cur is None: cur = {"w": "", "s": s, "e": e}
    cur["w"] += c; cur["e"] = e
if cur: words.append(cur)
clean = re.sub(r"\[[^\]]*\]\s*", "", text)
json.dump([{"s": words[0]["s"], "e": words[-1]["e"], "t": clean, "words": words}], open(f"{d}/input/transcript_brian.json", "w"), indent=1)
print(d, len(words), "words", round(words[-1]["e"], 2), "s")
