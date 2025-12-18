# Complete Deployment Guide: n8n Exam Orchestrator

This is your **production-ready deployment guide** for deploying the n8n Exam Orchestrator system to the cloud (free tier compatible).

---

## Architecture Overview

```
FastAPI Backend (Render Web Service)
    ↓ [POST /exam/start with API key]
Upstash Redis Queue
    ↓ [RPUSH/LPOP REST]
Dispatcher (Render Background Worker)
    ↓ [forwards jobs via webhook]
n8n Cloud (Workflow Orchestrator)
    ↓ [LLM, OCR, Sheets, etc.]
DLQ Worker (n8n) + Global Error Handler
```

---

# PART 1: Upstash Redis Setup (Queue)

## Step 1.1 — Create Upstash Account

1. Go to https://upstash.com
2. Sign up (free tier available)
3. Create a new Redis database:
   - Name: `exam-queue`
   - Region: pick closest to your n8n location (or US for global)
   - Type: `Standard` (free tier)
   - TLS: `Yes` (recommended for security)

## Step 1.2 — Copy Redis Credentials

1. Once created, click the database
2. Copy the **REST API** endpoint (looks like `https://xxx.upstash.io`)
3. Copy the **REST Token** (looks like `AYc...`)
4. Save these as:
   - `REDIS_URL=https://xxx.upstash.io`
   - `REDIS_TOKEN=AYc...`

## Step 1.3 — Test Redis Locally (optional)

```powershell
$REDIS_URL = "https://xxx.upstash.io"
$REDIS_TOKEN = "AYc..."

# Push a test message
$headers = @{"Authorization" = "Bearer $REDIS_TOKEN"; "Content-Type" = "application/json"}
$body = '["test"]'
Invoke-WebRequest -Uri "$REDIS_URL/rpush/test_queue" -Headers $headers -Body $body -Method POST

# Pop the message
Invoke-WebRequest -Uri "$REDIS_URL/lpop/test_queue" -Headers $headers -Method POST
```

---

# PART 2: Render Deployment (Backend + Dispatcher)

## Step 2.1 — Deploy Web Service (FastAPI)

1. Go to https://render.com
2. Click **New +** → **Web Service**
3. Select your GitHub repo: `Abyssal-Genesis/n8n-exam-orchestrator`
4. Fill in:
   - **Name:** `n8n-exam-backend`
   - **Environment:** `Python`
   - **Build Command:** `pip install -r backends/requirements.txt` (Render auto-detects)
   - **Start Command:** `cd backends && uvicorn main:app --host 0.0.0.0 --port 10000`
   - **Plan:** `Free`

5. Click **Create Web Service**

### Step 2.1.1 — Add Environment Variables

1. Render → **n8n-exam-backend** → **Environment**
2. Add these vars (values from Upstash + generate a strong `API_KEY`):

| Key | Value | Source |
| --- | --- | --- |
| `REDIS_URL` | `https://xxx.upstash.io` | Upstash dashboard |
| `REDIS_TOKEN` | `AYc...` | Upstash dashboard |
| `API_KEY` | `your-secret-key-here` | Generate strong: `openssl rand -hex 32` locally |
| `N8N_MASTER_WEBHOOK` | `https://your-n8n.com/webhook/exam/orchestrate` | Set after n8n setup (Step 3) |
| `N8N_API_KEY` | same as `API_KEY` above | (for now, can be different later) |

3. Click **Save Changes**
4. Render will auto-deploy

**Expected output:** Render shows a green checkmark and a live URL like `https://n8n-exam-backend.onrender.com`

---

## Step 2.2 — Deploy Background Worker (Dispatcher)

1. Go to https://render.com
2. Click **New +** → **Background Worker**
3. Select the same GitHub repo
4. Fill in:
   - **Name:** `n8n-exam-dispatcher`
   - **Environment:** `Python`
   - **Build Command:** (same as Web Service, or leave empty)
   - **Start Command:** `cd backends && python dispatcher.py`
   - **Plan:** `Free`

5. Click **Create Background Worker**

### Step 2.2.1 — Add Environment Variables (same as Web Service)

1. Render → **n8n-exam-dispatcher** → **Environment**
2. Add the **same environment variables** as Step 2.1.1
3. Click **Save Changes**

**Expected output:** Dispatcher starts polling Redis and forwarding to n8n.

---

## Step 2.3 — Test Backend Locally Before Deploying (optional but recommended)

