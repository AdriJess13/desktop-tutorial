"""Sube a YouTube el siguiente vídeo pendiente de youtube-queue.json (lo ejecuta GitHub Actions).

Credenciales (secretos del repositorio): YT_CLIENT_ID, YT_CLIENT_SECRET, YT_REFRESH_TOKEN.
UPLOADS_PER_RUN (opcional, por defecto 1): cuántos vídeos subir en cada ejecución.
"""
import json, os, sys
from google.oauth2.credentials import Credentials
from googleapiclient.discovery import build
from googleapiclient.http import MediaFileUpload

QUEUE = "youtube-queue.json"

def main():
    queue = json.load(open(QUEUE, encoding="utf-8"))
    pending = [e for e in queue if not e["uploaded"]]
    if not pending:
        print("No queda nada pendiente.")
        return
    creds = Credentials(None, refresh_token=os.environ["YT_REFRESH_TOKEN"], token_uri="https://oauth2.googleapis.com/token",
                        client_id=os.environ["YT_CLIENT_ID"], client_secret=os.environ["YT_CLIENT_SECRET"],
                        scopes=["https://www.googleapis.com/auth/youtube.upload"])
    yt = build("youtube", "v3", credentials=creds)
    for e in pending[: int(os.environ.get("UPLOADS_PER_RUN", "1"))]:
        body = {
            "snippet": {"title": e["title"], "description": e["description"], "tags": e["tags"], "categoryId": "27", "defaultLanguage": "es"},
            "status": {"privacyStatus": e["privacy"], "selfDeclaredMadeForKids": False, "containsSyntheticMedia": True},
        }
        req = yt.videos().insert(part="snippet,status", body=body, media_body=MediaFileUpload(e["file"], mimetype="video/mp4", resumable=True))
        resp = None
        while resp is None:
            _, resp = req.next_chunk()
        e["uploaded"], e["video_id"] = True, resp["id"]
        print(f"Subido: {e['title']} -> https://youtube.com/shorts/{resp['id']}")
        json.dump(queue, open(QUEUE, "w", encoding="utf-8"), ensure_ascii=False, indent=2)

if __name__ == "__main__":
    sys.exit(main())
