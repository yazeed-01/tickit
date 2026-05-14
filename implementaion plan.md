# 🗂️ Implementation Plan
## Campus Event Management & Ticketing System

**Stack:** NestJS + PostgreSQL + Prisma + Redis | React + Vite + Tailwind  
**Deadline:** May 16th, 2026 — 11:59 PM

---

## 👥 Suggested Team Split

| Person | Focus Area |
|---|---|
| **Dev 1** | NestJS Backend — Auth, Users, Events |
| **Dev 2** | NestJS Backend — Tickets, Waitlist, Concurrency, QR |
| **Dev 3** | React Frontend — Pages, Components, UI |
| **Dev 4** | NestJS — Notifications, Analytics, Scheduler + Frontend integration |

---

## 📅 Timeline Overview

```
Day 1 (Today)   → Phase 1: Foundation + Auth + DB schema
Day 1–2         → Phase 2: Core Event System
Day 2           → Phase 3: Tickets + QR + Concurrency
Day 2–3         → Phase 4: Real-Time + Notifications
Day 3           → Phase 5: Analytics + Advanced Features
Day 3 (Final)   → Phase 6: Polish + Deploy
```

---

---

# Phase 1 — Foundation & Authentication
> **Goal:** Runnable project with auth working end-to-end

## 1.1 Project Setup

### Backend (NestJS)
- [ ] `npm i -g @nestjs/cli && nest new backend`
- [ ] Install core dependencies:
  ```bash
  npm install @nestjs/passport @nestjs/jwt passport passport-jwt passport-local
  npm install @prisma/client prisma
  npm install @nestjs/config @nestjs/throttler
  npm install bcryptjs class-validator class-transformer
  npm install @nestjs/swagger swagger-ui-express
  npm install ioredis @nestjs/schedule
  npm install nodemailer qrcode cloudinary
  npm install @types/bcryptjs @types/nodemailer @types/qrcode
  ```
- [ ] Initialize Prisma: `npx prisma init`
- [ ] Set up `.env` file:
  ```
  DATABASE_URL=postgresql://...
  JWT_SECRET=...
  JWT_REFRESH_SECRET=...
  REDIS_URL=redis://localhost:6379
  CLOUDINARY_URL=...
  SMTP_HOST=...
  SMTP_USER=...
  SMTP_PASS=...
  ```
- [ ] Configure `AppModule` with `ConfigModule`, `ThrottlerModule`, `ScheduleModule`
- [ ] Enable global validation pipe + Swagger in `main.ts`

### Frontend (React + Vite)
- [ ] `npm create vite@latest frontend -- --template react-ts`
- [ ] Install dependencies:
  ```bash
  npm install tailwindcss @tailwindcss/vite
  npm install @tanstack/react-query axios
  npm install zustand
  npm install react-router-dom
  npm install react-hook-form @hookform/resolvers zod
  npm install socket.io-client
  npm install recharts
  npm install leaflet react-leaflet
  npm install ics
  npm install lucide-react
  npx shadcn@latest init
  ```
- [ ] Set up Tailwind CSS config
- [ ] Set up React Router with route structure
- [ ] Set up Axios client with JWT interceptor (auto-attach Bearer token)
- [ ] Set up TanStack Query `QueryClientProvider`
- [ ] Set up Zustand auth store

### Docker Setup
- [ ] Create `docker-compose.yml` with:
  - PostgreSQL container
  - Redis container
- [ ] Verify both services start with `docker compose up -d`

---

## 1.2 Database Schema