```powershell
# Navigate to backends folder
cd I:\n8n\backends

# Install dependencies
python -m pip install -r requirements.txt

# Create a local .env file for testing (optional, use if Render hasn't deployed yet)
# .env content:
# REDIS_URL=https://xxx.upstash.io
# REDIS_TOKEN=AYc...
# API_KEY=test-key
# N8N_MASTER_WEBHOOK=https://placeholder.com/webhook
# N8N_API_KEY=test-key

# Start the API
uvicorn main:app --host 0.0.0.0 --port 10000

# In another terminal, start dispatcher
python dispatcher.py

# In a third terminal, test the endpoint
$headers = @{"x-api-key" = "test-key"; "Content-Type" = "application/json"}
$body = @{
    class_ = "10"
    subjects = @(@{name = "Physics"; topics = @("Motion")})
    students = @()
} | ConvertTo-Json

Invoke-WebRequest -Uri "http://127.0.0.1:10000/exam/start" -Headers $headers -Body $body -Method POST
```

Expected response:
```json
{
  "status": "queued",
  "exam_id": "12345678-1234-1234-1234-123456789012"
}
```

---

# PART 3: n8n Setup (Workflows)

## Step 3.1 — Choose n8n Hosting

### Option A: n8n Cloud (Fastest, Recommended for now)
- Go to https://n8n.cloud
- Sign up (free trial available)
- Dashboard opens automatically

### Option B: Self-host on Render (Advanced, but free after 18 months)
- On Render, create a new Web Service
- Use Docker image: `n8nio/n8n:latest`
- Start command: `npm start`
- Volume: `/home/node/.n8n` (persistent storage)
- Env var: `NODE_ENV=production`
- Proceed to Step 3.3

### Option C: Self-host locally (Docker Desktop)
```powershell
docker run -it --rm -p 5678:5678 -v n8n_data:/home/node/.n8n n8nio/n8n:latest
# Access at http://localhost:5678
```

---

## Step 3.2 — Import Workflows

1. In n8n dashboard, click **+ New** or **Workflows**
2. Go to **Workflows** → **Import from File**
3. Upload each JSON file from your repo (one at a time or bulk):
   - `master-orchestrator-queue.json` (main orchestrator)
   - `worker-subject-mock-generator.json` (generates subjects)
   - `worker-copy-checker.json` (OCR copy check)
   - `dlq_retry_worker.json` (dead-letter queue)
   - `global_error_handler.json` (error handling)

4. For each workflow:
   - Click **Save**
   - Configure any missing node credentials (see Step 3.3 below)
   - Set execution mode to **Queue** (not webhook)

---

## Step 3.3 — Configure Node Credentials

### In n8n, go to **Settings** → **Credentials** and add:

#### A. OpenRouter (LLM)
- Click **+ Create New** → **OpenRouter**
- **API Key:** Your OpenRouter key (from `cred.txt` or new one)
- Save
- In workflows, update OpenRouter nodes to use this credential

