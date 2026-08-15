# ApexLift - Modern Gym & Fitness Tracker 🏋️‍♂️⚡

A full-stack gym tracking web application designed to log daily workouts (body weight, sets, reps, weight, exercise selection), view exercise history, and monitor strength gains through an interactive analytics dashboard.

Built with **Next.js (App Router, TypeScript, Tailwind CSS)** on the frontend, **FastAPI (Python, Pydantic v2)** on the backend, **SQLAlchemy ORM** for database interaction, and packaged with **Docker Compose** for local & cloud deployments (Neon DB, Vercel).

---

## 🌟 Key Features

1. **Daily Workout Logger**:
   - Log workout session date & daily body weight.
   - Select exercises from a comprehensive library (or create custom ones).
   - Dynamic set entry: record weight, reps, and RPE for each set with live volume calculation (`weight × reps`).
2. **Interactive Analytics Dashboard**:
   - **Summary Metrics**: Total workouts, total volume lifted, workouts completed this month, current body weight trend.
   - **Volume Progression Chart**: Visualizes total weight lifted over time.
   - **Strength & 1RM Progression Chart**: Uses the Epley 1RM formula (`1RM = Weight × (1 + Reps/30)`) to graph estimated 1-Rep Max gains per exercise.
3. **Workout History & Search**:
   - Detailed list of past workouts with set-by-set breakdowns.
   - Filter workouts by date or specific exercise.
4. **Exercise Library**:
   - Pre-seeded with standard chest, back, legs, shoulders, arms, and core exercises.
### 5. Multi-User Authentication & 7-Day Mobile Session 🔐📱
- Register / Sign In with username/email and password.
- Multi-user isolation: workouts, sets, personal volume, and 1RM progress are isolated per user.
- 7-Day persistent JWT mobile browser session.
- 1-Click demo test athlete account (`demo@apexfit.com` / `Password123!`).

---

## 🚀 Quick Start with Docker (Recommended)

Run the entire application stack (PostgreSQL + FastAPI + Next.js) using Docker Compose:

```bash
docker compose up --build
```

Access the app services:

- **Frontend Dashboard**: `http://localhost:3000`
- **FastAPI Interactive Docs**: `http://localhost:8000/docs`
- **PostgreSQL Database**: `localhost:5432`

---

## 💻 Local Development (Without Docker)

### 1. Run Backend (FastAPI with SQLite)

```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt

# Run server (defaults to local SQLite database: gym_tracker.db)
uvicorn app.main:app --reload --port 8000
```

### 2. Run Frontend (Next.js)

In a separate terminal window:

```bash
cd frontend
npm install
npm run dev
```

Visit `http://localhost:3000` in your browser.

---

## ☁️ Production Deployment

### Database (Neon PostgreSQL)

1. Create a free PostgreSQL instance on [Neon.tech](https://neon.tech).
2. Copy your Neon connection string (`postgresql://username:password@ep-xxxx.neon.tech/gym_tracker?sslmode=require`).
3. Set `DATABASE_URL` in your backend environment variables.

### Backend (Vercel / Railway / Render)

- The FastAPI application includes `backend/vercel.json` and `app/vercel.py` configured with `Mangum` ASGI adapter for serverless deployment on Vercel.
- Configure environment variables:
  - `DATABASE_URL`: Your PostgreSQL connection string.
  - `SECRET_KEY`: Random secret string for JWT authentication.
- Alternatively, deploy `backend/Dockerfile` to Railway, Render, or Fly.io.

### Frontend (Vercel)

- Import `frontend` directory to Vercel with Next.js preset.
- Configure environment variable:
  - `NEXT_PUBLIC_API_URL`: Your hosted FastAPI backend base URL (e.g. `https://your-backend-api.vercel.app/api/v1`).
