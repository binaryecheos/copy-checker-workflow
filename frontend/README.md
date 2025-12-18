# Frontend: n8n Exam Orchestrator UI

Modern React + Vite + Tailwind CSS frontend for creating and managing exams.

## Features

- ✨ Beautiful responsive UI with Tailwind CSS
- 📱 Mobile-friendly design
- 🎯 Real-time form validation
- 📝 Dynamic subject and topic management
- 🔄 Loading states and error handling
- 📋 Results display with exam ID

## Setup

### Local Development

```bash
cd frontend
npm install
npm run dev
```

Frontend runs on `http://127.0.0.1:3000`

### Environment Variables

Create a `.env` file in `frontend/` directory:

```
VITE_API_URL=http://127.0.0.1:10000
VITE_API_KEY=your-api-key
```

For production (Render):

```
VITE_API_URL=https://n8n-exam-backend.onrender.com
VITE_API_KEY=your-production-api-key
```

## Build for Production

```bash
npm run build
npm run preview  # preview production build locally
```

## Components

- **ExamForm** — Form for creating exams with dynamic subjects/topics
- **ResultsDisplay** — Shows exam ID and status after creation
- **ErrorAlert** — Displays API errors

## API Integration

Frontend communicates with backend via:

```
POST /exam/start
Header: x-api-key: <API_KEY>
Body: { class_, subjects[], students[] }
```

## Deployment

### Deploy to Render (Static Site)

1. Render → New → Static Site
2. GitHub repo: `Abyssal-Genesis/n8n-exam-orchestrator`
3. Build Command: `cd frontend && npm install && npm run build`
4. Publish Directory: `frontend/dist`
5. Add env vars: `VITE_API_URL`, `VITE_API_KEY`

Alternatively, use the `render.yaml` provided.
