# Implementation plan

1. Inspect and reuse the existing backend from the sibling project; leave its source untouched.
2. Correct Open-Meteo queries, validate coordinates and dates, retain raw provider responses, and test archive/forecast boundary handling.
3. Register PostgreSQL CRUD routes, transactional updates, and database health reporting.
4. Build responsive Next.js dashboard, planner, history, and about pages.
5. Add complete JSON and spreadsheet-safe CSV exports.
6. Add Leaflet maps and optional server-only Gemini recommendations grounded in fetched data.
7. Run automated backend tests, TypeScript checks, production build, live provider and database checks, and browser smoke tests where available.
8. Document setup, verified results, limitations, assessment mapping, and a short demo script.

No credentials from the earlier project are retained. Editor metadata is unrelated and excluded from submission.
