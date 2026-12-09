# WeatherWise AI demo script — approximately 1 minute 50 seconds

Before recording: start PostgreSQL, backend and frontend; check /health; ensure internet access. Use a current valid three-day date range. If Gemini is configured, verify it before recording; otherwise demonstrate its honest optional state.

**0:00–0:12 — Introduction / dashboard**
“Hi, I’m Aaryan Arora. This is WeatherWise AI, my PM Accelerator AI Engineer Intern assessment. It combines a Next.js dashboard with a FastAPI backend and PostgreSQL persistence.”

**0:12–0:32 — Assessment 1**
Search “London” and choose the UK suggestion. “Search accepts cities, postal codes and coordinates, with explicit choices for ambiguous locations. Browser geolocation is also supported. These are actual Open-Meteo conditions, including humidity, wind, feels-like temperature and sunrise and sunset.”
Point to the five-day forecast, chart and map. Briefly show the mobile layout.

**0:32–0:57 — Planner**
Open Weather Planner, choose a location and three dates, then Explore weather.
“The planner supports historical weather from 1940 and forecasts within the provider’s 16-day window. Date ranges are validated; ranges crossing the historical boundary use both endpoints. Missing values are never fabricated.”
Save to history.

**0:57–1:23 — Assessment 2**
Open History, view the saved record, edit its date range, preview and update. Download CSV and JSON, then delete the demo record with confirmation.
“The API provides complete CRUD. Original requests and full provider responses are stored in PostgreSQL. Updates fetch weather before committing, so provider failures preserve the existing record. JSON preserves the full response; CSV makes daily values easy to inspect.”
Optionally show /docs rather than waiting on another fetch.

**1:23–1:40 — Optional AI**
With a key, ask “What should I pack?” and show the answer.
“Gemini receives server-retrieved weather evidence, with dates and units. It can suggest clothing, activities and travel considerations.”
Without a key: click recommendations. “AI is optional; the app clearly explains when it isn’t configured, and all core features still work.”

**1:40–1:50 — Close**
Open About. “The About page credits me and cites PM Accelerator’s official website. The repository includes setup instructions, API documentation, automated tests and verified results. Thank you.”

Record actual results only. Do not claim a successful Gemini call if no API key is configured. Keep credentials and local environment files out of the recording.

