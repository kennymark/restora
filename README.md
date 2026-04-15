# Restora

**A PostgreSQL database backup manager.** Schedule, run, and manage Postgres backups. Restore with confidence when you need it.

Built with AdonisJS v6, Inertia.js, React 19, TypeScript, and Tailwind CSS. Includes authentication, teams & invitations, two-factor auth, session management, and an admin area with role-based page access.

**Status:** Incomplete — documentation and behavior may change.

## Screenshots

![Databases page](./resources/screenshots/databases.png)
![Destinations page](./resources/screenshots/destinations.png)

## What's Included

- AdonisJS v6 + TypeScript backend with Lucid ORM.
- Backup management flows with destinations, schedules, queue jobs, and restore tooling.
- Auth stack: email/password, Google OAuth, 2FA, password reset, email verification, and sessions.
- Collaboration: workspaces, roles, invitations, and admin area with page-level access.
- React 19 + Inertia frontend with Tailwind and shadcn/ui components.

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

### PM2 (same machine)

Run both the app server and queue worker on the same machine as separate PM2 processes:

```bash
pm2 start "npm start" --name restora-app
pm2 start "node ace queue:work" --name restora-queue
pm2 save
pm2 startup
```

Check status/logs:

```bash
pm2 status
pm2 logs restora-app
pm2 logs restora-queue
```

Use a reverse proxy in front of the app process. Health endpoint: `GET /health`.

