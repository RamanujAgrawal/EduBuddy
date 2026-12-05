# EduBuddy — AI-Powered Personalized Learning Platform

**Live Demo:** [https://edubuddy-client-iota.vercel.app/](https://edubuddy-client-iota.vercel.app/)

EduBuddy is a full-stack personalized e-learning platform built with **React (Vite + Tailwind CSS)**, **Node.js / Express**, **MongoDB (Mongoose)**, **Clerk SSO (Core 3)**, and the **Groq SDK**. It pairs structured technical courses with real-time progress tracking, a lesson-grounded streaming Study Assistant, automated practice quizzes, rubric-graded coding assignments, and progress-tailored study notes.

---

## Key Features

### Authentication & Personalized Learning Profile
- **Clerk SSO (Core 3)**: Sign-in, sign-up, and account management via `@clerk/react` and `@clerk/express`, with automated session sync (`POST /api/auth/sync`) into MongoDB.
- **Custom Learning Profile inside `<UserProfile />`**: Embedded directly inside Clerk's Account modal and `/profile` page (`Learning Profile` tab) with:
  - Academic bio, institution/school, and experience level (`Beginner`, `Intermediate`, `Advanced`)
  - GitHub & LinkedIn social links
  - Study Assistant teaching style (`Concise`, `Detailed`, `Socratic`) and default quiz difficulty (`Easy`, `Medium`, `Hard`)
  - Interest tags, daily study goal (minutes/day), and email reminder toggles (`quizReminders`, `weeklySummary`)
- **Clean Security UI**: Hides active device/IP listings and API key navigation items inside the user profile modal.

### Course Catalog, Dashboard & Real-Time Progress
- **Course Catalog (`/courses`)**: Search by title, description, category, tags, or instructor, and filter by category and difficulty (`Beginner`, `Intermediate`, `Advanced`).
- **Course Overview (`/courses/:id`)**: Full curriculum accordion, estimated hours, instructor info, and one-click enrollment (`POST /api/courses/:id/enroll`).
- **Student Dashboard (`/dashboard`)**:
  - Prominent **Continue Learning** card with the student's most recently accessed course/lesson and one-click **Resume** button.
  - KPI summary cards (**Active Courses**, **Lessons Completed**, **Average Quiz Score**).
  - Standardized enrolled course cards with live completion percentages, quiz performance analytics, and a recent activity feed.
- **Distraction-Free Course Player (`/learn/:courseId`)**:
  - Collapsible curriculum sidebar with completion checkmarks and a live progress bar.
  - Dedicated workspace tabs for **Lesson**, **Practice Quiz**, **Assignment**, and **Study Notes**.
  - Lesson completion toggle (`POST /api/progress/update`) that immediately updates progress percentages and persists to MongoDB.

### AI-Powered Learning Workflows (Groq SDK)
- **Context-Aware Lesson Tutor (`POST /api/ai/chat`)**:
  - Grounded directly in the active lesson's title and text/transcript.
  - Adapts explanations to the student's saved `teachingStyle` (`Concise`, `Detailed`, `Socratic`) and `experienceLevel`.
  - Streams responses token-by-token over Server-Sent Events (SSE) with Markdown, table, and copyable code-block rendering.
- **Practice Quiz Generator & Grader (`POST /api/ai/generate-quiz`, `POST /api/ai/submit-quiz`)**:
  - Generates 5–10 lesson-grounded multiple-choice questions using Groq strict JSON mode (`response_format: { type: 'json_object' }`), defaulting to the user's saved `quizDifficulty`.
  - Grades submissions server-side, returns per-question explanations, and persists scores to `Progress.quizScores` and `User.learningStats`.
- **Assignment Lab & Automated Grading (`POST /api/ai/generate-assignment`, `POST /api/ai/evaluate-assignment`)**:
  - Generates module-level practical coding/architectural prompts with requirements, starter templates, and a 100-point rubric.
  - Evaluates student code/text submissions against the rubric and stores rubric scores, strengths, and improvement suggestions.
- **Study Notes & Recommended Reading (`POST /api/ai/curate-resources`)**:
  - Generates structured study notes, key takeaways, common pitfalls, self-check prompts, and external reading topics tailored to the student's current course completion percentage.

### Responsive UI & UX Polish
- **Light & Dark Mode**: Clean Light default (`#F8FAFC` / `#FFFFFF`) and Dark mode (`#0B0F19` / `#111827`) with `localStorage` persistence and Royal Blue (`#2563EB`) accent.
- **Cross-Device Responsive Layout**:
  - Sticky top navbar on tablet/desktop (`md+`) and fixed bottom navigation bar with safe-area padding on mobile (`< md`).
  - Split-pane Lesson Tutor sidebar on desktop (`lg+`) and floating button + slide-over drawer on mobile/tablet (`< lg`).
  - Skeleton loaders, non-intrusive bottom-right toast notifications, iOS Safari auto-zoom prevention (`16px` mobile inputs), `44px+` touch targets, and dynamic `document.title` per route.

---

## System Architecture

```mermaid
flowchart LR
  User["Student Browser (React + Vite + Clerk)"] -->|HTTPS + Clerk JWT| API["Express REST API (Render)"]
  User -->|Static SPA + Rewrite| Vercel["Vercel CDN (edubuddy-client-iota.vercel.app)"]
  API -->|Verify Session JWT| Clerk["Clerk Auth"]
  API -->|Mongoose ODM| Mongo[("MongoDB Atlas")]
  API -->|Streaming SSE & JSON Mode| Groq["Groq Inference API"]
```

### How It Works End-to-End

1. **Authentication & User Sync**:
   - The React client wraps routes in `<ClerkProvider>` (`@clerk/react`). Protected views (`/dashboard`, `/learn/:courseId`, `/profile`) are guarded on the client by `ProtectedRoute`.
   - On sign-in, `AuthSync` attaches the Clerk session JWT (`Authorization: Bearer <token>`) and calls `POST /api/auth/sync`.
   - On the backend, `clerkMiddleware()` (`@clerk/express`) parses the JWT and `requireApiAuth` validates `getAuth(req).userId`, upserting the user record in MongoDB (`User` collection).
2. **Course Discovery & Real-Time Progress**:
   - `GET /api/courses` queries MongoDB for matching courses (auto-seeded via `seedDatabase()` on startup if empty).
   - Enrolling (`POST /api/courses/:id/enroll`) links the course to `User.enrolledCourses` and creates a `Progress` document indexed uniquely on `{ clerkId, courseId }`.
   - Marking a lesson complete (`POST /api/progress/update`) updates `Progress.completedLessons`, recalculates `completionPercentage`, appends an entry to `recentActivity`, and refreshes aggregate `User.learningStats`.
3. **Personalized AI Tutoring, Quizzes & Assignments**:
   - Every `/api/ai/*` endpoint passes through `requireApiAuth` and a per-user sliding-window rate limiter (`rateLimiter.js`).
   - `aiRoutes.js` fetches the authoritative lesson/module content from MongoDB **plus** the student's `User.profile.experienceLevel` and `User.preferences` (`teachingStyle`, `quizDifficulty`).
   - `groqService.js` invokes Groq with automatic retry/backoff on transient `429`/`5xx` errors and model fallback across configured models (`GROQ_MODEL` -> fallback chain).
   - For **Lesson Tutor**, `POST /api/ai/chat` streams chunks back as `text/event-stream` (`data: {"token":"..."}`) consumed incrementally by `streamTutorChat()` in the browser.

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Frontend (`/client`)** | React 18, Vite, Tailwind CSS, React Router v6, Axios, Lucide React, `react-markdown`, `remark-gfm`, `@clerk/react` (Core 3) |
| **Backend (`/server`)** | Node.js (ESM), Express.js, Mongoose ODM, `@clerk/express` (Core 3), `groq-sdk`, `cors`, `dotenv` |
| **Database** | MongoDB / MongoDB Atlas (`User`, `Course`, `Progress` collections) |
| **Hosting** | Vercel (Frontend SPA) + Render (Backend REST API) |

---

## Project Structure

```text
EduBuddy/
├── .gitignore
├── README.md
├── client/                         # React + Vite frontend (deployed on Vercel)
│   ├── public/
│   │   └── favicon.svg
│   ├── src/
│   │   ├── components/
│   │   │   ├── AITutorSidebar.jsx  # Streaming Lesson Tutor (desktop pane / mobile drawer)
│   │   │   ├── AssignmentPanel.jsx # Challenge generator & automated rubric evaluator
│   │   │   ├── CourseCard.jsx      # Standardized 16:9 course card
│   │   │   ├── CuratedResourcesPanel.jsx # Progress-tailored study notes & reading
│   │   │   ├── Footer.jsx          # Multi-column public footer
│   │   │   ├── LearningProfileTab.jsx # Custom tab inside Clerk UserProfile
│   │   │   ├── MarkdownRenderer.jsx # GFM markdown, tables & copyable code blocks
│   │   │   ├── MobileBottomNav.jsx # Safe-area bottom nav for < md viewports
│   │   │   ├── Navbar.jsx          # Sticky top header with theme toggle & UserButton
│   │   │   ├── ProtectedRoute.jsx  # Clerk auth guard
│   │   │   ├── QuizPanel.jsx       # Interactive MCQ generator & grader
│   │   │   └── Skeletons.jsx       # Loading skeletons for Catalog, Dashboard, Player
│   │   ├── context/
│   │   │   ├── ThemeContext.jsx    # Light/Dark mode state & localStorage persistence
│   │   │   └── ToastContext.jsx    # Bottom-right toast notifications
│   │   ├── lib/
│   │   │   ├── api.js              # Axios client, auth headers & SSE stream helper
│   │   │   ├── clerkConfig.js      # Clerk appearance & profile UI cleanup rules
│   │   │   └── useDocumentTitle.js # Dynamic per-route document.title hook
│   │   └── pages/
│   │       ├── AuthPages.jsx       # /sign-in, /sign-up, /profile
│   │       ├── CatalogPage.jsx     # /courses
│   │       ├── CourseDetailPage.jsx# /courses/:id
│   │       ├── CoursePlayerPage.jsx# /learn/:courseId
│   │       ├── DashboardPage.jsx   # /dashboard
│   │       └── HomePage.jsx        # /
│   ├── .env.example
│   └── vercel.json                 # SPA rewrite rule for client-side routing
└── server/                         # Express REST API (deployed on Render)
    ├── src/
    │   ├── config/db.js            # Mongoose connection setup
    │   ├── middleware/
    │   │   ├── auth.js             # Clerk JWT auth & MongoDB user sync
    │   │   ├── errorHandler.js     # ApiError & centralized JSON error middleware
    │   │   └── rateLimiter.js      # Sliding-window per-user AI rate limiter
    │   ├── models/
    │   │   ├── Course.js           # Courses, embedded modules & lessons
    │   │   ├── Progress.js         # Completed lessons, quiz scores, assignments, activity
    │   │   └── User.js             # Clerk user sync, profile, AI preferences & stats
    │   ├── routes/
    │   │   ├── aiRoutes.js         # /api/ai/*
    │   │   ├── authRoutes.js       # /api/auth/*
    │   │   ├── courseRoutes.js     # /api/courses/*
    │   │   ├── progressRoutes.js   # /api/progress/*
    │   │   └── userRoutes.js       # /api/users/profile
    │   ├── seeds/
    │   │   ├── seedCourses.js      # CLI & programmatic idempotent database seeder
    │   │   └── seedData.js         # 4 sample courses (DSA, Full-Stack, ML, System Design)
    │   ├── services/groqService.js # Groq streaming, JSON-mode quizzes, grading & notes
    │   ├── utils/statsHelper.js    # Aggregate learningStats recalculation
    │   └── index.js                # Express entrypoint & auto-seed on boot
    └── .env.example
```

---

## REST API Reference

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | Server health, Clerk & Groq config check |
| `POST` | `/api/auth/sync` | Clerk JWT | Sync authenticated Clerk user into MongoDB |
| `GET` | `/api/auth/me` | Clerk JWT | Fetch current user profile & enrolled courses |
| `POST` | `/api/auth/webhook` | Webhook | Handle Clerk `user.created` / `user.updated` events |
| `GET` | `/api/users/profile` | Clerk JWT | Load user learning profile & AI preferences |
| `PUT` | `/api/users/profile` | Clerk JWT | Update bio, links, teaching style, quiz difficulty & goals |
| `GET` | `/api/courses` | Public | List courses (`?search=`, `?category=`, `?difficulty=`) |
| `GET` | `/api/courses/:id` | Public | Get course details & syllabus by ID or slug |
| `POST` | `/api/courses/seed` | Public | Seed sample courses (`?force=true` to re-seed) |
| `POST` | `/api/courses/:id/enroll` | Clerk JWT | Enroll user in course and initialize `Progress` |
| `GET` | `/api/progress` | Clerk JWT | Dashboard summary (all course progress, quizzes, activity) |
| `GET` | `/api/progress/:courseId` | Clerk JWT | Fetch or initialize progress for a course |
| `POST` | `/api/progress/update` | Clerk JWT | Mark a lesson complete/incomplete and update stats |
| `POST` | `/api/ai/chat` | Clerk JWT | Stream lesson-grounded Lesson Tutor response (SSE) |
| `POST` | `/api/ai/generate-quiz` | Clerk JWT | Generate 5–10 MCQs in strict JSON mode |
| `POST` | `/api/ai/submit-quiz` | Clerk JWT | Grade quiz, return explanations & persist score |
| `POST` | `/api/ai/generate-assignment` | Clerk JWT | Generate module-level coding/written assignment |
| `POST` | `/api/ai/evaluate-assignment` | Clerk JWT | Grade assignment submission against rubric |
| `POST` | `/api/ai/curate-resources` | Clerk JWT | Generate progress-tailored study notes & reading |

---

## Local Development Setup

### Prerequisites
- Node.js `>= 20.0.0`
- MongoDB Atlas URI (or local MongoDB instance)
- Clerk account (Publishable & Secret keys)
- Groq API key

### 1. Backend (`/server`)
```bash
cd server
cp .env.example .env
# Fill in MONGODB_URI, CLERK_SECRET_KEY, CLERK_PUBLISHABLE_KEY, GROQ_API_KEY, CLIENT_URL
npm install
npm run seed   # Optional: server also auto-seeds on boot if courses collection is empty
npm run dev
```

### 2. Frontend (`/client`)
```bash
cd client
cp .env.example .env
# Fill in VITE_CLERK_PUBLISHABLE_KEY and VITE_API_URL=http://localhost:5000/api
npm install
npm run dev
```

---

## Production Deployment (Vercel + Render)

- **Backend (Render)**:
  - Root directory: `server` · Build: `npm install` · Start: `npm start` · Health check: `/api/health`
  - Environment variables: `MONGODB_URI`, `CLERK_SECRET_KEY`, `CLERK_PUBLISHABLE_KEY`, `GROQ_API_KEY`, `GROQ_MODEL`, `CLIENT_URL` (`https://edubuddy-client-iota.vercel.app`)
- **Frontend (Vercel)**:
  - Root directory: `client` · Framework: `Vite` · Build: `npm run build` · Output: `dist` (`vercel.json` handles SPA rewrites)
  - Environment variables: `VITE_CLERK_PUBLISHABLE_KEY`, `VITE_API_URL` (`https://<your-render-service>.onrender.com/api`)
