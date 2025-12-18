# Render Environment Variables & Secrets

This document contains **exact environment variables** to paste into Render for deployment.

---

## 🔑 How to Set Environment Variables in Render

### Method 1: UI (Recommended for first-time setup)

1. **Render Dashboard** → Select service (Web/Background Worker)
2. **Settings** → **Environment**
3. Copy-paste the variables below
4. Click **Save Changes**

### Method 2: CLI

```bash
render env set SERVICE_NAME VARIABLE_NAME VALUE
```

### Method 3: render.yaml (Infrastructure as Code)

Use the provided `render.yaml` with Render CLI:

```bash
render deploy --file render.yaml
```

---

## 📋 Environment Variables Reference

### 1. REDIS_URL

**Required:** Yes  
**Scope:** Backend + Dispatcher  
**From:** Upstash

```
REDIS_URL=https://xxxxx.upstash.io
```

**How to get it:**
1. Go to https://upstash.com → Dashboard
2. Click your Redis database
3. Copy the **REST API** URL endpoint
4. Example: `https://agreeable-shark-12345-upstash.io`

---

### 2. REDIS_TOKEN

**Required:** Yes  
**Scope:** Backend + Dispatcher  
**From:** Upstash

```
REDIS_TOKEN=AYcWxxxxx_123456789abcdefghijk
```

**How to get it:**
1. Same Upstash database dashboard
2. Copy the **REST Token**
3. Keep this secret!

**Format:** Starts with `AYc` or similar

---

### 3. API_KEY

**Required:** Yes (unless testing locally)  
**Scope:** Backend + Dispatcher  
**Generate:** Locally or use strong random string

```
API_KEY=super-secret-key-generated-locally
```

**How to generate (Windows PowerShell):**
```powershell
# Option 1: PowerShell
[Convert]::ToBase64String([System.Security.Cryptography.RNGCryptoServiceProvider]::new().GetBytes(32))

# Option 2: OpenSSL (if installed)
openssl rand -hex 32
```

**Example:**
```
API_KEY=8f7a2b9c4e1d6f3a9e2c5b8d7f4a1e6c
```

**Note:** This is used in the `x-api-key` header when calling `/exam/start` endpoint

---

### 4. N8N_MASTER_WEBHOOK

**Required:** Yes  
**Scope:** Dispatcher  
**From:** n8n Cloud / Self-hosted

```
N8N_MASTER_WEBHOOK=https://your-n8n-instance.com/webhook/exam/orchestrate
```

**How to get it:**

