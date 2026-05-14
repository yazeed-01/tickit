# Campus Event Management & Ticketing System

A production-grade university events platform: digital QR tickets, real-time seat tracking, waitlist auto-promotion, organizer analytics and full admin controls.

**Stack:** NestJS (TypeScript) · PostgreSQL · Prisma · Redis · Socket.IO · React 19 · Vite · Tailwind · TanStack Query · Recharts · Leaflet · Cloudinary · Nodemailer

---

## Features

- Three roles: **Student**, **Organizer**, **Admin** with strict guard-based access.
- Browse, search and filter events (Strategy Pattern: title, date, type, category, department, availability).
- 4 event types created via Factory Method Pattern (Workshop, Seminar, Club Social, Sports Activity).
- Atomic seat reservation: **Redis SETNX + Postgres `SELECT FOR UPDATE`** — zero overbooking even under concurrent load.
- Instant **QR ticket generation** (base64-encoded payload, embedded in confirmation email).
- **Real-time seat counter** via WebSocket — updates every browser the moment a seat changes.
- **Waitlist with auto-promotion** when a reservation is cancelled, including notification + email + new QR.
- 24-hour reminder emails via scheduled cron job.
- In-app **notification bell** (WebSocket pushes + DB persistence) and live toasts.
- **Calendar export** (`.ics`) for any event.
- **Leaflet map** embed on event detail page.
- Organizer **analytics dashboard**: time-series, faculty pie chart, fill rates, top events.
- Post-event **gated reviews** (only `ATTENDED` users for `COMPLETED`/`EXPIRED` events).
- **Admin panel**: paginated user search, block/unblock, system stats.
- **QR Scanner** page for marking attendance.
- Auth: JWT access + refresh tokens, blocked-account check, change-password.

---

## Project structure

```
.
├── backend/                # NestJS API (Phase 1–5 backend)
│   └── src/
│       ├── auth/           # JWT, guards, decorators
│       ├── users/          # Profile + password change
│       ├── events/         # CRUD + Factory + Strategy patterns
│       │   ├── factories/
│       │   └── strategies/
│       ├── tickets/        # Atomic reservation + QR + scan
│       ├── waitlist/       # Queue + promoteNext()
│       ├── notifications/  # DB + realtime push
│       ├── realtime/       # Socket.IO gateway
│       ├── analytics/      # Time-series, breakdowns, top events
│       ├── reviews/        # Gated post-event ratings
│       ├── admin/          # User + event management
│       ├── email/          # Nodemailer w/ HTML templates
│       ├── cloudinary/     # Event image uploads
│       ├── scheduler/      # 24h reminder cron
│       ├── redis/          # Lock manager
│       └── prisma/         # PrismaService
├── frontend/               # React + Vite + Tailwind
│   └── src/
│       ├── pages/          # auth/, events/, dashboard/, organizer/, admin/
│       ├── components/     # Navbar, EventCard, QRTicketModal, NotificationBell...
│       ├── hooks/          # useSocket
│       ├── lib/            # axios api, socket, utils
│       ├── store/          # zustand auth store
│       └── types/
└── docker-compose.yml      # Postgres + Redis
```

---

## Local setup

### 0. Prerequisites

- Node.js 20+
- Docker + Docker Compose
- (Optional) Cloudinary and SMTP credentials — the app falls back gracefully without them.

### 1. Start Postgres + Redis

```bash
docker compose up -d
```

Postgres is exposed on **5433** (mapped from container 5432) and Redis on **6379**.

### 2. Backend

```bash
cd backend
cp .env.example .env   # if you have one; otherwise edit .env directly
npm install
npx prisma migrate dev --name init
npm run seed           # seeds admin, organizers, students, sample events
npm run start:dev
```

API runs on **http://localhost:3000** • Swagger at **http://localhost:3000/api/docs**

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

App runs on **http://localhost:5173**.

The frontend reads `VITE_API_URL` and `VITE_WS_URL` from `.env` (defaults already work for local dev).

---

## Demo credentials

After running the seed script, you can log in with the seeded users (see `backend/prisma/seed.ts` for the exact emails/passwords).

---

## Design patterns

### Factory Method — event creation

`AbstractEventFactory` → `WorkshopFactory`, `SeminarFactory`, `ClubSocialFactory`, `SportsActivityFactory`.
`EventFactoryResolver` maps `EventType` → the correct factory. `EventsService.create()` always goes through it, so type-specific validation is centralised.

See [backend/src/events/factories/event.factory.ts](backend/src/events/factories/event.factory.ts).

### Strategy Pattern — search & filter

`FilterStrategy` interface with 6 concrete strategies (title, department, category, type, date, availability). `EventSearchContext` composes any subset at runtime to build a single Prisma `where`.

See [backend/src/events/strategies/filter.strategy.ts](backend/src/events/strategies/filter.strategy.ts).

---

## Concurrency control

The "no overbooking" guarantee comes from layering two mechanisms in [tickets.service.ts](backend/src/tickets/tickets.service.ts):

1. **Redis `SETNX` lock** with 5s TTL per event id — serialises concurrent reservation attempts.
2. **`SELECT FOR UPDATE`** inside a Prisma `$transaction` — re-checks `seatsLeft` under a row-level DB lock before decrementing.

The realtime seat counter is updated only after the transaction commits.

---

## Deployment notes

- **Backend**: a `Dockerfile` is provided. Push to Railway with PostgreSQL + Redis plugins, set every env var, and the container will run `prisma migrate deploy` on boot.
- **Frontend**: deploy `frontend/` to Vercel with `VITE_API_URL` and `VITE_WS_URL` pointed at the Railway URL.

---

## Required env vars (backend)

```
DATABASE_URL=postgresql://...
JWT_SECRET=...
JWT_REFRESH_SECRET=...
JWT_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d
REDIS_HOST=...
REDIS_PORT=6379
FRONTEND_URL=https://your-frontend.vercel.app
CLOUDINARY_CLOUD_NAME=...    # optional — falls back to data URLs
CLOUDINARY_API_KEY=...
CLOUDINARY_API_SECRET=...
SMTP_HOST=...                # optional — emails logged when unset
SMTP_PORT=587
SMTP_USER=...
SMTP_PASS=...
SMTP_FROM="Campus Events <no-reply@your-domain>"
```

---

## Tech debt / known limitations

- The QR scanner UI accepts pasted payloads (camera scanning works via any external QR app); a future enhancement is wiring `html5-qrcode` for in-browser camera capture.
- Frontend bundles are not currently code-split — easy to add with React.lazy on the page imports.
- E2E tests are not included; manual test plan is in the original implementation plan.