- [ ] Write full Prisma schema:
  ```prisma
  model User {
    id            String   @id @default(cuid())
    name          String
    email         String   @unique
    password      String
    faculty       String
    department    String
    admissionYear Int
    role          Role     @default(STUDENT)
    isBlocked     Boolean  @default(false)
    createdAt     DateTime @default(now())
    events        Event[]  @relation("OrganizerEvents")
    reservations  Reservation[]
    waitlists     Waitlist[]
    notifications Notification[]
    reviews       Review[]
  }

  model Event {
    id           String      @id @default(cuid())
    title        String
    description  String
    organizerId  String
    organizer    User        @relation("OrganizerEvents", fields: [organizerId], references: [id])
    department   String
    date         DateTime
    location     String
    lat          Float?
    lng          Float?
    capacity     Int
    seatsLeft    Int
    category     Category
    type         EventType
    status       EventStatus @default(OPEN)
    imageUrl     String?
    createdAt    DateTime    @default(now())
    reservations Reservation[]
    waitlists    Waitlist[]
    reviews      Review[]
  }

  model Reservation {
    id        String            @id @default(cuid())
    userId    String
    eventId   String
    user      User              @relation(fields: [userId], references: [id])
    event     Event             @relation(fields: [eventId], references: [id])
    status    ReservationStatus @default(RESERVED)
    qrCode    String?
    createdAt DateTime          @default(now())
    @@unique([userId, eventId])
  }

  model Waitlist {
    id        String   @id @default(cuid())
    userId    String
    eventId   String
    user      User     @relation(fields: [userId], references: [id])
    event     Event    @relation(fields: [eventId], references: [id])
    position  Int
    createdAt DateTime @default(now())
    @@unique([userId, eventId])
  }

  model Notification {
    id        String   @id @default(cuid())
    userId    String
    user      User     @relation(fields: [userId], references: [id])
    type      String
    message   String
    isRead    Boolean  @default(false)
    createdAt DateTime @default(now())
  }

  model Review {
    id        String   @id @default(cuid())
    userId    String
    eventId   String
    user      User     @relation(fields: [userId], references: [id])
    event     Event    @relation(fields: [eventId], references: [id])
    rating    Int
    comment   String?
    createdAt DateTime @default(now())
    @@unique([userId, eventId])
  }

  enum Role             { STUDENT ORGANIZER ADMIN }
  enum EventType        { WORKSHOP SEMINAR CLUB_SOCIAL SPORTS_ACTIVITY }
  enum Category         { EDUCATIONAL SOCIAL SPORTS CULTURAL TECHNICAL }
  enum EventStatus      { OPEN CLOSED COMPLETED EXPIRED }
  enum ReservationStatus { RESERVED CANCELLED ATTENDED ABSENT }
  ```
- [ ] Run: `npx prisma migrate dev --name init`
- [ ] Run: `npx prisma generate`
- [ ] Create `PrismaService` and `PrismaModule` in NestJS
- [ ] Seed database with: 1 admin user, 2 organizers, 5 students, 6 sample events

---

## 1.3 Authentication Module

### Backend
- [ ] Generate `AuthModule`, `AuthController`, `AuthService`
- [ ] Generate `UsersModule`, `UsersService`, `UsersController`
- [ ] Implement `POST /auth/register`:
  - Validate all fields with `class-validator`
  - Hash password with `bcryptjs`
  - Reject if email already exists
  - Return user object (no password)
- [ ] Implement `POST /auth/login`:
  - Validate email + password
  - Check if user is blocked → throw `ForbiddenException`
  - Return `{ accessToken, refreshToken, user }`
- [ ] Implement `POST /auth/refresh` — refresh access token
- [ ] Implement `POST /auth/logout`
- [ ] Create `JwtAuthGuard` (protects routes)
- [ ] Create `RolesGuard` + `@Roles()` decorator
- [ ] Create `GetUser()` param decorator
- [ ] Implement `GET /auth/me` — return current user from JWT
- [ ] Add Swagger decorators to all auth endpoints

### Frontend
- [ ] Build Login page (`/login`)
  - Form: email + password
  - Show error on wrong credentials
  - On success: store tokens in Zustand + localStorage, redirect by role
- [ ] Build Register page (`/register`)
  - Form: name, email, password, faculty, department, admission year
  - Role selector: Student / Organizer
  - Zod validation
- [ ] Implement protected route wrapper (`<ProtectedRoute role="STUDENT">`)
- [ ] Implement role-based redirect after login:
  - Student → `/dashboard`
  - Organizer → `/organizer`
  - Admin → `/admin`
- [ ] Implement JWT expiry handling + auto-refresh in Axios interceptor

---

---

# Phase 2 — Core Event System
> **Goal:** Full event CRUD with Factory pattern + search/filter with Strategy pattern

