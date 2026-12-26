# Careerly AI API

Express API for student accounts, career-profile data, and placement
applications. Student accounts, profiles, resume-analysis results, sample
opportunities, and application statuses are stored in MongoDB. Uploaded resumes
are stored in the private `uploads` directory and are not served as public
static files.

## Source layout

- `src/routes/` maps HTTP methods and paths to API handlers.
- `src/api/` handles request validation, application logic, and response shapes.
- `src/middleware/` contains authentication, rate limiting, uploads, and error handling.
- `src/models/` contains MongoDB persistence operations.
- `src/services/` contains career recommendation and job-matching logic.
- `src/app.js` configures Express and mounts the routes.

## Setup

From the project root, install and start the API:

```powershell
Set-Location server
npm install
Copy-Item .env.example .env
```

Edit `server/.env` and replace `JWT_SECRET` with a random value of at least 32
characters. Set a separate random `ADMIN_SETUP_KEY` to enable the one-time
administrator setup page at `/admin/setup`. Generate each secret with:

```powershell
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

Start the API:

```powershell
npm run dev
```

MongoDB must be running and reachable at `MONGODB_URI`. The defaults connect
to `mongodb://127.0.0.1:27017` and use the `careerly_ai` database. Configure
`MONGODB_URI`, `MONGODB_DATABASE`, and `UPLOAD_DIR` in `.env` when deploying.

### Importing an existing SQLite database

The importer copies existing records into MongoDB using stable IDs and
upserts, so it can be safely rerun. It opens the SQLite source read-only and
does not delete or modify it. Back up the SQLite file before migration and
verify the imported records before switching deployments:

```powershell
$env:DATABASE_PATH = "C:\path\to\careerly.sqlite"
npm run migrate:sqlite
```

The importer uses `MONGODB_URI` and `MONGODB_DATABASE` from `.env` (or their
local defaults). `better-sqlite3` remains installed only to support this
one-time migration.

In a second terminal, start the Vite client:

```powershell
Set-Location client
npm install
npm run dev
```

Vite forwards `/api` requests to `http://localhost:4000`. For a separately
hosted frontend, set `VITE_API_BASE_URL` in the client build environment to the
API origin. Configure `PORT`, `CLIENT_ORIGIN`, and `UPLOAD_DIR` in the server `.env` when
deploying. Use HTTPS in production so session cookies
are marked secure. Set `CLIENT_ORIGIN` to the exact deployed frontend origin.

## Endpoints

- `GET /api/health` — API health check.
- `POST /api/auth/register` — creates an account and starts a session.
- `POST /api/auth/login` — verifies credentials and starts a session.
- `POST /api/auth/logout` — clears the session cookie.
- `GET /api/auth/me` — returns the signed-in student.
- `GET /api/student/overview` — profile completion and placement summary.
- `GET/PUT /api/student/profile` — read or update education, goals, skills, and interests.
- `POST/GET /api/student/resume-analysis` — analyze pasted resume text and retrieve the latest result.
- `GET /api/student/assessment` — coordinate career agents and combine guidance, gaps, jobs, and learning recommendations.
- `GET /api/student/guidance` — rank career directions from profile and resume keywords.
- `GET /api/student/skill-gap?role=...` — compare recognized skills with a target role.
- `GET /api/student/jobs` — return ranked sample opportunities and personalized
  search context for external job portals.
- `GET /api/student/learning-path?role=...` — create a personalized roadmap that
  covers each missing skill for the selected role and includes a free YouTube
  tutorial with its title, channel, difficulty, and video duration.
- `GET /api/student/applications` — list the signed-in student's placement applications.
- `POST /api/admin/bootstrap` — create the first administrator with `ADMIN_SETUP_KEY`.
- `GET /api/admin/overview` — view placement metrics, recent students, and applications.
- `DELETE /api/admin/students/:id` — delete a student account, profile, and resume analyses. Existing placement applications remain in admin records and are unlinked from the student.
- `PATCH /api/admin/applications/:id` — update an application's placement status.
- `DELETE /api/admin/applications/:id` — admin-only removal of an application and its uploaded resume.
- `POST /api/applications` — accepts `name`, `email`, `role`, and a `resume`
  file as multipart form data. PDF, DOC, and DOCX files up to 5 MB are accepted.

The session uses an HTTP-only, same-site cookie. Passwords are hashed with
bcrypt; raw passwords are never stored. Auth endpoints are rate limited.

## Career-engine scope

Career guidance, resume analysis, skill-gap scores, job matching, and learning
plans currently use a deterministic keyword-and-role framework in
`src/careerEngine.js`. The YouTube tutorials in learning plans are curated
resources; role matching remains keyword based. The Naukri link opens a
role-, skill-, qualification-, and location-aware live search; the Skill India
Digital Hub link opens its official portal. Careerly AI's in-dashboard job
records are illustrative sample data, not live vacancies, and external employer
eligibility is only confirmed on the original listing. No third-party AI
service or API key is used.

## Tests

```powershell
npm test
```

Tests use an isolated, uniquely named MongoDB database for each test and
require a reachable MongoDB instance. Set `MONGODB_URI` to the test instance
when running them.
