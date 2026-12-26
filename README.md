# Yukti

Yukti is an open-source placement preparation workspace. The React client connects to a Node.js API, Supabase Authentication and a private PostgreSQL schema.

## Local development

Requires Node.js 22.14 or later and npm.

    npm ci
    npm run dev

Open http://localhost:3000. The API runs locally on port 8787. Copy .env.example to .env.local and set the public Supabase project URL and publishable key. Configure DATABASE_URL for the backend using a dedicated database role. The application uses SQLite for local development if DATABASE_URL is absent, and hosted PostgreSQL when it is present.

The database URL and any service-account secrets belong in local ignored environment files or your deployment's secret store. Only the explicitly public VITE_ variables are exposed to the browser.

## Supabase setup

Register a Supabase project, enable email/password confirmation and set the site URL to http://localhost:3000. Add localhost and 127.0.0.1 redirect URLs during development. For Google sign-in, configure an OAuth web client in Google Cloud with the Supabase callback URL as its authorized redirect URI, then add its client ID and client secret to Supabase Authentication > Sign In / Providers > Google.

The app uses PKCE and supports the OAuth 2.1 consent route at /oauth/consent and password recovery at /auth/reset. OAuth clients must be registered with Supabase before using the consent flow.

Apply server/supabase-schema.sql using the Supabase SQL editor. Provision a dedicated backend login role with no superuser, createdb, createrole or replication privileges. Grant it USAGE on schema yukti, SELECT, INSERT, UPDATE and DELETE on schema yukti tables, and USAGE and SELECT on the sequences. Store its password in DATABASE_URL securely. The schema is private and has no grants for anonymous or authenticated website clients. The backend verifies each Supabase access token and uses the verified account UUID to authorize private data.

The bundled server/supabase-ca.crt is Supabase's public CA certificate. The PostgreSQL driver validates the TLS chain and hostname. For a different Postgres host, provide the trusted CA file through YUKTI_DATABASE_CA. Keep TLS validation enabled.

## Features and content

Student onboarding collects name, email, college, programme, graduation year, target role, timeline, daily study minutes and start date. Verified email and complete profile are required by the API. Progress, reviews, settings, code drafts, resume fields, community posts, candidate reports and moderation records persist in the database.

The curriculum has 157 topics, including 43 structured teaching units and 114 recall references, worked examples, exercises and 373 topic assessment questions, plus 27 existing subject questions. The deterministic planner generates a daily and weekly schedule for 30 days or 3, 6 or 12 calendar months, selects content by engineering branch, prioritizes role-relevant material and adapts to recorded recall/application checks and due reviews. Students can change their branch under My roadmap while retaining their recorded practice and assessment history. The Knowledge Hub and source library default to that branch, with other disciplines available for exploration. The engineering tracks provide beginner, intermediate and advanced samples for AI, electronics, electrical, mechanical, civil, chemical, aerospace, robotics, biomedical, materials, environmental, industrial, energy and textile engineering. The dashboard includes a branch library and the visual lab includes guided concept walkthroughs, deterministic algorithm simulations and mathematical models. Employer tracks combine original technical practice with official careers links; reviewed interview reports retain their provenance. Full lessons and answer submissions require an enrolled account; public visitors receive only subject summaries. Badges and streaks are derived from recorded answers. Optional curated sources, company preparation tracks and employer links remain available. Interview reports and technical doubts require moderation. The source monitor checks approved HTTPS metadata, revalidates redirects, queues potential updates for review and runs daily while the API runs.

    npm run pipeline

Grant a completed student's Supabase user UUID moderator access.

    npm run admin -- <Supabase user UUID>

Code Studio parses synchronous JavaScript locally, automatically captures statement-level execution and variable changes, displays source lines and runtime errors, and runs in an isolated sandbox iframe and worker with network restrictions and execution limits.

## Testing

    npm test
    npm run build

The unit tests use an isolated SQLite database and simulated verified identities to test server-side permissions, grading, review scheduling, moderation and the content pipeline.

Live browser integration tests require a development Supabase project, an explicitly configured server-side test admin key, Python Playwright and pypdf, and a Chromium browser. Start the development server, set YUKTI_SUPABASE_TEST_ADMIN_KEY in the local ignored environment, and run:

    python tests/live_auth_browser.py

The test harness provisions verified temporary accounts without sending email, exercises authenticated student workflows, then deletes the test accounts and associated student records. Tests are intended only for a development project. Google account login requires configuring the provider and using a real Google account.

## Production

Use TLS, persistent PostgreSQL backups, the actual HTTPS site URL and redirect allowlist, and a same-origin reverse proxy that routes /api to the API. Configure YUKTI_ORIGINS to the deployed origin and NODE_ENV=production. The starter source monitor is conservative about restricted sources. For multiple API workers, use distributed rate limiting.

The code is MIT-licensed. External resources retain their original authors' terms and attribution.

## Teaching edition

The signed-in dashboard shows a branch-specific recommended lesson, scheduled sessions and recorded assessment evidence. The Knowledge Hub separates authored teaching units, recall references and planned syllabus coverage. Lesson URLs can be reopened directly. Every teaching unit has objectives, vocabulary, concept explanations, worked steps, a guided visual, misconceptions, practice and scored application checks. These author editions still require independent technical and pedagogical review before production publication. Lesson duration is bounded by available content. See LEARNING_REBUILD.md, CURRICULUM.md, CONTENT_SCHEMA.md and COMPANY_RESEARCH.md.