## 2.1 Event Module (Backend)

### Factory Method Pattern
- [ ] Create `AbstractEventFactory` base class
- [ ] Create `WorkshopFactory extends AbstractEventFactory`
- [ ] Create `SeminarFactory extends AbstractEventFactory`
- [ ] Create `ClubSocialFactory extends AbstractEventFactory`
- [ ] Create `SportsActivityFactory extends AbstractEventFactory`
- [ ] Create `EventFactoryResolver` service — takes `EventType` → returns correct factory

### Strategy Pattern
- [ ] Create `FilterStrategy` interface
- [ ] Create `TitleFilterStrategy`
- [ ] Create `DateFilterStrategy` (supports range)
- [ ] Create `CategoryFilterStrategy`
- [ ] Create `DepartmentFilterStrategy`
- [ ] Create `AvailabilityFilterStrategy`
- [ ] Create `EventTypeFilterStrategy`
- [ ] Create `EventSearchContext` — accepts array of strategies, builds combined Prisma `where` query

### API Endpoints
- [ ] `POST /events` (Organizer) — create event via Factory
- [ ] `GET /events` — list all events with filters (Strategy pattern applied here)
  - Query params: `title`, `date`, `category`, `type`, `department`, `available`
  - Supports pagination: `?page=1&limit=12`
- [ ] `GET /events/:id` — event detail with organizer info + seat count
- [ ] `PATCH /events/:id` (Organizer/Admin) — edit event
- [ ] `DELETE /events/:id` (Organizer/Admin) — delete event
- [ ] `PATCH /events/:id/close` (Organizer) — close registrations
- [ ] `PATCH /events/:id/complete` (Organizer) — mark as completed
- [ ] `GET /events/:id/attendees` (Organizer/Admin) — list of reserved students
- [ ] Image upload: `POST /events/:id/image` — upload to Cloudinary, save `imageUrl`

### DTOs & Validation
- [ ] `CreateEventDto` — all fields required, validated
- [ ] `UpdateEventDto` — all fields optional (`PartialType`)
- [ ] `EventFilterDto` — query params with optional fields

### Scheduler
- [ ] Create `EventScheduler` with `@Cron(CronExpression.EVERY_HOUR)`
- [ ] Query all events where `date < now()` and `status = OPEN or CLOSED`
- [ ] Batch update to `status = EXPIRED`

## 2.2 Event Pages (Frontend)

- [ ] **Event Listing Page** (`/events`)
  - Grid of `EventCard` components (image, title, date, category badge, seats left)
  - Filter sidebar:
    - Search bar (title)
    - Category multi-select
    - Event type multi-select
    - Date range picker
    - "Only available" toggle
  - Pagination controls
  - Loading skeleton states
- [ ] **Event Detail Page** (`/events/:id`)
  - Hero image
  - Full event info (title, description, organizer, date, location, category)
  - **Real-time seat counter** (WebSocket updates — implemented in Phase 4)
  - Reserve / Join Waitlist / Cancel button (context-aware per user state)
  - Leaflet map embed with event location
  - "Add to Calendar" button (generates `.ics` download)
  - Reviews section (if event is completed)
  - Countdown timer to event start
- [ ] **Organizer — Create Event Page** (`/organizer/events/new`)
  - Multi-step form: Basic Info → Details → Image Upload
  - Event type selector (drives factory on backend)
  - Image upload with preview
- [ ] **Organizer — Edit Event Page** (`/organizer/events/:id/edit`)
- [ ] **Organizer — Event List Page** (`/organizer/events`)
  - Table of all their events with status badges
  - Quick actions: edit, close, delete

---

---

# Phase 3 — Ticket Reservation, QR Codes & Concurrency
> **Goal:** Bulletproof ticket booking with QR codes and zero overbooking

## 3.1 Tickets Module (Backend)

