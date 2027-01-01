# LegalEase

**LegalEase** is a full-stack legal consultation and case management platform that connects clients with verified lawyers through a modern web application. It supports appointment booking, AI-powered legal assistance, real-time messaging, document management, case tracking, and an administrative control panel — all available in English and Tamil.

---

## Table of Contents

- [Project Overview](#project-overview)
- [Tech Stack](#tech-stack)
- [Features](#features)
- [Implementation Phases](#implementation-phases)
- [Project Structure](#project-structure)
- [How to Run](#how-to-run)
- [Environment Variables](#environment-variables)
- [Key API Endpoints](#key-api-endpoints)
- [Roles & Access](#roles--access)

---

## Project Overview

LegalEase was built as a final-year MERN project to digitize the lawyer–client interaction workflow in India. The platform handles the complete lifecycle of a legal engagement: discovery (finding the right lawyer via Smart Match or Legal Aid), booking a consultation, secure communication, case documentation, progress tracking, and AI-assisted legal information.

The application follows a role-based architecture with three user types — **Clients**, **Lawyers**, and **Administrators** — each with a dedicated dashboard and tailored feature set, sharing a common design system built around a navy-and-gold theme.

---

## Tech Stack

### Frontend

- **React 19** with **Vite** for a fast, modern single-page application
- **Tailwind CSS** for utility-first styling with a custom navy/gold design system
- **React Router** for client-side navigation across role-based dashboards
- **React Context API** (`AuthContext`) for global authentication and session state
- **Recharts** for data visualization (appointment statistics charts)
- **react-i18next** for full English/Tamil internationalization
- **Socket.IO Client** for real-time notifications and live chat delivery
- **Lucide React** for a consistent, modern icon set

### Backend

- **Node.js + Express** REST API with JWT-based authentication
- **MongoDB + Mongoose** for flexible document storage
- **Socket.IO** for real-time bidirectional communication
- **Cloudinary** for secure document and image storage
- **Nodemailer** for transactional email delivery (OTP codes)
- **Google Gemini API** powering the AI legal assistant
- **Bcrypt** for password hashing and **JWT** for stateless sessions

### Architecture

- **MVC pattern** on the backend: Models (Mongoose schemas), Controllers (business logic), Routes (endpoints)
- **Layered frontend**: reusable pages under `pages/`, shared layouts under `layouts/`, services under `services/`, and locale files under `locales/`
- **Role-based dashboards** rendered through a shared `DashboardLayout` with per-role navigation

---

## Features

- **OTP-based authentication** — passwordless login via email one-time passwords
- **Smart Match** — algorithmic lawyer recommendations scored by specialization, experience, rating, location, availability, and fee
- **Legal Aid directory** — curated list of free/low-cost legal assistance programs
- **Appointment system** — multi-step booking wizard with server-validated time slots
- **Advanced scheduling** — recurring weekly availability, consultation duration, buffer times, holidays, and timezone support
- **Google-Calendar-style calendar** — month grid with status-colored appointments and daily agenda
- **AI Legal Assistant** — chat interface with voice input powered by Google Gemini
- **Real-time messaging** — instant chat between clients and lawyers with unread badges
- **Real-time notifications** — Socket.IO push alerts for appointments, messages, hearings, and case updates
- **Case management** — case creation, timelines, document uploads, party tracking, and status workflow
- **Document management** — secure upload/view/delete with Cloudinary storage
- **Admin console** — dark-themed dashboard for user, appointment, case, and content management
- **Full i18n** — complete English and Tamil language support across the interface

---

## Implementation Phases

### Phase 1 — Foundation & Authentication

- **Project scaffolding** — separate React (Vite) frontend and Express backend with shared configuration conventions.
- **User model design** — a single `User` schema supporting three roles (client, lawyer, admin) with profile fields for each.
- **OTP login flow** — email-based one-time password generation, expiry, and verification for secure passwordless sign-in.
- **JWT session management** — token issuance, stateless verification middleware, and protected route guards on the frontend.
- **Auth context** — centralized `AuthContext`/`useAuth` hooks providing login state, role, and profile to every page.
- **Email delivery** — Nodemailer integration sending OTP codes with styled templates.

### Phase 2 — Lawyer Discovery & Matching

- **Lawyer directory** — browsable list with search, specialization filters, ratings, and fee display.
- **Lawyer profile pages** — hero banner, verification badge, education timeline, achievements, reviews, and contact details.
- **Smart Match engine** — weighted scoring across specialization match, years of experience, rating, availability, city proximity, and consultation fee.
- **Location filtering fix** — hard city/state matching so clients only see genuinely local lawyers.
- **Legal Aid directory** — static data-driven listing of government and NGO legal assistance schemes.

### Phase 3 — Appointments & Scheduling

- **Multi-step booking wizard** — date/slot/type selection followed by details and confirmation with a recap card.
- **Availability engine** — server-side slot generation from recurring weekly patterns, slot duration, buffer times, holidays, and timezone awareness.
- **Appointment lifecycle** — pending → confirmed/rejected → completed/cancelled with notifications to both parties at every transition.
- **Lawyer calendar** — Google-Calendar-style month grid showing colored appointment chips, legend, and per-day agenda.
- **Lawyer appointment dashboard** — stats strip, filter tabs, client details, and confirm/reject actions.

### Phase 4 — Cases & Documents

- **Case management** — creation, status/priority tracking, party assignment, next hearing dates, and internal notes.
- **Case timelines** — chronological update feed visible to both client and lawyer.
- **Document system** — upload to Cloudinary, list from MongoDB, in-browser viewing, and deletion.
- **Case detail redesign** — navy hero with metadata tiles, parties cards, timeline, documents grid, and progress update form.

### Phase 5 — Communication & Notifications

- **Messaging system** — conversation list, thread view, search, unread counts, and real-time delivery over Socket.IO.
- **Send Message flow** — modal on lawyer profiles that opens (or creates) a direct conversation.
- **Real-time notifications** — bell dropdown fed by Socket.IO events for messages, appointment changes, hearing reminders, and case updates.
- **Cross-role dashboards** — redesigned client and lawyer dashboards with stat cards, quick actions, and recent activity.

### Phase 6 — AI Assistant & Internationalization

- **AI Legal Assistant** — full-page chat UI with suggestion cards, embedded voice mic and send button, and streaming-style responses.
- **Gemini integration** — backend controller routing legal questions to Google Gemini with an API-key environment variable.
- **Voice input** — browser speech recognition for hands-free questions.
- **Tamil translation** — full `ta` locale covering navigation, dashboards, forms, and messages alongside English.

### Phase 7 — Admin Panel & Polish

- **Admin console** — dark-themed interface managing users, appointments, cases, articles, and platform statistics.
- **Appointment management fix** — corrected population of client/lawyer fields in admin queries.
- **UI polish passes** — navy/gold redesigns across dashboards, booking, case detail, messages, assistant, and lawyer profile pages.
- **Documentation** — consolidated README replacing scattered progress notes; removal of development banners from production pages.

---

## Project Structure

```
LegalEase/
├── backend/
│   ├── controllers/     # Business logic for auth, appointments, cases, etc.
│   ├── models/          # Mongoose schemas (User, Lawyer, Appointment, Case, Message...)
│   ├── routes/          # Express route definitions
│   ├── middleware/      # JWT auth, error handling
│   ├── utils/           # Availability/slot engine, helpers
│   ├── socket.js        # Socket.IO server with JWT room auth
│   └── server.js        # App entry point (HTTP + Socket.IO)
└── frontend/
    └── src/
        ├── components/  # Shared UI (Navbar, SmartRecommendations...)
        ├── pages/       # client/, lawyer/, admin/, shared/ page components
        ├── layouts/     # DashboardLayout with role-based navigation
        ├── context/     # AuthContext and hooks
        ├── services/    # API clients (appointments, messages, socket...)
        ├── locales/     # en/ and ta/ translation JSON files
        └── data/        # Static data (legal aid listings, etc.)
```

---

## How to Run

### Prerequisites

- Node.js (v18 or later)
- MongoDB Atlas account (or local MongoDB instance)
- Cloudinary account for document storage
- Google Gemini API key for the AI assistant
- Gmail account (or SMTP credentials) for OTP emails

### Backend

1. Navigate to the `backend` folder.
2. Install dependencies with `npm install`.
3. Create a `.env` file with the required variables (see below).
4. Start the development server with `npm run dev` (nodemon).
5. The API runs on **port 5000** with health check at `/health` and endpoints under `/api`.

### Frontend

1. Navigate to the `frontend` folder.
2. Install dependencies with `npm install`.
3. Start the dev server with `npm run dev` (Vite).
4. Open **http://localhost:5173** in the browser.

### Verification Commands

- **Lint:** `npx eslint src` inside `frontend`
- **Build:** `npm run build` inside `frontend`
- **Backend syntax check:** `node --check` on modified controller files

---

## Environment Variables

### Backend (`backend/.env`)

| Variable | Purpose |
|---|---|
| `MONGODB_URI` | MongoDB Atlas connection string |
| `JWT_SECRET` | Secret key for signing auth tokens |
| `JWT_EXPIRE` | Token expiration duration |
| `CLIENT_URL` / `FRONTEND_URL` | Allowed frontend origin for CORS and sockets |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret |
| `EMAIL_USER` | Gmail/SMTP username for OTP emails |
| `EMAIL_PASS` | App password for email delivery |
| `GEMINI_API_KEY` | Google Gemini API key for the AI assistant |
| `GEMINI_MODEL` | Gemini model name (optional override) |
| `PORT` | Server port (default 5000) |

### Frontend (`frontend/.env`)

| Variable | Purpose |
|---|---|
| `VITE_API_URL` | Backend API base URL (default `http://localhost:5000/api`) |

---

## Key API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/send-otp` | Send OTP to email for login |
| POST | `/api/auth/verify-otp` | Verify OTP and issue JWT |
| GET | `/api/lawyers` | List/search lawyers with filters |
| GET | `/api/lawyers/recommendations` | Smart Match scored recommendations |
| GET | `/api/lawyers/:id` | Lawyer profile details |
| GET | `/api/lawyers/availability/:id/:date` | Computed bookable slots for a date |
| POST | `/api/appointments` | Create appointment (server-validated slot) |
| GET | `/api/appointments/stats` | Appointment counts by status |
| GET/POST | `/api/messages` | Conversations, threads, send message |
| GET/POST | `/api/cases` | Case CRUD and timeline updates |
| POST | `/api/ai/chat` | AI legal assistant query |
| GET | `/api/admin/*` | Admin management endpoints |

---

## Roles & Access

### Client

- Browse and filter lawyers; view detailed profiles
- Smart Match recommendations and Legal Aid directory
- Book, view, and cancel appointments through the wizard
- Message lawyers in real time; receive notifications
- File cases, upload documents, track timelines and hearings
- Use the AI Legal Assistant with voice input

### Lawyer

- Manage profile, availability (weekly pattern, buffers, holidays, timezone)
- View Google-Calendar-style schedule and appointment statistics charts
- Confirm/reject bookings; update case progress and timelines
- Message clients; receive real-time notifications

### Admin

- Dark-themed console for platform oversight
- Manage users, appointments, cases, articles, and statistics
- Monitor bookings and platform activity

---

## License

This project was developed as an academic final-year project.
