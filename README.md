
# 🤖 ReviewAI

![Python](https://img.shields.io/badge/Python-3.11-blue)
![FastAPI](https://img.shields.io/badge/FastAPI-Backend-green)
![React](https://img.shields.io/badge/React-Frontend-61DAFB)
![License](https://img.shields.io/badge/License-MIT-yellow)

AI-powered GitHub Pull Request reviewer using **FastAPI**, **React**, and **Groq LLaMA 3**.


## Stack

| Layer     | Tech                        |
|-----------|-----------------------------|
| Backend   | FastAPI + SQLAlchemy + SQLite |
| AI        | Groq API (LLaMA 3 70B) — free |
| Frontend  | React + Vite + Recharts      |
| Deploy    | Render (backend) + Vercel (frontend) |

---

## 🚀 Local Setup

### 1. Clone & install

```bash
git clone https://github.com/YOUR_USERNAME/reviewai
cd reviewai
```

### 2. Backend

```bash
cd backend
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env            # Fill in your keys
uvicorn main:app --reload
# API runs at http://localhost:8000
```

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
# UI runs at http://localhost:5173
```

---

## 🔑 Getting Your API Keys

### Groq (free)
1. Go to https://console.groq.com
2. Sign up with Google/GitHub
3. API Keys → Create API Key
4. Paste into `.env` as `GROQ_API_KEY`

### GitHub Token
1. GitHub → Settings → Developer Settings → Personal Access Tokens
2. Generate new token (classic)
3. Select scopes: `repo`, `pull_requests`
4. Paste into `.env` as `GITHUB_TOKEN`

---

## 🧪 Test a Review

```bash
curl -X POST http://localhost:8000/api/reviews/trigger/sync \
  -H "Content-Type: application/json" \
  -d '{"repo": "owner/repo-name", "pr_number": 42}'
```

---

## 🌐 Deploy

### Backend → Render
1. Push to GitHub
2. Go to https://render.com → New Web Service
3. Connect your repo, set root directory to `backend`
4. Build: `pip install -r requirements.txt`
5. Start: `uvicorn main:app --host 0.0.0.0 --port $PORT`
6. Add environment variables (GROQ_API_KEY, GITHUB_TOKEN, etc.)

### Frontend → Vercel
1. Go to https://vercel.com → New Project
2. Import your GitHub repo, set root to `frontend`
3. Add env var: `VITE_API_URL=https://your-render-app.onrender.com/api`
4. Deploy

### GitHub Webhook (auto-review on PRs)
1. In your target repo → Settings → Webhooks → Add webhook
2. Payload URL: `https://your-render-app.onrender.com/api/webhook/github`
3. Content type: `application/json`
4. Secret: same as `GITHUB_WEBHOOK_SECRET` in .env
5. Events: Just "Pull requests"

---

## 📁 Project Structure

```
reviewai/
├── backend/
│   ├── main.py              # FastAPI app
│   ├── config.py            # Settings
│   ├── db/database.py       # SQLAlchemy setup
│   ├── models/              # DB models + Pydantic schemas
│   ├── routers/             # API routes
│   └── services/            # Groq + GitHub logic
├── frontend/
│   └── src/
│       ├── App.jsx
│       ├── components/      # Sidebar, TopNav
│       ├── pages/           # Overview, PRs, Analytics, Trigger
│       ├── hooks/useApi.js
│       └── lib/api.js
└── .github/workflows/ci.yml
```
## Output

<img width="1918" height="867" alt="image" src="https://github.com/user-attachments/assets/605ef027-a849-4009-8b6c-e80faeee3cea" />