### Reservation Service
- [ ] `POST /tickets/reserve` — reserve a ticket
  - Check event is `OPEN`
  - Redis `SETNX` lock: `lock:event:{eventId}` (5s TTL)
  - PostgreSQL `SELECT FOR UPDATE` in Prisma `$transaction`:
    - Re-check `seatsLeft > 0`
    - Decrement `seatsLeft`
    - Create `Reservation` with status `RESERVED`
  - Generate QR code (see below)
  - Release Redis lock
  - Return reservation with QR code URL
  - If no seats → auto-add to waitlist
- [ ] `DELETE /tickets/:reservationId` — cancel reservation
  - Update reservation status to `CANCELLED`
  - Increment `event.seatsLeft`
  - Check if waitlist has entries → promote #1 (see Waitlist module)
- [ ] `GET /tickets/my` — student's own reservations
- [ ] `GET /tickets/:reservationId` — single reservation with QR

### QR Code Generation
- [ ] Install and configure `qrcode` package
- [ ] Generate QR data payload: `JSON.stringify({ reservationId, userId, eventId, timestamp })`
- [ ] Encode payload as Base64 for tamper-evidence
- [ ] Generate QR as PNG buffer → upload to Cloudinary → save URL to `Reservation.qrCode`

### QR Code Scanning (Attendance)
- [ ] `POST /tickets/scan` (Organizer only)
  - Body: `{ qrData: string }`
  - Decode + validate QR payload
  - Verify `reservationId` belongs to `eventId` the organizer owns
  - Update `reservation.status` to `ATTENDED`
  - Return student info for confirmation display
- [ ] `PATCH /tickets/:reservationId/mark-absent` (Organizer)
  - Update status to `ABSENT`

## 3.2 Waitlist Module (Backend)

- [ ] `POST /waitlist/:eventId` — join waitlist
  - Calculate next `position` (max + 1)
  - Insert `Waitlist` entry
  - Return position number
- [ ] `DELETE /waitlist/:eventId` — leave waitlist
- [ ] `GET /waitlist/:eventId` (Organizer/Admin) — view waitlist queue
- [ ] `WaitlistService.promoteNext(eventId)` — internal method:
  - Find entry with lowest `position`
  - Create reservation for that user
  - Generate QR code
  - Delete from waitlist
  - Send email notification
  - Emit WebSocket event to that user

## 3.3 Student Dashboard (Frontend)

- [ ] **My Tickets Page** (`/dashboard/tickets`)
  - Cards for each reservation: event name, date, status badge
  - "View QR Code" button → modal with large QR code image
  - "Cancel" button (disabled if event has started)
  - "Download QR" button
- [ ] **QR Ticket Modal**
  - Large QR code display
  - Reservation details (event, date, location, seat)
  - Status badge (Reserved / Attended / Absent / Cancelled)