#### B. OCR.space (Copy Checker)
- Click **+ Create New** → **HTTP Request** (or if OCR node exists, use it)
- **Base URL:** `https://api.ocr.space/parse`
- **API Key:** From OCR.space (get free key at https://ocr.space/ocrapi)
- Save

#### C. Google Sheets (if used)
- Click **+ Create New** → **Google Sheets**
- Follow Google's OAuth flow or upload a service account JSON
- Save

#### D. Custom API Key for n8n Webhooks (Security)
- Create a new credential type: **API Key**
- **Key:** `Authorization`
- **Value:** `Bearer <your-N8N_API_KEY>` or header `x-api-key: <value>`
- Use this in webhook authentication for all n8n workflows

---

## Step 3.4 — Configure Master Orchestrator Webhook

1. Open **master-orchestrator-queue.json** (imported workflow)
2. Find the **Webhook** trigger node
3. Configure:
   - **HTTP Method:** `POST`
   - **Authentication:** `Header Auth` (use credential from Step 3.3.D)
   - Copy the public **Webhook URL** (looks like `https://your-n8n-instance/webhook/exam/orchestrate`)

4. Update your Render environment variables:
   - Set `N8N_MASTER_WEBHOOK` to this URL
   - Set `N8N_API_KEY` to match the credential header

5. Enable the workflow (click **Active** toggle)

---

## Step 3.5 — Configure Queue Settings in n8n

1. Settings → **Execution** → **Queue Mode**
2. Set:
   - **Max Execution Time:** `3600` (1 hour, adjust as needed)
   - **Max Concurrent Executions:** `5` (free tier; scale up later)
   - **Retry on Failure:** `Enabled`
   - **Retry Interval:** `5s`
   - **Max Retries:** `3`

3. Save

---

# PART 4: Free API Keys for External Services

## Get These FREE API Keys

### 1. OpenRouter (LLM — Already have from `cred.txt`)
- **Website:** https://openrouter.ai
- **Free Tier:** Yes, but limited. Create account and grab API key.
- **Usage:** Used in `master-orchestrator-queue.json` for exam generation
- **Steps:**
  1. Sign up at https://openrouter.ai
  2. Go to **Keys** → **Create Key**
  3. Copy key
  4. In n8n, add as credential (Step 3.3.A)

### 2. OCR.space (Optical Character Recognition — FREE)
- **Website:** https://ocr.space/ocrapi
- **Free Tier:** Yes, 25,000 requests/day
- **Usage:** Copy checking workflow (`worker-copy-checker.json`)
- **Steps:**
  1. Go to https://ocr.space/ocrapi
  2. Scroll to "Free OCR API" section
  3. Copy your free API Key (shown on page, or register for account to track usage)
  4. Use in OCR node in n8n

### 3. Google Sheets API (Spreadsheet integration — FREE)
- **Website:** https://cloud.google.com/sheets/api
- **Free Tier:** Yes, 500 requests/100 seconds per user
- **Usage:** Store generated exams or results
- **Steps:**
  1. Go to https://console.cloud.google.com
  2. Create a new project
  3. Search for "Sheets API" → Enable it
  4. Go to **Credentials** → **Create Credentials** → **Service Account**
  5. Download JSON key file
  6. In n8n, add as Google Sheets credential and upload JSON
  7. Create a test Google Sheet and share it with the service account email

### 4. Upstash Redis (Queue — Already set up)
- **Free Tier:** Yes, included (10,000 commands/day, 256 MB storage)
- Already configured in Step 1

### 5. Groq API (Alternative LLM — FREE)
- **Website:** https://console.groq.com
- **Free Tier:** Yes, very generous (500k tokens/day approx)
- **Steps:**
  1. Sign up at https://console.groq.com
  2. Go to **API Keys** → **Create API Key**
  3. Copy key
  4. Use in n8n HTTP node with endpoint `https://api.groq.com/openai/v1/chat/completions`

### 6. Hugging Face Inference (Alternative LLM — FREE)
- **Website:** https://huggingface.co
- **Free Tier:** Yes, use free inference API
- **Steps:**
  1. Sign up at https://huggingface.co
  2. Go to **Settings** → **Access Tokens**
  3. Create new token
  4. Use in n8n with model endpoints

---

## Summary: Free APIs Used in Your Workflows

| Service | Purpose | Free? | Requests/Day | Setup Time |
| --- | --- | --- | --- | --- |
| Upstash Redis | Queue | ✅ | 10,000 | 5 min |
| OpenRouter | LLM | ✅ (limited) | Varies | 2 min |
| OCR.space | OCR | ✅ | 25,000 | 1 min |
| Google Sheets | Storage | ✅ | 500/100s | 15 min |
| Groq | LLM Alt | ✅ | 500k tokens | 2 min |
| Hugging Face | LLM Alt | ✅ | Unlimited | 5 min |
| n8n Cloud | Workflows | ✅ (trial) | Unlimited (trial) | 5 min |
| Render | Backend | ✅ | Unlimited (free tier) | 5 min |

**Total Monthly Cost for Free Tier: $0** (if you stay within limits)

---

# PART 5: Paid Alternatives (If You Scale Up)

## When to Consider Paid Services

If your system grows beyond free tier limits (e.g., 100K+ students, high concurrency):

### Backend Hosting
- **Current (Free):** Render free tier (limited CPU, auto-sleep after 15 min inactivity)
- **Paid Alternative:** Render Pro ($7/month), Railway, Fly.io, AWS ECS
- **Scale:** Pay-as-you-go pricing; typical cost $20–$100/month for 10K concurrent requests

### Queue & Redis
- **Current (Free):** Upstash free tier (10K cmds/day, 256 MB)
- **Paid Alternative:** Upstash Pro ($20/month), AWS ElastiCache, Redis Cloud
- **Scale:** Typically $20–$50/month for 1M commands/day

### n8n
- **Current (Free):** n8n Cloud trial (unlimited executions, limited team)
- **Paid Alternative:** n8n Cloud Pro ($20/month), n8n self-hosted (on paid VM)
- **Scale:** Typical cost $50–$200/month for production SaaS with support

### LLM (OpenRouter / Groq / OpenAI)
- **Current (Free):** OpenRouter free tier, Groq free tier
- **Paid Alternative:** OpenAI GPT-4 ($0.03–$0.06/1K tokens), Claude (Anthropic), Gemini (Google)
- **Scale:** Typical cost $100–$500/month depending on exam volume and model choice

### Database (Persistent Storage)
- **Current (Free):** Google Sheets API
- **Paid Alternative:** PostgreSQL (Render $11/month), MongoDB Atlas ($10/month), Firebase
- **Scale:** Typical cost $10–$50/month

### OCR Service
- **Current (Free):** OCR.space (25K/day)
- **Paid Alternative:** Google Cloud Vision ($1.50/1000 images), Azure Computer Vision
- **Scale:** Typical cost $50–$200/month for 1M images/month

---

## Estimated Costs at Scale

| Scenario | Free Tier | Paid (1K/month) | Paid (100K/month) |
| --- | --- | --- | --- |
| **Backend** | $0 (Render) | $7 (Render Pro) | $50+ (AWS/Azure) |
| **Queue** | $0 (Upstash) | $20 (Upstash Pro) | $50+ (AWS) |
| **n8n** | $0 (Trial) | $20 (n8n Pro) | $100+ (Custom) |
| **LLM** | $0 (Groq/OpenRouter) | $50 (GPT-3.5) | $500+ (GPT-4) |
| **Database** | $0 (Sheets) | $10 (PostgreSQL) | $50+ (managed) |
| **OCR** | $0 (OCR.space) | $50 (Cloud Vision) | $200+ (enterprise) |
| **TOTAL** | **$0** | **$157** | **$950+** |

---

# PART 6: Security Checklist

- [ ] API Key (`API_KEY`) is a strong random string (use `openssl rand -hex 32`)
- [ ] All secrets stored in Render env vars, **never in code**
- [ ] `cred.txt` is in `.gitignore` and never committed
- [ ] n8n webhooks require header auth (`x-api-key` or `Authorization: Bearer`)
- [ ] CORS is restricted (if needed, configure in FastAPI)
- [ ] Rate limiting is configured (Render supports this)
- [ ] Upstash Redis uses TLS/SSL (enabled in setup)
- [ ] Google Sheets service account key is stored securely in n8n (not in code)
- [ ] All n8n execution logs are reviewed for sensitive data (PII, API keys, etc.)

---

# PART 7: Final Checklist & Exact Step-by-Step Execution

## Quick Start: 10 Steps to Production

### Step 1: Upstash Redis (5 min)
```
1. Go to https://upstash.com → Sign up
2. Create Redis DB (free tier)
3. Copy REST URL and Token
4. Test with curl:
   curl -X POST https://YOUR-URL/rpush/test_queue \
     -H "Authorization: Bearer YOUR-TOKEN" \
     -H "Content-Type: application/json" \
     -d '["test"]'
```

### Step 2: Generate API Key (1 min)
```powershell
# Windows PowerShell
[Convert]::ToBase64String([System.Security.Cryptography.RNGCryptoServiceProvider]::new().GetBytes(32))

# Or use OpenSSL if installed
openssl rand -hex 32
```

### Step 3: Deploy Backend to Render (5 min)
```
1. Go to https://render.com → Sign up
2. New Web Service → GitHub: Abyssal-Genesis/n8n-exam-orchestrator
3. Settings:
   - Runtime: Python
   - Start: cd backends && uvicorn main:app --host 0.0.0.0 --port 10000
4. Add Env Vars:
   - REDIS_URL=<from Upstash>
   - REDIS_TOKEN=<from Upstash>
   - API_KEY=<generated above>
   - N8N_MASTER_WEBHOOK=<fill after n8n setup>
   - N8N_API_KEY=<same as API_KEY>
5. Deploy
```

### Step 4: Deploy Dispatcher to Render (5 min)
```
1. New Background Worker → same repo
2. Settings:
   - Runtime: Python
   - Start: cd backends && python dispatcher.py
3. Add same Env Vars as Step 3
4. Deploy
```

### Step 5: n8n Setup (10 min)
```
1. Go to https://n8n.cloud → Sign up
2. Import workflows:
   - master-orchestrator-queue.json
   - worker-subject-mock-generator.json
   - worker-copy-checker.json
   - dlq_retry_worker.json
   - global_error_handler.json
3. Add credentials:
   - OpenRouter API key
   - OCR.space API key
   - Google Sheets (if needed)
4. Copy Master Orchestrator webhook URL
5. Update Render env: N8N_MASTER_WEBHOOK=<webhook URL>
```

### Step 6: Get Free API Keys (15 min)
```
1. OpenRouter: https://openrouter.ai → create key
2. OCR.space: https://ocr.space/ocrapi → copy free key
3. Google Sheets: https://console.cloud.google.com → create service account
4. Add all to n8n credentials
```

### Step 7: Test Locally (Optional, 5 min)
```powershell
cd I:\n8n\backends
pip install -r requirements.txt

# Terminal 1
uvicorn main:app --host 0.0.0.0 --port 10000

# Terminal 2
python dispatcher.py

# Terminal 3
$headers = @{"x-api-key" = "YOUR-API-KEY"}
$body = @{class_="10"; subjects=@(@{name="Physics"}); students=@()} | ConvertTo-Json
Invoke-WebRequest -Uri "http://127.0.0.1:10000/exam/start" -Headers $headers -Body $body -Method POST
```

### Step 8: Test Deployed Backend (2 min)
```powershell
# Replace with your Render URL
$url = "https://n8n-exam-backend.onrender.com/exam/start"
$headers = @{"x-api-key" = "YOUR-API-KEY"}
$body = @{class_="10"; subjects=@(@{name="Physics"}); students=@()} | ConvertTo-Json
Invoke-WebRequest -Uri $url -Headers $headers -Body $body -Method POST
```

### Step 9: Monitor Render Logs (2 min)
```
1. Render → n8n-exam-backend → Logs → watch for "queued" responses
2. Render → n8n-exam-dispatcher → Logs → watch for "Got job from Redis" and "Forwarded job to n8n"
3. n8n → Executions → watch workflow runs
```

### Step 10: Handle Errors (Ongoing)
```
If dispatcher fails:
- Check REDIS_URL and REDIS_TOKEN in Render env
- Check N8N_MASTER_WEBHOOK URL is correct and active
- Check n8n webhook auth header matches N8N_API_KEY

If backend returns 500:
- Check API_KEY header in request
- Check REDIS_URL is accessible from Render (test via curl)
- Review Render logs for Python errors
```

---

## Example: Complete Test Request

Once deployed, test your orchestrator with:

```http
POST https://n8n-exam-backend.onrender.com/exam/start
Content-Type: application/json
x-api-key: YOUR-API-KEY

{
  "class_": "10",
  "subjects": [
    {
      "name": "Physics",
      "book": "NCERT Chapter 1",
      "topics": ["Motion", "Forces"],
      "mcq": 10,
      "subjective": 5
    },
    {
      "name": "Chemistry",
      "book": "NCERT Chapter 2",
      "topics": ["Atoms", "Molecules"],
      "mcq": 10,
      "subjective": 5
    }
  ],
  "students": []
}
```

Expected response:
```json
{
  "status": "queued",
  "exam_id": "550e8400-e29b-41d4-a716-446655440000"
}
```

Then watch:
1. Dispatcher logs → job popped from Redis
2. n8n logs → workflow triggered
3. n8n output → exam generated + stored

---

## Troubleshooting

| Issue | Cause | Fix |
| --- | --- | --- |
| 401 Unauthorized | Missing or wrong `x-api-key` header | Check `API_KEY` env var in Render |
| 502 Bad Gateway | Can't reach Redis | Verify `REDIS_URL` and `REDIS_TOKEN` are correct |
| No jobs dispatched | n8n webhook URL wrong | Copy exact URL from n8n Master Orchestrator |
| Render sleeps after 15 min | Free tier limitation | Upgrade to Render Pro or use external monitoring |
| n8n trial expired | Free trial ended | Upgrade to n8n Cloud Pro or self-host |

---

# PART 8: What's Next?

- [ ] **Monitor**: Set up Render alerts for errors, n8n monitoring for execution failures
- [ ] **Scale**: Increase `POLL_INTERVAL` in dispatcher if Redis queue is empty; add more n8n concurrent executions
- [ ] **Persist**: Add a database (PostgreSQL on Render: $11/month) to store exam history, student results
- [ ] **Frontend**: Build a React/Vue frontend to call `/exam/start` and display exams
- [ ] **Analytics**: Log all exams to Sheets or database for analytics
- [ ] **Cost Optimization**: If free tiers max out, migrate to paid plans incrementally

---

## Summary

✅ **Repo:** https://github.com/Abyssal-Genesis/n8n-exam-orchestrator  
✅ **Backend:** Render Web Service (FastAPI)  
✅ **Dispatcher:** Render Background Worker  
✅ **Queue:** Upstash Redis (free tier)  
✅ **Workflows:** n8n Cloud (free trial)  
✅ **LLM:** OpenRouter / Groq (free tier)  
✅ **OCR:** OCR.space (free tier)  
✅ **Security:** API keys, env vars, webhook auth  
✅ **Cost:** $0 for free tier (grows with scale)  

You're now ready to go production. **Proceed with Step 1 of Part 7 above to start deploying!**
