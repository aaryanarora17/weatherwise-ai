# WeatherWise AI

**Aaryan Arora · PM Accelerator AI Engineer Intern technical assessment**

A responsive weather dashboard and planner built with Next.js, TypeScript, Tailwind CSS, FastAPI, Pydantic, PostgreSQL, SQLAlchemy, Open-Meteo, Gemini, Leaflet/OpenStreetMap, Recharts, and Lucide.

## Features

- City/postal-code/coordinate search with explicit location suggestions and browser geolocation.
- Current model-based temperature, humidity, feels-like temperature, wind, five-day forecast, daily highs/lows, sunrise/sunset, and hourly temperature chart.
- Interactive maps, mobile layouts, keyboard-accessible controls, chart data tables, loading and failure states.
- Historical and future date-range previews, up to 31 days per request.
- PostgreSQL create/read/update/delete with complete original request and provider responses, timestamps, and rollback on failed updates.
- CSV daily-row export and full-fidelity JSON export.
- Optional Gemini summaries, clothing/activity/travel recommendations, and natural-language questions using server-fetched weather evidence.
- About page with developer attribution and a sourced PM Accelerator description.

No fabricated weather or production fallback fixtures are used. Automated tests use explicitly synthetic fixtures.

## Prerequisites

- Node.js **22.16+** (or a supported newer LTS), npm.
- Python **3.12+** (3.12 used for verification).
- PostgreSQL **17** locally, or Docker Desktop with Docker Compose.
- Internet access to Open-Meteo and OpenStreetMap; Gemini is optional.

Run the following from this repository root in Windows PowerShell. On systems where script execution is restricted, use `npm.cmd` and invoke the virtual environment Python directly as below.

### 1. PostgreSQL

The optional Compose setup starts **only PostgreSQL**, bound to localhost with a persistent named volume:

```powershell
docker compose up -d db
docker compose ps
```

Development defaults: database/user/password all `weatherwise`, port `5432`. Set `POSTGRES_PASSWORD` before the first initialization to customize the password, and use the same password in `DATABASE_URL`. Changing the environment does not change an already initialized database password. Do not use these development credentials for public deployment.

Without Docker, install PostgreSQL, create a database named `weatherwise` and an application role, and set its connection URL below. Do not delete the Compose volume if you want to keep saved records.

### 2. Backend — PowerShell terminal 1

```powershell
cd backend
py -3.12 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
Copy-Item .env.example .env
# Edit .env if your PostgreSQL credentials or port differ.
.\.venv\Scripts\python.exe -m uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

Do not copy the example over an existing configured `.env`. Backend docs: http://localhost:8000/docs. Health: http://localhost:8000/health.

Tables are created at startup. If PostgreSQL is unavailable, the dashboard and unsaved planner still work; saved-record routes return 503. Start the database and restart the backend to create tables. This project targets a fresh database; it does not silently migrate unrelated or older schemas.

### 3. Frontend — PowerShell terminal 2

```powershell
cd frontend
Copy-Item .env.example .env.local
npm.cmd ci
npm.cmd run dev
```

Open **http://localhost:3000**. For a production build:

```powershell
npm.cmd run build
npm.cmd run start
```

`NEXT_PUBLIC_API_URL` is embedded at build time. Rebuild after changing it. If port 8000 is occupied, run the backend with `--port 8001`, set the frontend API URL to `http://localhost:8001`, and rebuild/restart the frontend.

### Existing verification environment in this workspace

Portable runtimes were downloaded under ignored `.tools/` because the usual runtime commands were unavailable. The local, ignored backend configuration uses PostgreSQL on **55432**, backend **8001**, and frontend **3000**. These verification tools and local configuration are not submission dependencies.

To restart this exact local environment from the root:

