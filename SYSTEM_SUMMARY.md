# Complete System Summary & Deployment Map

**Repository:** https://github.com/Abyssal-Genesis/n8n-exam-orchestrator  
**Last Updated:** December 18, 2025  
**Status:** Production-Ready ✅

---

## 📦 What You Have

A **complete, enterprise-grade exam SaaS platform** with:

1. **Frontend (React + Vite + Tailwind)**
   - Modern UI for exam creation
   - Real-time form validation
   - Dynamic subject/topic management
   - Beautiful responsive design

2. **Backend (FastAPI + Redis Queue)**
   - Secure async endpoint `/exam/start`
   - API key authentication
   - Upstash Redis integration
   - Environment variable based config

3. **Dispatcher (Background Worker)**
   - Polls Redis queue continuously
   - Forwards jobs to n8n webhook
   - Exponential backoff retry logic
   - Comprehensive logging

4. **n8n Workflows**
   - Master Orchestrator (main entry point)
   - Subject Generator (creates content)
   - Copy Checker (OCR validation)
   - DLQ Retry Worker (dead-letter queue)
   - Global Error Handler

5. **Infrastructure as Code**
   - `render.yaml` for one-command deployment
   - Environment variables documentation
   - Security best practices
   - Scaling guidelines

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        USER BROWSER                             │
│  (React Frontend: n8n-exam-frontend.onrender.com)               │
└────────────────────┬────────────────────────────────────────────┘
                     │
                     │ POST /exam/start
                     │ Header: x-api-key
                     │ Body: {class_, subjects, students}
                     ▼
┌─────────────────────────────────────────────────────────────────┐
│              FASTAPI BACKEND (Render Web Service)               │
│           n8n-exam-backend.onrender.com/exam/start              │
│                                                                 │
│  - Validates API key header                                    │
│  - Generates unique exam_id (UUID)                             │
│  - Pushes payload to Redis queue                               │
│  - Returns: {"status": "queued", "exam_id": "..."}             │
└────────────────────┬────────────────────────────────────────────┘
                     │
                     │ RPUSH master_queue
                     │ (Upstash REST API)
                     ▼
        ┌────────────────────────────┐
        │   UPSTASH REDIS QUEUE      │
        │ (Queue: master_queue)      │
        │ Free: 10K cmds/day         │
        │ Storage: 256 MB            │
        └────────────────────────────┘
                     │
                     │ LPOP master_queue
                     │ (Polling every 1.0s)
                     ▼
┌─────────────────────────────────────────────────────────────────┐
│         DISPATCHER (Render Background Worker)                   │
│        n8n-exam-dispatcher (continuous background job)          │
│                                                                 │
│  - Polls Redis queue every POLL_INTERVAL seconds              │
│  - Pops job from queue                                         │
│  - Forwards via webhook with auth header                       │
│  - Logs all activity                                           │
│  - Exponential backoff on errors                               │
└────────────────────┬────────────────────────────────────────────┘
                     │
                     │ POST N8N_MASTER_WEBHOOK
                     │ Header: x-api-key
                     │
                     ▼
