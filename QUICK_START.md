# Quick-Start Summary: n8n Exam Orchestrator

**Repository:** https://github.com/Abyssal-Genesis/n8n-exam-orchestrator

---

## 📋 What You Have

- ✅ FastAPI backend (`backends/main.py`) — queues exams to Redis
- ✅ Dispatcher worker (`backends/dispatcher.py`) — polls Redis and forwards to n8n
- ✅ 5 n8n workflows (JSON files) — orchestrate exam generation, copy checking, error handling
- ✅ Secure setup with API keys and environment variables
- ✅ GitHub repo ready for deployment
- ✅ Comprehensive deployment guide (`DEPLOYMENT_GUIDE.md`)

---

## 🚀 Quick Deploy in 8 Steps (30 min)

### 1. **Upstash Redis** (5 min)
- Go to https://upstash.com → Sign up → Create Redis DB (free)
- Copy `REDIS_URL` and `REDIS_TOKEN`

### 2. **Generate API Key** (1 min)
```powershell
openssl rand -hex 32
```
Copy the output → use as `API_KEY`

### 3. **Render: Web Service** (5 min)
- https://render.com → New Web Service → Connect GitHub repo
- **Start Command:** `cd backends && uvicorn main:app --host 0.0.0.0 --port 10000`
- Add env vars: `REDIS_URL`, `REDIS_TOKEN`, `API_KEY`, `N8N_MASTER_WEBHOOK`, `N8N_API_KEY`
- Deploy

### 4. **Render: Background Worker** (5 min)
- New Background Worker → same repo
- **Start Command:** `cd backends && python dispatcher.py`
- Add same env vars
- Deploy

### 5. **n8n Cloud** (10 min)
- https://n8n.cloud → Sign up
- Import all 5 workflow JSON files
- Configure credentials (OpenRouter, OCR.space, Google Sheets)

### 6. **Get n8n Webhook URL** (2 min)
- Open Master Orchestrator workflow
- Copy webhook URL → update Render env: `N8N_MASTER_WEBHOOK`

### 7. **Free API Keys** (10 min)
- OpenRouter: https://openrouter.ai → copy key
- OCR.space: https://ocr.space/ocrapi → copy key
- Google Sheets: https://console.cloud.google.com → create service account
- Add to n8n credentials

### 8. **Test** (2 min)
```powershell
# Replace with your Render URL and API key
$url = "https://n8n-exam-backend.onrender.com/exam/start"
$headers = @{"x-api-key" = "YOUR-API-KEY"; "Content-Type" = "application/json"}
$body = '{"class_":"10","subjects":[{"name":"Physics","topics":["Motion"]}],"students":[]}'

Invoke-WebRequest -Uri $url -Headers $headers -Body $body -Method POST
```

Expected response:
```json
{
  "status": "queued",
  "exam_id": "some-uuid"
}
```

---

## 🆓 Free API Keys Needed

| Service | Free Limit | Setup Time | Link |
| --- | --- | --- | --- |
| Upstash Redis | 10K commands/day | 5 min | https://upstash.com |
| OpenRouter | Variable | 2 min | https://openrouter.ai |
| OCR.space | 25K requests/day | 1 min | https://ocr.space/ocrapi |
| Google Sheets | 500 req/100s | 15 min | https://console.cloud.google.com |
| Render | Unlimited (free tier) | 5 min | https://render.com |
| n8n Cloud | Unlimited (trial) | 5 min | https://n8n.cloud |

**Total Monthly Cost:** $0 (within free tiers)

---

## 💰 Paid Alternatives (When You Scale)

- **Backend:** Render Pro ($7/month) or AWS ($50+/month)
- **Queue:** Upstash Pro ($20/month) or AWS ElastiCache ($50+/month)
- **n8n:** n8n Cloud Pro ($20/month) or self-hosted
- **LLM:** OpenAI ($0.03/1K tokens) or Claude (Anthropic)
- **Database:** PostgreSQL ($11/month) or MongoDB ($10/month)

**Typical costs at scale (100K/month):** $150–$950/month depending on choices

---

## 📖 Files in This Repo

- `backends/main.py` — FastAPI endpoint
- `backends/dispatcher.py` — Background worker
- `backends/requirements.txt` — Python dependencies
- `*.json` — n8n workflows (import into n8n)
- `README.md` — Quick usage guide
- `DEPLOYMENT_GUIDE.md` — Full deployment instructions (read this for detailed steps)
- `.gitignore` — Excludes secrets and cache
- `cred.txt` — Your OpenRouter key (add to .env or Render, don't commit)

---

## 🔑 Environment Variables Needed

Set these in Render and locally in `.env`:

```
REDIS_URL=https://xxx.upstash.io
REDIS_TOKEN=AYc...
API_KEY=<your-generated-key>
N8N_MASTER_WEBHOOK=https://your-n8n.com/webhook/exam/orchestrate
N8N_API_KEY=<same-as-API_KEY>
POLL_INTERVAL=1.0
```

---

## 🧪 Local Testing Before Deploy

```powershell
cd I:\n8n\backends
pip install -r requirements.txt

# Terminal 1: Start API
uvicorn main:app --host 0.0.0.0 --port 10000

# Terminal 2: Start dispatcher
python dispatcher.py

# Terminal 3: Test
$headers = @{"x-api-key" = "test-key"}
$body = '{"class_":"10","subjects":[{"name":"Physics"}],"students":[]}'
Invoke-WebRequest -Uri http://127.0.0.1:10000/exam/start -Headers $headers -Body $body -Method POST
```

---

## 🐛 Troubleshooting

| Problem | Fix |
| --- | --- |
| 401 Unauthorized | Check `API_KEY` header matches Render env |
| 502 Bad Gateway | Verify `REDIS_URL` and `REDIS_TOKEN` are correct |
| No jobs in n8n | Check `N8N_MASTER_WEBHOOK` URL is active |
| Dispatcher not polling | Check Render Background Worker logs for errors |
| Free tier quota reached | Upgrade to paid plan or optimize queries |

---

## 📚 Additional Resources

- Full deployment guide: `DEPLOYMENT_GUIDE.md`
- Backend README: `README.md`
- n8n docs: https://docs.n8n.io
- Upstash docs: https://upstash.com/docs
- Render docs: https://render.com/docs

---

## ✅ You're Ready!

Your system is production-ready. **Start with Step 1 in the Quick Deploy section above**, and refer to `DEPLOYMENT_GUIDE.md` for detailed instructions on any step.

**Questions?** Check `DEPLOYMENT_GUIDE.md` → Troubleshooting section.

Good luck! 🚀