```powershell
# Only if this isolated database is stopped:
.\.tools\pgsql\bin\pg_ctl.exe -D .tools/pgdata -l .tools/postgres.log -o "-p 55432 -h 127.0.0.1" start

# Backend terminal:
.\.tools\python\python.exe -m uvicorn main:app --app-dir backend --host 127.0.0.1 --port 8001

# Frontend terminal:
$env:PATH = "$PWD\.tools\node-v22.16.0-win-x64;" + $env:PATH
cd frontend
npm.cmd run start -- --hostname 127.0.0.1 --port 3000
```

The isolated verification database uses local trust authentication and binds only to 127.0.0.1; use the normal password-based setup above for your own installation.

## Environment variables

| Variable | Location | Purpose |
|---|---|---|
| DATABASE_URL | backend/.env | SQLAlchemy PostgreSQL URL using `postgresql+psycopg://` |
| CORS_ORIGINS | backend/.env | Comma-separated frontend origins; defaults localhost and 127.0.0.1:3000 |
| GEMINI_API_KEY | backend/.env | Optional, server-only Google API key |
| GEMINI_MODEL | backend/.env | Defaults `gemini-3.5-flash-lite`; use a model available to your account |
| NEXT_PUBLIC_API_URL | frontend/.env.local | Public backend base URL; never put secrets here |

