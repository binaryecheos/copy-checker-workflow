import requests
import time
import os

REDIS_URL = os.getenv("REDIS_URL")
REDIS_TOKEN = os.getenv("REDIS_TOKEN")

HEADERS = {
    "Authorization": f"Bearer {REDIS_TOKEN}",
    "Content-Type": "application/json"
}

N8N_MASTER_WEBHOOK = "https://YOUR-N8N-URL/webhook/exam/orchestrate"

while True:
    res = requests.post(
        f"{REDIS_URL}/lpop/master_queue",
        headers=HEADERS
    )

    job = res.json()

    if job:
        requests.post(N8N_MASTER_WEBHOOK, json=job)

    time.sleep(1)