- [ ] **Waitlist Page** (`/dashboard/waitlist`)
  - Events on waitlist with position number (#3 in queue)
  - Leave waitlist option
- [ ] **Profile Page** (`/dashboard/profile`)
  - View + edit: name, faculty, department
  - Change password form

---

---

# Phase 4 — Real-Time Features & Notifications
> **Goal:** Live seat updates via WebSocket + email + in-app notification bell

## 4.1 WebSocket Gateway (Backend)

- [ ] Create `EventsGateway` with `@WebSocketGateway({ cors: true })`
- [ ] Implement connection handling with JWT auth on `handleConnection`
- [ ] Create rooms: each event page joins room `event:{eventId}`
- [ ] Emit events:
  - `seat-update` → `{ eventId, seatsLeft }` (broadcast to room on any reservation change)
  - `notification` → `{ message, type }` (to specific user's socket)
  - `waitlist-promoted` → `{ reservationId }` (to promoted user)
- [ ] Create `RealtimeService` — injectable service to emit from any other service
- [ ] Connect `TicketsService` → emit `seat-update` after every successful reservation/cancel

## 4.2 Notification Module (Backend)

- [ ] Create `NotificationsModule`, `NotificationsService`
- [ ] `createNotification(userId, type, message)` — save to DB + emit via WebSocket
- [ ] `GET /notifications` — get current user's notifications (paginated)
- [ ] `PATCH /notifications/read-all` — mark all as read
- [ ] `PATCH /notifications/:id/read` — mark one as read
- [ ] Hook notifications into all key actions:
  - Reservation confirmed → notify student
  - Reservation cancelled → notify student
  - Waitlist promoted → notify student
  - Event updated → notify all reserved students
  - Event cancelled → notify all reserved students + waitlisted

## 4.3 Email Service (Backend)

- [ ] Create `EmailModule` wrapping `nodemailer`
- [ ] Create HTML email templates for:
  - [ ] Reservation confirmed (with QR code image embedded)
  - [ ] Reservation cancelled
  - [ ] 24-hour event reminder
  - [ ] Waitlist promotion (with new QR code)
- [ ] Add to scheduler: `@Cron('0 9 * * *')` — find events in next 24h → send reminders
- [ ] Call `EmailService.sendReservationConfirmed()` from `TicketsService`
- [ ] Call `EmailService.sendWaitlistPromotion()` from `WaitlistService`

## 4.4 Real-Time Frontend Integration

- [ ] Create `useSocket()` hook — connects to NestJS WS gateway with JWT
- [ ] In Event Detail page:
  - Subscribe to `seat-update` for this eventId
  - Update seat count display in real-time (with smooth count animation)
  - Flash green/red when count changes
- [ ] Create `NotificationBell` component (top navbar):
  - Subscribe to `notification` events
  - Unread count badge
  - Dropdown list of recent notifications
  - "Mark all read" button
- [ ] Toast notification system (`react-hot-toast` or custom) for real-time events
- [ ] On `waitlist-promoted` event: show prominent toast + redirect to tickets page

---

---

# Phase 5 — Analytics, Reviews & Advanced Features
> **Goal:** Organizer dashboard with charts + post-event reviews + admin panel

## 5.1 Analytics Module (Backend)

- [ ] `GET /analytics/events/:id` (Organizer) — stats for one event:
  - Total reservations, cancellations, attendance rate
  - Reservations by day (for line chart)
  - Breakdown by faculty/department (for pie chart)
- [ ] `GET /analytics/organizer` (Organizer) — stats across all their events:
  - Total events, total attendees, avg fill rate
  - Top 5 events by attendance
- [ ] `GET /analytics/admin` (Admin) — system-wide stats:
  - Total users (by role), total events (by status), total reservations

## 5.2 Organizer Analytics Dashboard (Frontend)

- [ ] **Analytics Page** (`/organizer/analytics`)
  - Summary cards: Total Events, Total Attendees, Avg Fill Rate, Cancellation Rate
  - Line chart: Reservations over time (Recharts `LineChart`)
  - Pie chart: Attendee breakdown by faculty (Recharts `PieChart`)
  - Table: Top events by attendance
  - Event selector: choose which event to drill down

## 5.3 Reviews Module (Backend)

- [ ] `POST /reviews/:eventId` — submit review
  - Gate: user must have `Reservation` with status `ATTENDED` for this event
  - Gate: event must be `COMPLETED` or `EXPIRED`
  - One review per user per event (`@@unique`)
  - Rating 1–5, optional comment
- [ ] `GET /reviews/:eventId` — get all reviews for event (public)
  - Include aggregate: avg rating, total count
- [ ] `GET /reviews/organizer/mine` (Organizer) — all reviews across their events

## 5.4 Reviews Frontend

- [ ] Add review section to Event Detail page (shown when event completed + user attended)
- [ ] Star rating input component (interactive)
- [ ] Display all reviews with user name, stars, comment, date
- [ ] Show aggregate rating on EventCard (stars + count)

## 5.5 Admin Panel (Backend)

- [ ] `GET /admin/users` — paginated user list with search
- [ ] `PATCH /admin/users/:id/block` — toggle isBlocked
- [ ] `DELETE /admin/users/:id` — delete user
- [ ] `GET /admin/events` — all events (any organizer)
- [ ] `PATCH /admin/events/:id` — edit any event
- [ ] `DELETE /admin/events/:id` — delete any event
- [ ] `GET /admin/stats` — system-wide analytics

## 5.6 Admin Panel (Frontend)

- [ ] **Admin Dashboard** (`/admin`)
  - System stats cards: Total Users, Total Events, Active Reservations
- [ ] **Users Table** (`/admin/users`)
  - Searchable, paginated table
  - Columns: Name, Email, Role, Department, Status (Active/Blocked)
  - Actions: Block/Unblock, Delete
- [ ] **Events Table** (`/admin/events`)
  - All events from all organizers
  - Actions: Edit, Delete, View Attendees
- [ ] **QR Scanner Page** (`/organizer/scan`)
  - Use browser camera (`react-qr-reader` or `html5-qrcode`)
  - Scan QR → call `/tickets/scan` → show student name + status

---

---

# Phase 6 — Polish, Testing & Deployment
> **Goal:** Production-ready, deployed, and demo-able

## 6.1 UI Polish

- [ ] Consistent color theme across all pages (pick a palette — dark/light)
- [ ] Responsive design: mobile-first, test on 375px, 768px, 1280px
- [ ] Empty states for all lists (no events, no tickets, no notifications)
- [ ] Loading skeletons everywhere (no layout shifts)
- [ ] Error boundary components
- [ ] 404 page
- [ ] Smooth page transitions
- [ ] Navbar with: logo, nav links, notification bell, user avatar dropdown
- [ ] Footer

## 6.2 Security & Validation

- [ ] All backend routes have correct guards (`JwtAuthGuard`, `RolesGuard`)
- [ ] Rate limiting on auth endpoints (throttler)
- [ ] All DTOs have full `class-validator` decoration
- [ ] Passwords never returned in any API response
- [ ] Admin routes inaccessible to non-admins (test this)
- [ ] QR payload validation on scan (reject forged QRs)

## 6.3 Testing

- [ ] Test auth flow: register → login → logout → refresh
- [ ] Test reservation concurrency: open 5 browser tabs, try to book same last seat simultaneously
- [ ] Test waitlist: fill event → join waitlist → cancel reservation → verify auto-promotion
- [ ] Test QR flow: reserve → view QR → organizer scans → marked attended
- [ ] Test event expiration: set an event 1 minute in the past, verify scheduler marks it expired
- [ ] Test email: verify confirmation email arrives with QR attached
- [ ] Test admin: block a user → try to login → verify blocked message
- [ ] Test real-time: open event page in 2 tabs → book in one → verify seat count updates in other

## 6.4 Deployment

### Backend (Railway)
- [ ] Create `Dockerfile` for NestJS
- [ ] Push to GitHub
- [ ] Create Railway project → link repo → add PostgreSQL + Redis plugins
- [ ] Set all environment variables in Railway dashboard
- [ ] Run `prisma migrate deploy` on Railway
- [ ] Seed production database
- [ ] Test all API endpoints via Swagger UI

### Frontend (Vercel)
- [ ] Set `VITE_API_URL` to Railway backend URL
- [ ] Set `VITE_WS_URL` to Railway WebSocket URL
- [ ] Push to GitHub
- [ ] Connect repo to Vercel → deploy
- [ ] Test full flow on production URL

## 6.5 Final Checklist Before Submission

- [ ] All required functional requirements from project spec are working
- [ ] Factory Method Pattern is clearly implemented and demonstrable
- [ ] Strategy Pattern is clearly implemented and demonstrable
- [ ] Concurrency control is working (no overbooking possible)
- [ ] All three roles work correctly (Student, Organizer, Admin)
- [ ] App is accessible on a public URL
- [ ] README.md with: setup instructions, env variables, how to run, demo credentials
- [ ] Code is clean — no console.logs, no dead code, no hardcoded secrets

---

## 🚀 Enhanced Features Summary

| Feature | Status |
|---|---|
| QR Code Digital Tickets | Phase 3 |
| Real-time seat counter (WebSocket) | Phase 4 |
| Waitlist with auto-promotion | Phase 3 |
| Email notifications + reminders | Phase 4 |
| Organizer analytics dashboard | Phase 5 |
| Post-event gated reviews | Phase 5 |
| Add to Calendar (.ics) | Phase 2 |
| Map embed (Leaflet) | Phase 2 |
| In-app notification bell | Phase 4 |
| QR scanner for attendance | Phase 5 |
| Event countdown timer | Phase 2 |
| Admin panel | Phase 5 |