1. Go to your n8n instance (https://n8n.cloud or self-hosted)
2. Open **Master Orchestrator** workflow
3. Click the **Webhook** trigger node
4. Copy the public webhook URL displayed
5. Should look like: `https://n8n-instance.com/webhook_6f2a9c1e/exam/orchestrate`

**Note:** Set this **AFTER** you deploy Master Orchestrator workflow in n8n

---

### 5. N8N_API_KEY

**Required:** Recommended  
**Scope:** Dispatcher  
**Generate:** Same as API_KEY or create separately

```
N8N_API_KEY=super-secret-n8n-key
```

**How to set up in n8n:**

1. In n8n, go to **Settings** → **Credentials**
2. Create a new credential for API Key
3. Set the key value to match `N8N_API_KEY` from here
4. In Master Orchestrator webhook, enable **Header Auth**
5. Add header: `x-api-key: <N8N_API_KEY>`

**Simple approach:** Use same value as `API_KEY`

---

### 6. POLL_INTERVAL (Optional)

**Required:** No (default: `1.0`)  
**Scope:** Dispatcher  
**Default:** `1.0`

```
POLL_INTERVAL=1.0
```

**What it does:** Seconds between Redis polling attempts

**Recommended values:**
- `0.5` — Very fast polling (more API calls to Upstash)
- `1.0` — Standard (balanced)
- `5.0` — Slow polling (fewer calls, higher latency)

**Example for production:** `2.0` (less frequent calls = lower Upstash usage)

---

## 📝 Complete Render Setup Guide

### For Web Service (Backend)

**Go to:** Render → `n8n-exam-backend` → Environment

**Paste these variables:**

```
REDIS_URL=https://xxxxx.upstash.io
REDIS_TOKEN=AYcWxxxxx_123456789abcdefghijk
API_KEY=8f7a2b9c4e1d6f3a9e2c5b8d7f4a1e6c
N8N_MASTER_WEBHOOK=https://your-n8n-instance.com/webhook_6f2a9c1e/exam/orchestrate
N8N_API_KEY=8f7a2b9c4e1d6f3a9e2c5b8d7f4a1e6c
```

---

### For Background Worker (Dispatcher)

**Go to:** Render → `n8n-exam-dispatcher` → Environment

**Paste these variables:**

```
REDIS_URL=https://xxxxx.upstash.io
REDIS_TOKEN=AYcWxxxxx_123456789abcdefghijk
N8N_MASTER_WEBHOOK=https://your-n8n-instance.com/webhook_6f2a9c1e/exam/orchestrate
N8N_API_KEY=8f7a2b9c4e1d6f3a9e2c5b8d7f4a1e6c
POLL_INTERVAL=1.0
```

---

### For Frontend (Static Site - Optional)

**Go to:** Render → `n8n-exam-frontend` → Environment

**Paste these variables:**

```
VITE_API_URL=https://n8n-exam-backend.onrender.com
VITE_API_KEY=8f7a2b9c4e1d6f3a9e2c5b8d7f4a1e6c
```

---

## 🔒 Security Best Practices

✅ **DO:**
- Generate strong random keys (`openssl rand -hex 32`)
- Store secrets only in Render env vars (never in code)
- Use different keys for different environments (dev vs prod)
- Rotate keys periodically
- Use HTTPS only (Render provides automatic HTTPS)

❌ **DON'T:**
- Commit keys to GitHub (use `.gitignore`)
- Share API keys via email or Slack
- Use weak keys like `test123`
- Use same key across multiple services
- Log or expose keys in error messages

---

## 📋 Step-by-Step Setup Checklist

### Step 1: Get Upstash Credentials
- [ ] Create Upstash account
- [ ] Create Redis DB
- [ ] Copy `REDIS_URL`
- [ ] Copy `REDIS_TOKEN`
- [ ] Test REST API locally (optional)

### Step 2: Generate Keys Locally
```powershell
# Generate API_KEY
openssl rand -hex 32
# Copy the output → this is your API_KEY and N8N_API_KEY
```

### Step 3: Deploy n8n
- [ ] Create n8n Cloud account or self-host
- [ ] Import all 5 workflows
- [ ] Deploy Master Orchestrator workflow
- [ ] Copy webhook URL from Master Orchestrator
- [ ] Set up webhook auth with N8N_API_KEY

### Step 4: Set Render Environment Variables
- [ ] Backend Web Service: paste 5 variables from "For Web Service" section
- [ ] Dispatcher Background Worker: paste 5 variables from "For Background Worker" section
- [ ] Frontend Static Site (optional): paste 2 variables from "For Frontend" section

### Step 5: Test
- [ ] POST to `/exam/start` with correct `x-api-key` header
- [ ] Check Render logs for "queued" response
- [ ] Monitor dispatcher logs for job forwarding
- [ ] Verify n8n receives the webhook call

---

## 🧪 Test Command (After Deployment)

```bash
# Replace with your actual values
curl -X POST https://n8n-exam-backend.onrender.com/exam/start \
  -H "x-api-key: 8f7a2b9c4e1d6f3a9e2c5b8d7f4a1e6c" \
  -H "Content-Type: application/json" \
  -d '{
    "class_": "10",
    "subjects": [
      {
        "name": "Physics",
        "topics": ["Motion", "Forces"],
        "mcq": 10,
        "subjective": 5
      }
    ],
    "students": []
  }'
```

**Expected response:**
```json
{
  "status": "queued",
  "exam_id": "550e8400-e29b-41d4-a716-446655440000"
}
```

---

## 🔗 Useful Links

- **Upstash Dashboard:** https://console.upstash.com
- **Render Dashboard:** https://dashboard.render.com
- **n8n Cloud:** https://n8n.cloud
- **Render Docs:** https://render.com/docs
- **Upstash REST API:** https://upstash.com/docs/redis/api/rest

---

## ⚠️ Troubleshooting

### 401 Unauthorized
- **Cause:** Wrong API key or missing header
- **Fix:** Verify `API_KEY` matches `x-api-key` header in request

### 502 Bad Gateway
- **Cause:** Redis URL or token wrong
- **Fix:** Verify `REDIS_URL` and `REDIS_TOKEN` from Upstash dashboard

### Dispatcher not forwarding
- **Cause:** `N8N_MASTER_WEBHOOK` is wrong or n8n webhook is inactive
- **Fix:** Copy exact webhook URL from n8n Master Orchestrator workflow

### n8n webhook returns 401
- **Cause:** Webhook auth header mismatch
- **Fix:** Ensure `N8N_API_KEY` in Render matches header auth in n8n

---

## 📞 Need Help?

1. Check Render logs: Dashboard → Service → Logs
2. Check n8n executions: n8n Dashboard → Executions
3. Test locally first: `cd backends && python dispatcher.py`
4. Review `DEPLOYMENT_GUIDE.md` for more details
