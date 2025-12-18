# Copy-Paste Environment Variables for Render

This file contains the **exact environment variable format** ready to paste into Render.

---

## 📋 For Backend Web Service (n8n-exam-backend)

Go to **Render → n8n-exam-backend → Environment** and add these variables:

```
REDIS_URL=https://xxxxx.upstash.io
REDIS_TOKEN=AYcWxxxxx_123456789abcdefghijk
API_KEY=8f7a2b9c4e1d6f3a9e2c5b8d7f4a1e6c
N8N_MASTER_WEBHOOK=https://your-n8n-instance.com/webhook_6f2a9c1e/exam/orchestrate
N8N_API_KEY=8f7a2b9c4e1d6f3a9e2c5b8d7f4a1e6c
POLL_INTERVAL=1.0
```

**Replace these values:**
- `REDIS_URL` → from Upstash dashboard
- `REDIS_TOKEN` → from Upstash dashboard
- `API_KEY` → your generated key (use `openssl rand -hex 32`)
- `N8N_MASTER_WEBHOOK` → from n8n Master Orchestrator workflow
- `N8N_API_KEY` → same as API_KEY or separate key
- `POLL_INTERVAL` → keep as 1.0 (or adjust 0.5-5.0 based on load)

---

## 📋 For Dispatcher Background Worker (n8n-exam-dispatcher)

Go to **Render → n8n-exam-dispatcher → Environment** and add these variables:

```
REDIS_URL=https://xxxxx.upstash.io
REDIS_TOKEN=AYcWxxxxx_123456789abcdefghijk
N8N_MASTER_WEBHOOK=https://your-n8n-instance.com/webhook_6f2a9c1e/exam/orchestrate
N8N_API_KEY=8f7a2b9c4e1d6f3a9e2c5b8d7f4a1e6c
POLL_INTERVAL=1.0
```

**Replace same values as above** (no API_KEY needed for dispatcher)

---

## 📋 For Frontend Static Site (n8n-exam-frontend)

Go to **Render → n8n-exam-frontend → Environment** and add these variables:

```
VITE_API_URL=https://n8n-exam-backend.onrender.com
VITE_API_KEY=8f7a2b9c4e1d6f3a9e2c5b8d7f4a1e6c
```

**Replace:**
- `VITE_API_URL` → your Render backend URL (after deployment)
- `VITE_API_KEY` → same as API_KEY

---

## 🔑 How to Generate API_KEY

### Option 1: PowerShell (Windows)

```powershell
[Convert]::ToBase64String([System.Security.Cryptography.RNGCryptoServiceProvider]::new().GetBytes(32))
```

Copy the output and use it for `API_KEY` and `N8N_API_KEY`.

### Option 2: OpenSSL (Linux/Mac/Git Bash)

```bash
openssl rand -hex 32
```

Copy the output.

### Option 3: Online (⚠️ not recommended for production)

https://www.random.org/strings/

Generate a 32-character string.

---

## 🔗 Where to Get Each Value

### REDIS_URL

1. Go to https://upstash.com/console
2. Click your Redis database
3. Copy the **REST API** URL
4. Example: `https://agreeable-shark-12345-upstash.io`

### REDIS_TOKEN

1. Same Upstash dashboard
2. Copy the **REST Token** (starts with `AYc`)
3. Keep this secret!

### N8N_MASTER_WEBHOOK

1. Go to your n8n instance (https://n8n.cloud or self-hosted)
2. Open **Master Orchestrator** workflow
3. Click the **Webhook** trigger node
4. Copy the public **webhook URL**
5. Example: `https://n8n.mycompany.com/webhook_abc123/exam/orchestrate`

---

## ✅ Checklist Before Pasting

- [ ] You have created Upstash Redis database
- [ ] You have generated a strong API_KEY locally
- [ ] You have deployed n8n and imported workflows
- [ ] You have deployed backend and dispatcher services to Render
- [ ] You have copied webhook URL from n8n Master Orchestrator
- [ ] All values are without quotes or extra spaces

---

## 🧪 Test Command (After Setting All Vars)

```bash
# Replace with your actual values and Render URL
curl -X POST https://n8n-exam-backend.onrender.com/exam/start \
  -H "x-api-key: YOUR-API-KEY" \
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

Expected response:
```json
{
  "status": "queued",
  "exam_id": "550e8400-e29b-41d4-a716-446655440000"
}
```

---

## 🔒 Security Reminders

✅ **DO:**
- Keep `REDIS_TOKEN` and `API_KEY` secret
- Use strong random keys
- Store in Render env vars only
- Rotate keys periodically

❌ **DON'T:**
- Share keys in emails or Slack
- Commit keys to GitHub
- Use weak keys like "test123"
- Log keys in error messages

---

## 📞 If Something Goes Wrong

### 401 Unauthorized
**Problem:** Frontend or API request rejected  
**Fix:** Check `API_KEY` header matches value in Render env

### 502 Bad Gateway
**Problem:** Backend can't reach Redis  
**Fix:** Verify `REDIS_URL` and `REDIS_TOKEN` are correct from Upstash

### Dispatcher not polling
**Problem:** No jobs being forwarded  
**Fix:** Check `N8N_MASTER_WEBHOOK` is correct and webhook is active

### n8n returns 401
**Problem:** Webhook auth fails  
**Fix:** Ensure `N8N_API_KEY` matches the header auth in n8n workflow

---

## 📋 Summary Table

| Variable | Backend | Dispatcher | Frontend | Required | From |
| --- | --- | --- | --- | --- | --- |
| `REDIS_URL` | ✅ | ✅ | ❌ | ✅ | Upstash |
| `REDIS_TOKEN` | ✅ | ✅ | ❌ | ✅ | Upstash |
| `API_KEY` | ✅ | ❌ | ❌ | ✅ | Generate |
| `N8N_MASTER_WEBHOOK` | ✅ | ✅ | ❌ | ✅ | n8n |
| `N8N_API_KEY` | ✅ | ✅ | ❌ | ✅ | Generate |
| `POLL_INTERVAL` | ❌ | ✅ | ❌ | ❌ | Config |
| `VITE_API_URL` | ❌ | ❌ | ✅ | ✅ | Render |
| `VITE_API_KEY` | ❌ | ❌ | ✅ | ✅ | Generate |

---

You're all set! Copy the variables above and paste into Render. 🚀
