# LegalEase — AI-Powered Legal Information & Management Portal

A full-stack MERN application that connects clients with verified lawyers, provides free legal aid information, AI-powered legal assistance, and bilingual (English/Tamil) support.

## Features

### Authentication
- OTP-based login & registration (email OTP via Nodemailer)
- JWT session management with three roles: **Client**, **Lawyer**, **Admin**

### For Clients
- Browse & search verified lawyers by specialization, city, experience
- **Smart Lawyer Match** — rule-based recommendations scored on specialization, location, verification, experience, rating, availability, and fee (`GET /api/lawyers/recommend`)
- Book, view, and cancel appointments
- Track legal cases and documents
- **Legal Aid Assistance** — NALSA/TNSLSA/DLSA information, eligibility criteria, and application steps for Tamil Nadu and all Indian states
- **AI Legal Assistant** — Gemini-powered chatbot for general Indian-law questions, with voice input

### For Lawyers
- Profile management with Bar Council verification workflow
- Upload verification documents (Cloudinary)
- Manage appointments, availability, and cases
- AI Legal Assistant access

### For Admins
- Dark cybersecurity-themed admin console
- User management, lawyer verification queue, appointment & case monitoring
- Article CMS with English/Tamil language support
- Dashboard analytics (recharts) and live system status checks (MongoDB, SMTP, Cloudinary)

### Platform
- **Tamil & English UI** — i18next + react-i18next, language switcher in navbar and dashboard header, persisted preference, Tamil font support
- Bilingual legal articles (`language` field on Article model)
- Responsive navy/gold theme (client & lawyer) and dark purple theme (admin)

## Tech Stack

**Frontend:** React 19, Vite, React Router, Tailwind CSS, i18next/react-i18next, Axios, Recharts, Lucide Icons, React Hot Toast

**Backend:** Node.js, Express 5, MongoDB, Mongoose, JWT, Nodemailer, Cloudinary, Multer, Google Gemini API (native fetch)

## Project Structure

```
LegalEase/
├── backend/
│   ├── config/           # DB & Cloudinary config
│   ├── controllers/      # Route controllers (auth, lawyer, appointment, case,
│   │                     #   article, admin, ai)
│   ├── middleware/       # auth (protect, admin), upload
│   ├── models/           # Mongoose models (User, Lawyer, Appointment,
│   │                     #   Case, Article, ...)
│   ├── routes/           # Express routers
│   ├── services/         # Email service etc.
│   ├── utils/            # Helpers (OTP, tokens)
│   └── server.js         # Entry point
│
└── frontend/
    └── src/
        ├── components/   # Reusable UI (SmartRecommendations, LanguageSwitcher, ...)
        ├── context/      # AuthContext
        ├── data/         # Static data (legalAidData)
        ├── layouts/      # DashboardLayout (role-based themes)
        ├── locales/      # en/ta translation.json
        ├── pages/        # public/, client/, lawyer/, admin/, shared/
        ├── services/     # Axios API wrappers
        └── i18n.js       # i18next configuration
```

## Getting Started

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)
- Gmail account (for OTP emails — use an App Password)
- Cloudinary account (file uploads)
- Google AI Studio API key (AI Legal Assistant)

### Environment Variables

Create `backend/.env`:

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
JWT_EXPIRE=7d

CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

EMAIL_USER=your_email@gmail.com
EMAIL_PASSWORD=your_gmail_app_password

GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=gemini-3.5-flash-lite

FRONTEND_URL=http://localhost:5173
```

> Note: `gemini-2.0-flash` / `gemini-2.5-flash` may not be available to new API keys — `gemini-3.5-flash-lite` is the tested default and can be overridden via `GEMINI_MODEL`.

### Setup

```bash
# Backend
cd backend
npm install
node seedAdmin.js        # creates admin@legalease.com (OTP printed to console)
npm run dev              # http://localhost:5000

# Frontend (new terminal)
cd frontend
npm install
npm run dev              # http://localhost:5173
```

Default admin: `admin@legalease.com` — the OTP is emailed (and printed to the backend console in development).

## Key API Endpoints

| Area | Endpoints |
|---|---|
| Auth | `POST /api/auth/*/send-otp`, `POST /api/auth/*/verify-otp`, `GET /api/auth/me` |
| Lawyers | `GET /api/lawyers`, `GET /api/lawyers/recommend`, `GET /api/lawyers/:id`, profile & document routes |
| Appointments | `POST /api/appointments`, client/lawyer lists, status updates |
| Cases | `GET/POST /api/cases`, `GET /api/cases/:id` |
| Articles | `GET /api/articles?language=en|ta`, admin CRUD |
| AI | `POST /api/ai/legal-assistant` (protected, any role) |
| Admin | users, lawyers (`GET /api/admin/lawyers/:id`), appointments, articles, `GET /api/admin/system-status` |

## Scripts

```bash
# backend
npm run dev     # nodemon
npm start       # production

# frontend
npm run dev     # vite dev server
npm run build   # production build
```

## License

Educational project — final year project.
