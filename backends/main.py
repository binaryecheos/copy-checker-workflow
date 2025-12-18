from fastapi import FastAPI
from pydantic import BaseModel
import requests
import uuid
import os

REDIS_URL = os.getenv("REDIS_URL")
REDIS_TOKEN = os.getenv("REDIS_TOKEN")

HEADERS = {
    "Authorization": f"Bearer {REDIS_TOKEN}",
    "Content-Type": "application/json"
}

app = FastAPI(title="Mock Test Platform Backend")

class ExamRequest(BaseModel):
    class_: str
    subjects: list
    students: list = []

@app.post("/exam/start")
def start_exam(data: ExamRequest):
    exam_id = str(uuid.uuid4())

    payload = {
        "exam_id": exam_id,
        "class": data.class_,
        "subjects": data.subjects,
        "students": data.students
    }

    requests.post(
        f"{REDIS_URL}/rpush/master_queue",
        headers=HEADERS,
        json=payload
    )

    return {
        "status": "queued",
        "exam_id": exam_id
    }
