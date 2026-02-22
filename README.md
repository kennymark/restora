# Restora

**A PostgreSQL database backup manager.** Schedule, run, and manage Postgres backups. Restore with confidence when you need it.

Built with AdonisJS v6, Inertia.js, React 19, TypeScript, and Tailwind CSS. Includes authentication, teams & invitations, two-factor auth, session management, and an admin area with role-based page access.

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

### Environment variables

See `.env.example`. Key options:

- `APP_KEY`, `APP_NAME`, `VITE_APP_NAME`, `NODE_ENV`, `PORT`, `HOST`
- `SESSION_DRIVER`: `cookie` or `database`
- `LOG_LEVEL`, `LIMITER_STORE`
- SMTP / mail: `SMTP_*`, `FROM_EMAIL`, `NO_REPLY_EMAIL`
- Google OAuth: `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`
- Drive: `DRIVE_DISK`
- Database: `DB_CONNECTION`, `DB_*` for PostgreSQL

## API Overview

- **Auth**: `POST /api/v1/auth/login`, logout, forgot-password, reset-password, verify-email, 2FA endpoints
- **User**: `GET/PUT /api/v1/user/profile`, password, avatar, settings, sessions (list/revoke), account delete, 2FA
- **Teams**: `GET/POST /api/v1/teams`, `GET /api/v1/teams/:teamId/members`, `GET/POST /api/v1/teams/:teamId/invitations`
- **Team invitations**: `POST /api/v1/team-invitations/accept`
- **Notifications**: `GET/POST/DELETE /api/v1/notifications`
- **Audits**: `GET /api/v1/audits`, `GET /api/v1/audits/recent`
- **Contact**: `POST /api/v1/contact`

API docs (Swagger): **GET /docs** (RapiDoc UI).

## Deployment

1. Set production env vars (including `APP_KEY`, `NODE_ENV=production`, DB, SMTP, etc.).
2. Build: `npm run build`
3. Migrate: `node ace migration:run`
4. Start: `npm start`

Use a process manager (e.g. PM2) and reverse proxy in production. Health: `GET /health`.

## License

UNLICENSED
