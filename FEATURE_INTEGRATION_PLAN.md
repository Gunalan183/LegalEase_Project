# LegalEase – Feature Integration Plan

## Phase 1 – Project Analysis (Complete)

### Architecture
- **Frontend:** React 19 + Vite, React Router v7, Tailwind CSS v4, Axios (`src/services/api.js`), react-hot-toast, recharts.
- **Backend:** Node.js + Express 5, Mongoose 9, JWT auth (`middleware/auth.js` → `protect`, `authorize`, `adminOnly`), routes mounted in `server.js` under `/api/*`.
- **Auth:** JWT in cookies; roles `client`, `lawyer`, `admin` via `ProtectedRoute` + `DashboardLayout` (role-based sidebar nav in `navByRole`).
- **Design system:** Client/lawyer = light navy/gold theme (`navy-*`, `gold-*`); Admin = dark purple "security console" theme (role-conditional in `DashboardLayout`).

### Existing pieces we will reuse
- `GET /api/lawyers` (`lawyerController.getAllLawyers`) — already supports `specialization`, `city`, `experience`, `search`, `sortBy`, pagination; populates user info.
- `Lawyer` model fields: `specialization` (enum), `officeAddress.city/state`, `experience`, `consultationFee`, `availability`, `languages`, `verificationStatus`, `rating`, `isAvailableForAppointment`.
- `Article` model: title/excerpt/content/category/status/author — **no language field yet** (needed for Tamil articles).
- `lawyerService.js` (`getAllLawyers`, `getLawyerByUserId`), `appointmentService.js` (`createAppointment` flow via `/client/appointments/book/:lawyerId`).
- Navbar (`components/Navbar.jsx`) for public pages; `DashboardLayout.jsx` top bar for logged-in users.

### New dependencies needed
- Frontend: `i18next`, `react-i18next`, `i18next-browser-languagedetector`.
- Backend: none required — Gemini REST API via native `fetch` (Node 18+). Optional fallback: `@google/generative-ai`.

---

## Phase 2 – AI Legal Assistant

**Backend**
- New `backend/controllers/aiController.js` → `legalAssistant` handler.
- New `backend/routes/aiRoutes.js` → `POST /api/legal-assistant`, mounted in `server.js` as `app.use('/api/legal-assistant'...)` — actually `app.use('/api/ai', aiRoutes)` with `router.post('/legal-assistant')`.
- Route protected with `protect` (any logged-in role) — key stays server-side.
- Calls Gemini `generateContent` REST endpoint with `GEMINI_API_KEY` env var; system prompt enforcing: simple Indian-law explanations, no outcome guarantees, disclaimer + recommend consulting a lawyer, admit uncertainty.
- Returns `{ success, reply }`; proper 500/503 error handling when key missing or API fails.

**Frontend**
- New `src/pages/shared/AIAssistant.jsx` — chat UI (message bubbles, typing indicator, clear-chat button, session history in component state, error toast/banner).
- New `src/services/aiService.js` → `askLegalAssistant(message, history)`.
- Routes: `/client/assistant` and `/lawyer/assistant` inside `DashboardLayout` (shared component); nav items added to `navByRole.client` and `navByRole.lawyer` ("AI Assistant", Sparkles icon).

**Env:** add `GEMINI_API_KEY` to `.env.example` + `.env`.

---

## Phase 3 – Tamil & English Support

- Install `i18next react-i18next i18next-browser-languagedetector`.
- New `src/i18n.js` (init, language detector, `en`/`ta` resources), `src/locales/en/translation.json`, `src/locales/ta/translation.json`.
- Language selector (EN/தமிழ் toggle) in `Navbar.jsx` (public) and `DashboardLayout.jsx` header (dashboards); persisted via localStorage; no page refresh (react-i18next re-renders).
- Translate: navbar links, sidebar `navByRole` labels, dashboard page titles, and key dashboard labels/buttons. Full-page translation of every string is staged — Phase 3 covers navigation + dashboard chrome; deeper page strings follow the same key pattern.
- Tamil font: add `Noto Sans Tamil` (Google Fonts) + Tamil-capable font stack in `index.css` when `lang="ta"`.
- **Bilingual articles:** add `language: { type: String, enum: ['en','ta'], default: 'en' }` to `Article` model; admin create/edit form gets a language selector; public `Articles.jsx`/`ArticleDetail.jsx` filter by current i18n language; backend `getAllArticles` accepts `?language=`.

---

## Phase 4 – Smart Lawyer Recommendation

**Backend**
- New `GET /api/lawyers/recommend?city=&specialization=` in `lawyerController` (or dedicated handler): rule-based scoring — specialization match (required or weighted), city match, verified status boost, experience, lower fee, `isAvailableForAppointment`; returns top N with score breakdown.

**Frontend**
- New `src/components/SmartRecommendations.jsx` (or `pages/client/SmartMatch.jsx`): location input/select + legal-issue select (mapped to Lawyer specialization enum), calls recommend endpoint, renders lawyer cards (avatar initial, name, specialization chips, experience, city, fee, rating) with **View Profile** → `/client/lawyers/:id` and **Book Appointment** → `/client/appointments/book/:lawyer.userId._id`; loading skeleton + empty state.
- Placed as a section on `ClientDashboard` (and optionally linked from `LawyerList`). No fake data — real DB results only.

---

## Phase 5 – Integration & Testing
- Verify auth flows, all existing pages still render, eslint + `npm run build`.
- Update `README.md` and `.env.example` with `GEMINI_API_KEY`.
- Manual test checklist per feature.

## Files to be created
- `backend/controllers/aiController.js`, `backend/routes/aiRoutes.js`
- `frontend/src/pages/shared/AIAssistant.jsx`, `frontend/src/services/aiService.js`
- `frontend/src/i18n.js`, `frontend/src/locales/en/translation.json`, `frontend/src/locales/ta/translation.json`
- `frontend/src/components/SmartRecommendations.jsx` (name TBD)

## Files to be modified
- `backend/server.js` (mount aiRoutes), `backend/controllers/lawyerController.js` (+recommend), `backend/routes/lawyerRoutes.js`, `backend/models/Article.js` (+language), `backend/controllers/articleController.js` (+language filter), `backend/.env.example`
- `frontend/src/App.jsx` (assistant routes), `frontend/src/layouts/DashboardLayout.jsx` (nav items + language selector), `frontend/src/components/Navbar.jsx` (language selector + i18n labels), `frontend/src/index.css` (Tamil font), `frontend/src/pages/client/ClientDashboard.jsx` (recommendation section), `frontend/src/pages/public/Articles.jsx` + `ArticleDetail.jsx` (language filter), `frontend/src/pages/admin/AdminArticles.jsx` (language field), `package.json` (i18n deps), `README.md`

## Rules honored
- No backend behavior removed; all new endpoints additive. No secrets in frontend. No mock/fake lawyer data.