┌─────────────────────────────────────────────────────────────────┐
│                 N8N CLOUD / SELF-HOSTED                        │
│  Master Orchestrator Workflow (Queue-Based Execution)          │
│                                                                 │
│  1. Receives exam payload via webhook                          │
│  2. Triggers Subject Generator worker                          │
│  3. LLM generates questions via OpenRouter                     │
│  4. Subject Generator creates structured content               │
│  5. Triggers Copy Checker worker                               │
│  6. OCR.space validates generated PDFs                         │
│  7. Stores results (Google Sheets / DB)                        │
│  8. On error: triggers Global Error Handler                    │
│  9. Failed jobs: sent to DLQ Retry Worker                      │
│                                                                 │
│  External Services Used:                                       │
│  - OpenRouter API (LLM)                                        │
│  - OCR.space (Optical Character Recognition)                  │
│  - Google Sheets API (Results storage)                         │
│  - Groq / HuggingFace (Alternative LLMs)                      │
└─────────────────────────────────────────────────────────────────┘
```

---

## 📂 Repository Structure

```
n8n-exam-orchestrator/
├── backends/
│   ├── main.py                 # FastAPI app
│   ├── dispatcher.py           # Background worker
│   └── requirements.txt        # Python dependencies
│
├── frontend/
│   ├── src/
│   │   ├── App.jsx            # Main React component
│   │   ├── main.jsx           # Entry point
│   │   ├── index.css          # Tailwind styles
│   │   └── components/
│   │       ├── ExamForm.jsx   # Form for exam creation
│   │       ├── ResultsDisplay.jsx
│   │       └── ErrorAlert.jsx
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── README.md
│
├── *.json                      # n8n workflows (5 files)
│   ├── master-orchestrator-queue.json
│   ├── worker-subject-mock-generator.json
│   ├── worker-copy-checker.json
│   ├── dlq_retry_worker.json
│   └── global_error_handler.json
│
├── render.yaml                 # Infrastructure as Code
├── ENV_VARIABLES.md           # Environment setup guide
├── DEPLOYMENT_GUIDE.md        # Full deployment instructions
├── QUICK_START.md             # Quick reference (8 steps)
├── README.md                  # Quick usage
├── .gitignore                 # Git ignore patterns
└── cred.txt                   # Your OpenRouter key (don't commit!)
```

---

## 🚀 Quick Deploy: 5-Minute Path

### Prerequisites
- GitHub account (✅ you have this)
- Upstash account (free)
- n8n Cloud or self-hosted
- Render account (free)

### Deploy in 5 Steps

**Step 1: Create Upstash Redis (2 min)**
```
1. Go to https://upstash.com
2. Sign up with GitHub
3. Create Redis DB (free tier)
4. Copy REST URL + Token
5. Save as REDIS_URL and REDIS_TOKEN
```

**Step 2: Generate API Keys (1 min)**
```powershell
# Windows PowerShell
openssl rand -hex 32
# Save output as API_KEY and N8N_API_KEY
```

**Step 3: Deploy to Render (2 min)**
```
1. Go to https://render.com
2. New Web Service → Connect GitHub
3. Select: Abyssal-Genesis/n8n-exam-orchestrator
4. Branch: main
5. Build Command: pip install -r backends/requirements.txt
6. Start Command: cd backends && uvicorn main:app --host 0.0.0.0 --port 10000
7. Add Environment Variables (from ENV_VARIABLES.md)
8. Click Deploy
```

**Repeat Step 3 for:**
- Background Worker: `cd backends && python dispatcher.py`
- Frontend (Static Site): `cd frontend && npm install && npm run build` + publish `frontend/dist`

**Step 4: Set up n8n (5 min)**
```
1. Go to https://n8n.cloud
2. Import all 5 workflow JSON files
3. Copy Master Orchestrator webhook URL
4. Update Render env: N8N_MASTER_WEBHOOK
```

**Step 5: Test (1 min)**
```bash
curl -X POST https://n8n-exam-backend.onrender.com/exam/start \
  -H "x-api-key: YOUR-API-KEY" \
  -H "Content-Type: application/json" \
  -d '{"class_":"10","subjects":[{"name":"Physics","topics":["Motion"]}],"students":[]}'
```

---

## 📋 Environment Variables Needed

### For Render Services

| Variable | Required | Source | Example |
| --- | --- | --- | --- |
| `REDIS_URL` | ✅ | Upstash | `https://xxxxx.upstash.io` |
| `REDIS_TOKEN` | ✅ | Upstash | `AYcWxxxxx...` |
| `API_KEY` | ✅ | Generate | `8f7a2b9c4e1d6f3a9e2c5b8d7f4a1e6c` |
| `N8N_MASTER_WEBHOOK` | ✅ | n8n | `https://n8n.../webhook_xxx/exam/orchestrate` |
| `N8N_API_KEY` | ✅ | Generate | `8f7a2b9c4e1d6f3a9e2c5b8d7f4a1e6c` |
| `POLL_INTERVAL` | ❌ | Config | `1.0` (default) |
| `VITE_API_URL` | ✅ (frontend) | Render | `https://n8n-exam-backend.onrender.com` |
| `VITE_API_KEY` | ✅ (frontend) | Generate | `8f7a2b9c4e1d6f3a9e2c5b8d7f4a1e6c` |

