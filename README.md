# HireHub – Job & Internship Portal

A full-stack job portal with separate Recruiter and Job Seeker roles.
Backend: Django REST Framework + PostgreSQL. Frontend: React (Vite).

**Live demo:** https://hirehub-frontend-lovat.vercel.app
**API docs (Swagger):** https://hirehub-nhsn.onrender.com/api/docs/

>  The backend runs on Render's free plan, which sleeps when idle.
> The first request can take ~50 seconds; after that it's fast.

## Try it
Registration emails are off on the free hosting plan, so please use these demo accounts.
The company and jobs are sample data.

| Role | Username | Email | Password |
|---|---|---|---|
| Recruiter | demo_recruiter | demo.recruiter@example.com | Demo@1234 |
| Job Seeker | demo_seeker | demo.seeker@example.com | Demo@1234 |

## Features
- JWT authentication with token refresh, and role-based access with custom DRF permission classes
- Recruiters: create companies, post/edit/delete jobs, review applications, dashboard with stats
- Job seekers: search and filter jobs, apply, track application status, upload a PDF resume
- Hiring pipeline: Applied → Under Review → Shortlisted → Accepted/Rejected (invalid moves are rejected)
- In-app notifications for new applications and status changes
- Email verification and password reset with hashed 6-digit OTPs, expiry and a 5-attempt lockout
- Search, filters and pagination; API documented with Swagger (drf-spectacular)

## Tech stack
Django · Django REST Framework · Simple JWT · PostgreSQL (Neon) · React + Vite · Gunicorn · WhiteNoise · Render · Vercel

## How it's deployed
Browser → Vercel (React) → `/api/*` rewrite → Render (Django + Gunicorn) → Neon (PostgreSQL)

The Vercel rewrite keeps API calls on the same origin, so there are no CORS issues and the refresh-token cookie works.

## Run locally
```bash
git clone https://github.com/Ruchi15-coder/HireHub.git
cd HireHub/core
python -m venv venv
venv\Scripts\activate        # macOS/Linux: source venv/bin/activate
pip install -r requirements.txt
```
Create `core/core/.env`:
```
SECRET_KEY=any-long-random-string
DEBUG=True
EMAIL_HOST_USER=your-gmail@gmail.com
EMAIL_HOST_PASSWORD=your-gmail-app-password
```
Then:
```bash
python manage.py migrate
python manage.py runserver
```
Without `DATABASE_URL` it uses SQLite locally.