# 🎓 Campus Event Management & Ticketing System

**Team:** 3–4 Students  
**Deadline:** Saturday, May 16th, 2026 — 11:59 PM (SHARP)

---

## 📌 Objective

Build a modern, production-grade web platform that allows university clubs, departments, and students to create, manage, and attend campus events. The system supports event creation, digital ticket reservations with QR codes, real-time seat tracking, waitlist management, attendance tracking, analytics, and full user management.

---

## 🧩 Problem Statement

Universities host many workshops, seminars, club activities, and social gatherings. Students struggle to discover events, manage attendance, and get timely updates. Organizers face challenges promoting events, tracking participants, and handling seat capacity under load.

This platform solves all of that — and goes further with real-time features, digital QR tickets, and smart automation.

---

## ⚙️ Tech Stack & Architecture

### Backend
| Layer | Technology |
|---|---|
| Framework | **NestJS** (Node.js + TypeScript) |
| Architecture | **MVC** — Controllers, Services, Modules |
| Auth | **Passport.js + JWT** (access & refresh tokens) |
| ORM | **Prisma** |
| Database | **PostgreSQL** |
| Cache / Locking | **Redis** (atomic seat reservation, rate limiting) |
| Real-Time | **NestJS WebSocket Gateway** (Socket.io) |
| Background Jobs | **NestJS Scheduler** (`@nestjs/schedule`) |
| Email | **Nodemailer** + Gmail SMTP / Resend |
| File Upload | **Cloudinary** (event images, QR codes) |
| QR Codes | **qrcode** npm package |
| API Docs | **Swagger** (auto-generated via NestJS decorators) |
| Validation | **class-validator** + **class-transformer** |

### Frontend
| Layer | Technology |
|---|---|
| Framework | **React 18 + Vite** (TypeScript) |
| Styling | **Tailwind CSS** |
| State | **Zustand** |
| Data Fetching | **TanStack Query (React Query)** |
| Real-Time | **Socket.io-client** |
| Charts | **Recharts** |
| Forms | **React Hook Form + Zod** |
| UI Components | **shadcn/ui** |
| Calendar Export | **ics** npm package |
| Map Embed | **Leaflet.js** |

### Infrastructure
| | |
|---|---|
| Containerization | **Docker + Docker Compose** |
| Backend Deploy | **Railway** (free tier) |
| Frontend Deploy | **Vercel** (free tier) |
| DB Hosting | **Supabase** or **Railway PostgreSQL** |

---

## 🏛️ Architecture Overview

```
┌─────────────────────────────────────────┐
│           React + Vite Frontend          │
│  (TanStack Query + Socket.io-client)    │
└──────────────────┬──────────────────────┘
                   │ REST + WebSocket
┌──────────────────▼──────────────────────┐
│            NestJS Backend               │
│  Controllers → Services → Repositories  │
│  WebSocket Gateway (real-time events)   │
│  Scheduler (event expiration, reminders)│
└──────┬────────────────────┬────────────┘
       │                    │
┌──────▼──────┐    ┌────────▼────────┐
│ PostgreSQL  │    │     Redis       │
│ (Prisma ORM)│    │ (seat locking,  │
│             │    │  notifications) │
└─────────────┘    └─────────────────┘
```

---

## 🎨 Design Patterns (Required)

### 1. Factory Method Pattern — Event Creation
Each event type (Workshop, Seminar, Club Social, Sports Activity) is created through a dedicated factory class inheriting from `AbstractEventFactory`. The factory validates type-specific fields and constructs the appropriate entity.

```typescript
abstract class AbstractEventFactory {
  abstract create(data: CreateEventDto): EventEntity
}

class WorkshopFactory extends AbstractEventFactory { ... }
class SeminarFactory extends AbstractEventFactory { ... }
class ClubSocialFactory extends AbstractEventFactory { ... }
class SportsActivityFactory extends AbstractEventFactory { ... }

// EventService uses the factory:
const factory = this.eventFactoryResolver.resolve(dto.type)
const event = factory.create(dto)
```

### 2. Strategy Pattern — Event Search & Filtering
Each filter type is an interchangeable strategy. The `EventSearchContext` accepts any strategy at runtime.

```typescript
interface FilterStrategy {
  filter(query: Prisma.EventWhereInput, value: string): Prisma.EventWhereInput
}

class TitleFilterStrategy implements FilterStrategy { ... }
class DateFilterStrategy implements FilterStrategy { ... }
class CategoryFilterStrategy implements FilterStrategy { ... }
class DepartmentFilterStrategy implements FilterStrategy { ... }
class AvailabilityFilterStrategy implements FilterStrategy { ... }

class EventSearchContext {
  setStrategy(strategy: FilterStrategy) { ... }
  buildQuery(value: string): Prisma.EventWhereInput { ... }
}
```

---

## 👥 User Roles & Permissions

| Feature | Student | Organizer | Admin |
|---|---|---|---|
| Browse & search events | ✅ | ✅ | ✅ |
| Reserve ticket | ✅ | ❌ | ❌ |
| Cancel reservation | ✅ | ❌ | ❌ |
| View QR ticket | ✅ | ❌ | ❌ |
| Join waitlist | ✅ | ❌ | ❌ |
| Rate & review events | ✅ (after attending) | ❌ | ❌ |
| Create / edit events | ❌ | ✅ | ✅ |
| View analytics dashboard | ❌ | ✅ (own events) | ✅ (all) |
| Scan QR for attendance | ❌ | ✅ | ✅ |
| Manage all users | ❌ | ❌ | ✅ |
| Block / unblock users | ❌ | ❌ | ✅ |
| Manage categories & departments | ❌ | ❌ | ✅ |