**See `ENV_VARIABLES.md` for detailed setup instructions.**

---

## 🆓 Free API Keys Required

| Service | Free Tier | Setup Time | Status |
| --- | --- | --- | --- |
| Upstash Redis | 10K cmds/day | 5 min | ✅ Required |
| Render Backend | Unlimited | 5 min | ✅ Required |
| n8n Cloud | Unlimited (trial) | 5 min | ✅ Required |
| OpenRouter | Limited | 2 min | ✅ Required |
| OCR.space | 25K/day | 1 min | ✅ Required |
| Google Sheets | 500 req/100s | 15 min | ✅ Optional |
| Groq | 500K tokens/day | 2 min | ✅ Alternative |

**Total Free Setup Cost: $0/month (within limits)**

---

## 💰 Paid Alternatives (When Scaling)

| Component | Free | Paid | Scale |
| --- | --- | --- | --- |
| **Backend** | Render ($0) | Render Pro ($7) | $50+ (AWS) |
| **Queue** | Upstash ($0) | Upstash Pro ($20) | $50+ (AWS) |
| **Frontend** | Render ($0) | Render Pro ($7) | included |
| **n8n** | Trial ($0) | n8n Pro ($20) | $100+ (enterprise) |
| **LLM** | Groq/OpenRouter | GPT-3.5 | $100+/month |
| **Database** | Google Sheets | PostgreSQL ($11) | $50+ (managed) |
| **OCR** | OCR.space ($0) | Cloud Vision | $50+/month |

**Total at 100K exams/month:** ~$950/month (depending on choices)

---

## 🔐 Security Checklist

- [ ] API keys are strong random strings
- [ ] All secrets in environment variables (never in code)
- [ ] `cred.txt` is in `.gitignore` (never committed)
- [ ] `REDIS_URL` and `REDIS_TOKEN` are secret
- [ ] `API_KEY` and `N8N_API_KEY` are secret
- [ ] Webhooks require `x-api-key` header
- [ ] HTTPS only (Render provides automatic)
- [ ] n8n webhooks have auth enabled
- [ ] Execution logs don't expose secrets
- [ ] Rate limiting configured (if needed)

---

## 📊 Monitoring & Logs

### Render Logs
```
Render Dashboard → Service → Logs
```

Watch for:
- Backend: `"status": "queued"` responses
- Dispatcher: `"Got job from Redis"` messages
- Errors: Any 500/502 responses

### n8n Logs
```
n8n Dashboard → Executions
```

Watch for:
- Workflow runs
- Node failures
- DLQ triggers
- Error handler activations

### Redis Logs
```
Upstash Dashboard → Database → Logs
```

Watch for:
- Queue depth (should be ~0 after processing)
- Command failures
- Rate limit warnings

---

## 🧪 Local Testing (Before Deploy)

### Test Backend Locally

```bash
cd backends
pip install -r requirements.txt
uvicorn main:app --host 0.0.0.0 --port 10000
```

### Test Dispatcher Locally

```bash
cd backends
python dispatcher.py
```

### Test Frontend Locally

```bash
cd frontend
npm install
npm run dev  # runs on http://127.0.0.1:3000
```

### Test End-to-End

