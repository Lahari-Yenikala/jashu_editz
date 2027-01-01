# jashu__editz — Create. Edit. Express.

Production-grade online short-form video editing platform for Instagram Reels and YouTube Shorts.

## Tech Stack

- **Frontend:** React 19, Vite, TypeScript, Tailwind CSS, React Router, Zustand, Lucide React, HTML5 Video API
- **Backend:** Node.js, Express 5, TypeScript, Zod, Helmet, CORS, Rate Limiting
- **Database:** PostgreSQL (`pg` + Drizzle ORM + SQL Migrations in `migrations/0001_initial.sql`), with embedded PGlite fallback for local development when `DATABASE_URL` is unset
- **Video Engine:** Server-side FFmpeg (`ffmpeg-static` & `ffprobe-static`) for metadata extraction, thumbnail generation, and MP4 rendering (720p/1080p, 30/60 FPS)
- **AI Studio:** Official `@google/genai` SDK (Gemini) for captions, hashtags, titles, hooks, scripts, and content improvements

## Quick Start

1. Install dependencies:
   ```bash
   npm install
   ```

2. Configure environment variables by copying `.env.example` to `.env` and filling in:
   - `DATABASE_URL` (PostgreSQL connection string; optional in local dev)
   - `SESSION_SECRET` (required in production)
   - `GEMINI_API_KEY` (required for AI Assistant generation)
   - `ADMIN_EMAIL` & `ADMIN_PASSWORD` (optional to seed an admin account on startup)

3. Run in development:
   ```bash
   npm run dev
   ```
   - Frontend: http://localhost:5173
   - Backend API: http://localhost:5000

4. Build & run in production:
   ```bash
   npm run build
   npm start
   ```

5. Run automated tests:
   ```bash
   npm run test:api
   ```

## Business Contact

- Phone / WhatsApp: **9866198903** (`+91 9866198903`)
