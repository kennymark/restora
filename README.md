# Restora

**A PostgreSQL database backup manager.** Schedule, run, and manage Postgres backups. Restore with confidence when you need it.

Built with AdonisJS v6, Inertia.js, React 19, TypeScript, and Tailwind CSS. Includes authentication, teams & invitations, two-factor auth, session management, and an admin area with role-based page access.

**Status:** Incomplete — documentation and behavior may change.

## What's Included

### Backend (AdonisJS v6)

- **Framework**: AdonisJS v6 with TypeScript
- **Database**: Lucid ORM with SQLite (better-sqlite3); switchable to PostgreSQL, MySQL, etc.
- **Authentication**
  - Email/password login and logout with remember me
  - Password reset (forgot password flow with email tokens)
  - Google OAuth2 (Ally)
  - Redirect back to intended URL after login
- **Two-factor authentication (2FA)**: TOTP setup, enable/disable, verify, recovery codes
- **Sessions**: Session tagging for “active sessions” list; view and revoke sessions (single or all) via Settings. Supports cookie or database session store.
- **Teams & invitations**
  - Workspaces, workspace members and roles (owner, admin, member)
  - Invite by email with optional page-level access
  - Join flow (authenticated or guest sign-up via invite link)
- **Admin area**
  - Dashboard, Users (list/show/edit), Teams (members + invitations)
  - Page access gated by team membership and `pages` on admin team
- **Other**
  - Audits API (index, recent)
  - Notifications (in-app: list, mark read, delete)
  - Contact form (public)
  - Email verification and email-change verification
  - Rate limiting (global and per-route)
  - VineJS validation, Shield (CSRF), health checks (DB, memory, disk)

### Frontend (React + Inertia)

- **Stack**: React 19, TypeScript, Inertia.js, Vite 6
- **Styling**: Tailwind CSS
- **UI**: shadcn/ui (Radix primitives), Lucide icons, Sonner toasts
- **Pages**: Home, Login, Forgot/Reset password, Verify email(s), Contact; Dashboard, Settings (profile, password, 2FA, sessions, notifications); Admin (dashboard, users, teams); Teams (index, join invite)

## Getting Started

### Prerequisites

- Node.js 22+
- npm 10+

### Quick setup

```bash
chmod +x setup.sh
./setup.sh
npm run dev
```

App: `http://localhost:3333`

### Manual setup

1. **Install and env**
   ```bash
   npm install
   cp .env.example .env
   node ace generate:key
   ```

2. **Database**
   ```bash
   node ace migration:run
   node ace db:seed    # optional: seed users
   ```

3. **Run**
   ```bash
   npm run dev
   ```

4. **Queue worker** (if `QUEUE_DRIVER` is `database` or `redis`)  
   In a second terminal, start the worker so backup jobs and schedules run:
   ```bash
   node ace queue:work
   ```
   With `QUEUE_DRIVER=sync`, jobs run in the same process and a separate worker is not required (handy for quick local testing).

### Environment variables

See `.env.example`. Key options:

- `APP_KEY`, `APP_NAME`, `VITE_APP_NAME`, `NODE_ENV`, `PORT`, `HOST`
- `SESSION_DRIVER`: `cookie` or `database`
- `LOG_LEVEL`, `LIMITER_STORE`
- SMTP / mail: `SMTP_*`, `FROM_EMAIL`, `NO_REPLY_EMAIL`
- Google OAuth: `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`
- Drive: `DRIVE_DISK`
- Database: `DB_CONNECTION`, `DB_*` for PostgreSQL
- Queue: `QUEUE_DRIVER` — `database` (default in `.env.example`, uses PostgreSQL via Lucid), `sync` (in-process, no worker), or `redis` (requires [Redis configuration](https://docs.adonisjs.com/guides/digging-deeper/queues#redis))

API docs (Swagger): **GET /docs** (RapiDoc UI).

## Background jobs (queue)

Backups are dispatched with [@adonisjs/queue](https://docs.adonisjs.com/guides/digging-deeper/queues). When `QUEUE_DRIVER` is `database` or `redis`, work is processed by a **separate worker process**, not by the HTTP server.

**Development**

```bash
node ace queue:work
```

Run this alongside `npm run dev`. Optional flags: `node ace queue:work --queue=default --concurrency=5`.

**Production**

Run the worker with the same environment as the web app (same `.env`, `NODE_ENV=production`), for example as a second PM2 process or container:

```bash
node ace queue:work
```

Ensure queue tables exist (`node ace migration:run` includes the queue migration when using the database driver).

## Deployment

1. Set production env vars (including `APP_KEY`, `NODE_ENV=production`, DB, SMTP, etc.).
2. Build: `npm run build`
3. Migrate: `node ace migration:run`
4. Start the web server: `npm start`
5. Start a queue worker (if `QUEUE_DRIVER` is `database` or `redis`): `node ace queue:work`

Use a process manager (e.g. PM2) and reverse proxy in production. Run at least two processes: the web server and the queue worker. Health: `GET /health`.

## License

UNLICENSED
