# Verification report

Executed on Windows on 2026-12-09. Initial tests ran without a Gemini key; a later live test with a user-supplied server-side key succeeded (HTTP 200).

## Automated backend tests

Command (portable Python in this workspace):

```powershell
$env:TEST_DATABASE_URL = "postgresql+psycopg://weatherwise@127.0.0.1:55432/weatherwise"
.\.tools\python\python.exe -m pytest -c backend/pytest.ini backend/tests -q
```

Result: **18 passed** with one dependency deprecation warning about Starlette's AnyIO BlockingPortal alias. No failing or skipped tests in the database-enabled run.

Coverage: invalid/oversized date ranges, coordinate bounds, ambiguous/missing locations, archive/forecast boundary merge, incomplete arrays and null preservation, provider errors and timeouts, request validation, CORS, missing Gemini key, mocked Gemini evidence and upstream failure handling, real PostgreSQL create/read/update/delete, both export formats, CSV formula neutralization, persistence across new DB connections, and preservation of the prior record after a failed update.

Fixtures contain synthetic test data only. PostgreSQL integration runs in a uniquely named test schema and removes that schema afterwards. The test suite does not establish live Gemini model quality or account access.

## Frontend checks

- `npm run typecheck`: passed.
- `npm run build`: passed with Next.js 16.5.1; dashboard, planner, history, about and the framework not-found route generated successfully.
- `npm audit`: **0 vulnerabilities** after updating Next.js and Recharts.
- Production server started on localhost:3000, connected to FastAPI on localhost:8001.

## Live service and persistence checks

- Open-Meteo current weather: New Delhi and London successfully retrieved and displayed.
- Ambiguous city search: London returned ten distinct suggestions; UK selection displayed London weather.
- Postal code `10001`: returned real results including New York, Cáceres and Troyes.
- Coordinates: New Delhi decimal coordinates retrieved weather.
- Mixed archive/forecast request: 2026-12-01 through 2026-12-10 returned all ten days from both provider endpoints without missing data in that response.
- Historical record: 2026-01-01 through 2026-01-03 fetched live and persisted in PostgreSQL 17.5.
- Restarted the isolated PostgreSQL server: the historical record remained accessible.
- Restarted FastAPI: the same record remained accessible. Health returned `status: ok`, `database: connected`, `ai_enabled: false`.
- CSV endpoint returned HTTP 200 with an attachment filename and real daily rows; JSON included the complete saved provider responses.

One real historical record is intentionally retained in the local verification database. It is not a fixture injected into the application and is not bundled into the source.

## Browser checks

Integrated browser:

- Live dashboard, five-day forecast, temperature chart and map rendered.
- London planner preview for three days, save to history, edit to four days and update, then confirmed deletion worked.
- No-key AI message displayed while weather remained available.
- About page displayed Aaryan Arora and the sourced PM Accelerator description.

Independent headless Google Chrome using Playwright:

- Desktop dashboard loaded with five forecast cards.
- Browser geolocation passed using simulated device coordinates and real Open-Meteo data. Physical GPS acquisition was not tested.
- At 390px viewport width, the document had no horizontal overflow.
- CSV **and JSON files actually downloaded** with the expected filenames; CSV contents included daily weather fields.
- About-page navigation passed, with no browser JavaScript errors in the smoke flow.
- Four OpenStreetMap tile images loaded; map zoom-in control worked.
- Desktop screenshot visually inspected.

The integrated browser's pointer-stability wait and download event timed out during some automation steps. Independent Chrome successfully exercised standard clicks/downloads; keyboard activation also completed the integrated-browser edit/delete flow. An initial smoke-script About assertion ran before navigation completed; waiting for the destination link fixed that test timing issue. These were verification-tool timing issues, not concealed application failures.

## Not verified / remaining manual steps

- Live Gemini follow-up: the old gemini-2.5-flash model returned HTTP 404 for a new account. Google recommended gemini-3.5-flash-lite; updating the model and restarting the backend produced a successful live weather recommendation (HTTP 200). Generated-output quality across other requests has not been comprehensively evaluated.
- Docker Compose execution: Docker was unavailable. The same persistence behavior was tested with an isolated local PostgreSQL server.
- Actual hardware geolocation and permission prompts: browser/device dependent.
- Full assistive-technology audit, all possible locations/date ranges, and production load/security testing were not performed.
- Record and upload the demo video using the supplied script; no video was generated.

Core application features are implemented. Authentication, migrations for existing databases, pagination and public hosting are outside this assessment implementation.