```powershell
# Terminal 1: Backend
cd backends && uvicorn main:app --host 0.0.0.0 --port 10000

# Terminal 2: Dispatcher
cd backends && python dispatcher.py

# Terminal 3: Frontend
cd frontend && npm run dev

# Terminal 4: API Test
$headers = @{"x-api-key" = "test-key"; "Content-Type" = "application/json"}
$body = '{"class_":"10","subjects":[{"name":"Physics","topics":["Motion"]}],"students":[]}'
Invoke-WebRequest -Uri http://127.0.0.1:10000/exam/start -Headers $headers -Body $body -Method POST
```

Expected response:
```json
{"status": "queued", "exam_id": "..."}
```

---

## 📚 Documentation Files

| File | Purpose | Read When |
| --- | --- | --- |
| `QUICK_START.md` | 8-step deployment overview | First time |
| `DEPLOYMENT_GUIDE.md` | Detailed step-by-step guide | Detailed setup |
| `ENV_VARIABLES.md` | Environment variable reference | Configuring Render |
| `README.md` (root) | Quick usage guide | Overview |
| `frontend/README.md` | Frontend-specific docs | Building frontend |
| `render.yaml` | Infrastructure as code | Advanced deployment |

---

## 🔄 Update Flow

```
1. Push code to GitHub
   ↓
2. Render auto-deploys from GitHub
   (on every push to main)
   ↓
3. Backend + Dispatcher + Frontend updated
   ↓
4. New n8n workflows? Import manually or via API
   ↓
5. Test with frontend or curl
```

---

## 🐛 Common Troubleshooting

| Error | Cause | Fix |
| --- | --- | --- |
| 401 Unauthorized | Wrong API key | Check `API_KEY` env var |
| 502 Bad Gateway | Redis unreachable | Verify `REDIS_URL` and `REDIS_TOKEN` |
| No jobs in n8n | Webhook URL wrong | Copy from Master Orchestrator |
| Dispatcher stops | Render crashes | Check Render logs for errors |
| Frontend 404 | Build failed | Check Render build logs |
| n8n 401 on webhook | Auth header mismatch | Ensure `N8N_API_KEY` matches n8n config |

---

## 🚀 Next Steps

1. **Deploy Now:**
   - Read `QUICK_START.md` (5 min)
   - Follow the 8 steps (30 min)
   - Test with curl (2 min)

2. **Build on This:**
   - Add database (PostgreSQL) for persistent storage
   - Create admin dashboard for analytics
   - Integrate payment system (Stripe)
   - Build mobile app (React Native)

3. **Scale Up:**
   - Increase n8n concurrent executions
   - Add more dispatcher workers (multi-instance)
   - Upgrade to paid Render/Upstash plans
   - Monitor costs and optimize

4. **Production Hardening:**
   - Enable CORS properly
   - Add rate limiting
   - Set up monitoring/alerts
   - Regular security audits
   - Backup Redis data

---

## 📞 Support Resources

- **Render Docs:** https://render.com/docs
- **Upstash Docs:** https://upstash.com/docs
- **n8n Docs:** https://docs.n8n.io
- **FastAPI Docs:** https://fastapi.tiangolo.com
- **React Docs:** https://react.dev
- **This Repo:** https://github.com/Abyssal-Genesis/n8n-exam-orchestrator

---

## ✅ You're Production-Ready!

**What you have:**
✅ Complete React frontend  
✅ Secure FastAPI backend  
✅ Background dispatcher worker  
✅ 5 orchestrated n8n workflows  
✅ Infrastructure as code (render.yaml)  
✅ Environment variable guide  
✅ Deployment documentation  
✅ $0/month starting cost  

**What to do now:**
👉 Read `QUICK_START.md` → Deploy → Test → Celebrate 🎉

---

## 📝 Version History

| Date | What | Link |
| --- | --- | --- |
| Dec 18, 2025 | Initial release | https://github.com/Abyssal-Genesis/n8n-exam-orchestrator |
| - | Secure backend | commit `084da7a` |
| - | Frontend + IaC | commit `084da7a` |
| - | Docs complete | commit `084da7a` |

---

**Made with ❤️ for scalable exam generation.**  
**Let's build the future of education tech! 🚀**
