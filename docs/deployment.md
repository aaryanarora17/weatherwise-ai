# Vercel deployment

Deployment configuration is prepared; a live deployment must still be verified.

Vercel Services runs the Next.js frontend and FastAPI backend in one project.
Import the repository with its **repository root** as Root Directory and the
**Services** framework preset. The root `vercel.json` routes `/api/*`, `/health`,
`/docs`, and `/openapi.json` to Python and other paths to Next.js.

## Configuration

1. Sign in to Vercel and import your GitHub repository.
2. Connect a hosted PostgreSQL database, such as Neon, through Storage. Choose
   a plan explicitly before provisioning. Local PostgreSQL is not reachable by
   Vercel. Use separate databases for Preview and Production.
3. Set `DATABASE_URL` for the appropriate environment to the provider's PostgreSQL
   connection string with TLS enabled. Standard `postgresql://` URLs are accepted.
   The backend uses psycopg, disables prepared statements for transaction poolers,
   and avoids retaining a connection pool in each serverless instance.
4. Optionally set server-side `GEMINI_API_KEY` and
   `GEMINI_MODEL=gemini-3.5-flash-lite`. Never prefix the key with `NEXT_PUBLIC_`.
5. Leave `NEXT_PUBLIC_API_URL` **unset** on Vercel. Production uses same-origin
   API paths. Do not copy the local localhost URL into cloud settings.
6. Deploy a Preview, then check `/health` reports `database: connected`, test
   weather search, Planner create, History edit/export/delete and AI. Tables are
   created on backend startup. Only promote after these checks pass.

Use Node.js 22 and Python 3.12. The backend pins Python using `.python-version`.
Local environment files and portable tools are excluded from uploads and Git.

This assessment application has shared history without user authentication.
Anyone with deployment access can modify saved demo records. Store demo data only.
Deployment Protection controls access to preview URLs; ensure assessment reviewers
can access the final submission URL.

## CLI alternative (PowerShell)

```powershell
npm install -g vercel
vercel login
vercel link
# Configure the database and environment variables in the project dashboard.
vercel deploy
# After verifying the preview and configuring Production's database:
vercel deploy --prod
```

Official reference: [Python and Next.js with Vercel Services](https://vercel.com/kb/guide/python-backend-on-vercel).
