# EduBuddy — AI-Powered Personalized Learning Platform

Full-stack personalized learning platform built with **React (Vite + Tailwind CSS)**, **Node.js / Express**, **MongoDB (Mongoose)**, **Clerk SSO**, and **Groq SDK (Meta-Llama)**.

## Project Structure

- `/client` — React frontend (Vite, Tailwind CSS, Lucide React, React Router, Axios, `@clerk/clerk-react`)
- `/server` — Express REST API (Mongoose, `@clerk/express`, `groq-sdk`)

## Setup

### 1. Server (`/server`)
```bash
cd server
cp .env.example .env
# Fill in MONGODB_URI, CLERK_SECRET_KEY, CLERK_PUBLISHABLE_KEY, GROQ_API_KEY
npm install
npm run seed   # Optional: database also auto-seeds on first boot if empty
npm run dev
```

### 2. Client (`/client`)
```bash
cd client
cp .env.example .env
# Fill in VITE_CLERK_PUBLISHABLE_KEY
npm install
npm run dev
```

## Key API Endpoints

- `GET /api/health` — Server & configuration status
- `POST /api/auth/sync` & `GET /api/auth/me` — Sync and fetch authenticated Clerk user in MongoDB
- `GET /api/courses`, `GET /api/courses/:id`, `POST /api/courses/seed`, `POST /api/courses/:id/enroll`
- `GET /api/progress`, `GET /api/progress/:courseId`, `POST /api/progress/update`
- `POST /api/ai/chat` — Streaming context-aware AI Tutor (SSE)
- `POST /api/ai/generate-quiz` & `POST /api/ai/submit-quiz` — Quiz generation & grading
- `POST /api/ai/generate-assignment` & `POST /api/ai/evaluate-assignment` — Practical assignment & rubric evaluation
- `POST /api/ai/curate-resources` — Progress-tailored study notes & reading topics