Get an optional key from [Google AI Studio](https://aistudio.google.com/apikey), set it only in backend/.env, and restart the backend. No key is required for either mandatory assessment. Gemini receives the selected location, date range, retrieved daily weather and question. API keys are sent in a server-side header and are not returned to the browser.

## Architecture

```text
frontend/
  app/                 Dashboard, planner, history, about; shared layout and styles
  components/          Search, weather cards, chart, map, planner, AI, navigation
  lib/                 Typed HTTP helper and weather formatting
  types/               Shared weather/request/record types
  public/              Static assets
  package.json
  package-lock.json
  .env.example
backend/
  routers/             Weather, records/export, optional AI
  services/            Open-Meteo HTTP, geocoding, validation, archive/forecast merge
  models/              PostgreSQL weather record (JSONB request and provider data)
  schemas/             Pydantic request/response validation
  tests/               Service, API, and PostgreSQL integration tests
  main.py              Application lifecycle, CORS, database error handling
  database.py          Engine/session management
  config.py            Environment-based settings
  requirements.txt
  .env.example
docs/
  implementation-plan.md
  provider-notes.md
  assessment-checklist.md
  demo-script.md
  verification.md
docker-compose.yml
README.md
```

Browser → FastAPI → Open-Meteo. FastAPI → PostgreSQL for saved records. Optional AI re-fetches evidence on the server before calling Gemini; the browser cannot substitute fabricated weather evidence. Leaflet loads public OpenStreetMap tiles directly. Database writes occur only after location and weather retrieval succeed. There is no authentication, Redis, microservice split, or unnecessary infrastructure.

## API

Interactive schemas and sample requests are available at `/docs`.

| Method | Endpoint | Purpose |
|---|---|---|
| GET | /health | Database and AI configuration status (status may be degraded) |
| GET | /api/locations?q=London | Up to 10 city/postal-code/coordinate suggestions |
| GET | /api/limits | Earliest/latest supported dates and maximum request length |
| GET | /api/weather?latitude=28.6139&longitude=77.209 | Current, hourly and five-day weather |
| POST | /api/planner | Preview date-range weather without saving |
| POST | /api/records/ | Fetch and save a record, returns 201 |
| GET | /api/records/ | List saved records, newest first |
| GET | /api/records/{id} | Retrieve one record |
| PUT | /api/records/{id} | Replace location/dates and refresh weather atomically |
| DELETE | /api/records/{id} | Delete a record |
| GET | /api/records/export?format=csv | One row per saved record/day, missing values blank |
| GET | /api/records/export?format=json | Complete requests, provider responses and metadata |
| POST | /api/ai | Optional weather-grounded recommendations/Q&A |

Planner/create/update body:

```json
{
  "location": "51.5085, -0.1257",
  "start_date": "2026-01-01",
  "end_date": "2026-01-03"
}
```

For named places, first call `/api/locations`, then pass the selected name as `location` and its `id` as `location_id`. Ambiguous queries return 409 with suggestions, never silently select the first city. Coordinate input is latitude, longitude in decimal degrees. Postal-code coverage depends on Open-Meteo/GeoNames; a nearby city or coordinates is the fallback.

AI accepts the same fields plus an optional `question` (3–1000 characters). When no key exists it returns `available: false` and a helpful explanation. API errors use `detail`: 404 location/record missing, 409 ambiguous place, 422 invalid input/unavailable weather, 502 upstream failure, 503 database unavailable, 504 upstream timeout.

CSV uses Celsius, km/h, millimetres, WMO weather codes and local sunrise/sunset timestamps, with timezone per row. Potential spreadsheet formula prefixes in text fields are neutralized. JSON is the lossless export, including raw provider responses.

## Provider limits and data meaning

- Historical API: from **1940-01-01**. Reanalysis, not direct observations.
- Forecast API: up to **16 calendar days including today**; this app accepts through UTC today + 15.
- Archive is used before UTC today − 5 days; recent days and future dates use forecast. Crossing ranges are split and merged without duplicate dates.
- Application cap: **31 inclusive days** per plan. This cap bounds API/database/AI payload sizes, not the provider's total historical coverage.
- Null values remain null. Entirely unavailable daily temperatures cause a clear error; partial gaps are labelled.
- Open-Meteo may change availability or return provider failures even inside documented limits.
- Weather updates on page load/location selection; this is not a streaming station feed.

Official sources and date-boundary reasoning: [provider notes](docs/provider-notes.md).

## Tests

From the root, with the backend environment installed:

```powershell
.\backend\.venv\Scripts\python.exe -m pytest -c backend/pytest.ini backend/tests -q

# Include real PostgreSQL integration (requires CREATE SCHEMA privilege):
$env:TEST_DATABASE_URL = "postgresql+psycopg://weatherwise:weatherwise@localhost:5432/weatherwise"
.\backend\.venv\Scripts\python.exe -m pytest -c backend/pytest.ini backend/tests -q

cd frontend
npm.cmd run typecheck
npm.cmd run build
npm.cmd audit
```

Integration tests create and remove a uniquely named test schema; they do not drop your database or production tables. Without TEST_DATABASE_URL the database test is explicitly skipped. [Actual verification results](docs/verification.md) distinguish automated fixtures from live network and browser checks.

## Submission materials

- [Assessment checklist](docs/assessment-checklist.md)
- [1–2 minute demo script](docs/demo-script.md)
- [Implementation plan](docs/implementation-plan.md)
- [Verification report and limitations](docs/verification.md)

Submit application source, lockfile and docs. Exclude local credentials, `.tools`, virtual environments, node_modules, .next, and editor metadata folders. The demo script is ready; recording/uploading the video is a manual submission step.

## PM Accelerator

PM Accelerator provides product management and AI product management training, mentorship and career coaching. Its official site describes individual and company programs, practical AI projects and interview preparation, and identifies Dr. Nancy Li as head coach. Source: [PM Accelerator](https://www.pmaccelerator.io/), reviewed 2026-12-09. This is an independent assessment submission, not an official PM Accelerator product.

## Limitations

A live Gemini recommendation was verified successfully with a user-supplied server-side key (HTTP 200). Model access, quotas and generated-output quality depend on Google and your account. Prompt grounding reduces but cannot guarantee elimination of hallucinations. External weather/geocoding/map services require internet; no fake/offline weather is substituted. No authentication is included as requested: keep the assessment instance local/private. List/export endpoints currently return all records; pagination and migrations are future improvements for larger deployments. Docker Compose configuration is provided; Docker itself was unavailable for execution here.