---

## 📋 Functional Requirements

### 👤 User Management
- Register with: name, email, password, faculty, department, admission year
- Login with email + password → returns JWT access + refresh token
- Role-based access: Student / Organizer / Admin
- View & update own profile
- Admin: view all users, block/unblock, delete accounts

### 🎪 Event Management (Factory Method Pattern)
**Event Types:**
- Workshop
- Seminar
- Club Social Event
- Sports Activity

**Common Fields:**
- Title, Description, Organizer, Department/Club
- Date & Time, Location, Capacity
- Category (Educational / Social / Sports / Cultural / Technical)
- Event image (max 5MB, uploaded to Cloudinary)
- Status: `OPEN | CLOSED | COMPLETED | EXPIRED`

**Organizer Actions:**
- Create, edit, delete events
- Close registration early
- Mark event as completed
- View registered attendees list
- Scan QR codes to mark attendance (Present / Absent)

**Auto Expiration:**
- Scheduled job runs every hour; events past their date → auto-marked `EXPIRED`

---

### 🎫 Ticket Reservation & QR System
- Student reserves ticket → seat count decrements atomically
- **QR code** generated immediately (contains encoded `reservationId + userId + eventId`)
- QR code delivered via email + viewable in student dashboard
- Organizer scans QR at door → system marks student as `PRESENT`
- Student cancels → seat count increments, next waitlisted student auto-promoted

**Concurrency Control:**
- Redis `SETNX` + PostgreSQL `SELECT FOR UPDATE` in a Prisma transaction
- Guarantees zero overbooking even under simultaneous load

---

### ⏳ Waitlist System
- When event is full → student can join waitlist (ordered queue)
- On cancellation → #1 waitlisted student is auto-promoted to `RESERVED`
- Promoted student receives email notification + new QR code

---

### 🔍 Event Search & Filter (Strategy Pattern)
Interchangeable filter strategies:
- By Title (fuzzy search)
- By Department/Club
- By Date (range)
- By Category
- By Event Type
- By Availability (seats remaining > 0)
- Combined multi-filter support

---

### 📊 Organizer Analytics Dashboard
- Total reservations over time (line chart)
- Faculty/Department breakdown of attendees (pie chart)
- Capacity fill rate (progress bars)
- Cancellation rate
- Attendance rate (present vs absent vs no-show)
- Top events by registration

---

### 🔔 Notification System
**Real-Time (WebSocket):**
- Seat count updates live on event page
- In-app notification bell (reservation confirmed, waitlist promotion, event updates)

**Email (Nodemailer):**
- Reservation confirmation + QR code attachment
- Cancellation confirmation
- 24-hour reminder before event
- Waitlist promotion notification

---

### ⭐ Post-Event Reviews
- Only available after event date passes AND student was marked `PRESENT`
- Star rating (1–5) + written review
- Aggregate rating displayed on event card
- Organizer can view all reviews for their events

---

### 🗓️ Calendar Export
- "Add to Calendar" button on event pages
- Generates `.ics` file compatible with Google Calendar, Apple Calendar, Outlook

---

### 📍 Event Location Map
- Leaflet.js map embed on each event detail page
- Organizer can set coordinates or address when creating event

---

### 🛡️ Admin Panel
- View all users (paginated, searchable)
- Block / unblock / delete user accounts
- View, edit, or delete any event
- Manage departments and event categories
- System-wide statistics overview

---

## 🗄️ Database Schema (Key Models)

```
User          → id, name, email, password, faculty, department, admissionYear, role, isBlocked
Event         → id, title, description, organizerId, department, date, location, capacity, seatsLeft, category, type, status, imageUrl, lat, lng
Reservation   → id, userId, eventId, status (RESERVED|CANCELLED|ATTENDED|ABSENT), qrCode
Waitlist      → id, userId, eventId, position, createdAt
Notification  → id, userId, type, message, isRead, createdAt
Review        → id, userId, eventId, rating, comment, createdAt
Department    → id, name
Category      → id, name
```

---

## 📁 Project Structure

```
campus-events/
├── backend/                    # NestJS
│   ├── src/
│   │   ├── auth/               # JWT, Passport strategies
│   │   ├── users/              # User CRUD, roles
│   │   ├── events/             # Event CRUD, Factory pattern
│   │   │   ├── factories/      # WorkshopFactory, SeminarFactory...
│   │   │   └── strategies/     # FilterStrategy implementations
│   │   ├── tickets/            # Reservation, QR generation, concurrency
│   │   ├── waitlist/           # Waitlist queue logic
│   │   ├── notifications/      # WebSocket gateway + email service
│   │   ├── analytics/          # Organizer dashboard data
│   │   ├── reviews/            # Post-event ratings
│   │   ├── admin/              # Admin-only operations
│   │   ├── scheduler/          # Event expiration, email reminders
│   │   └── prisma/             # Prisma service + schema
│   └── prisma/
│       └── schema.prisma
│
└── frontend/                   # React + Vite
    ├── src/
    │   ├── pages/
    │   │   ├── auth/           # Login, Register
    │   │   ├── events/         # Event list, Event detail
    │   │   ├── dashboard/      # Student dashboard (tickets, QR)
    │   │   ├── organizer/      # Organizer panel, analytics
    │   │   └── admin/          # Admin panel
    │   ├── components/
    │   │   ├── EventCard/
    │   │   ├── QRTicket/
    │   │   ├── AnalyticsChart/
    │   │   ├── NotificationBell/
    │   │   └── SeatCounter/    # Real-time seat display
    │   ├── hooks/              # useSocket, useAuth, useEvents
    │   ├── store/              # Zustand stores
    │   └── lib/                # API client, socket setup
```