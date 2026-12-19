# SAHAARA

> **Care, even from miles away.**  
> A calm, consent-based daily care check-in and routine companion connecting older adults living independently with their trusted caregivers.

**Status:** Working local MVP (not a clinically validated product). Use **only fictional/synthetic data** during development and demonstrations. SAHAARA does not diagnose, prescribe, predict illness, track emergencies, or guarantee delivery of alerts.

---

## Key Features

### Older Adult Experience
- **Onboarding & Accessibility**: Language selection (English, हिंदी, मराठी for core onboarding/greeting text + Web Speech preview), text-size scaling (`Standard`, `Large`, `Extra`), optional browser read-aloud/dictation, and reduced-motion toggle.
- **Daily Check-In**: Simple 3-step check-in covering mood (`Good`, `Okay`, `Not Well`), routine completion (`Yes`, `Partially`, `Not Yet`, `Not Applicable`), and support needed (`No`, `Yes, please check on me`, `I need urgent help`) plus an optional note (up to 500 characters) with an explicit sharing disclosure.
- **Urgent Help Guidance**: Selecting urgent help immediately displays direct guidance to contact local emergency services or someone nearby rather than waiting for the app.
- **Routine Reminders**: Create daily or one-time reminders (`medicine`, `appointment`, `task`), mark today's items complete, and manage/remove active reminders.
- **Check-In History**: Interactive monthly calendar showing up to 30 recent check-ins with mood, routine status, support requests, timestamps, and notes.
- **Consent-Based Caregiver Linking**: Generate a private, single-use 24-hour invitation code, copy it to share privately, view connected caregivers, and revoke access at any time. No pre-link check-in history is shared.

### Caregiver Experience
- **Responsive Dashboard**: Mobile card layout with bottom navigation and detail modal; desktop workspace with persistent left navigation rail and two-column overview.
- **Consent Acceptance & Management**: Enter an invitation code to connect with an older adult; disconnect at any time.
- **Transparent Status & Alerts**: View latest post-consent check-ins, daily deadlines, `missed_checkin`, `reported_concern`, and `urgent_concern` prompts, filter alerts (`All`, `Open`, `Acknowledged`, `Resolved`), and record human acknowledgment.

### Security & Backend
- **Node.js 24+ REST API** with built-in SQLite (`node:sqlite`, WAL mode, foreign keys).
- **Authentication**: Salted `scrypt` password hashing (10–128 characters required), SHA-256 hashed session tokens in `HttpOnly; SameSite=Strict` cookies (7-day expiry).
- **Access Control & CSRF**: Role-based authorization (`older_adult` vs `caregiver`), ownership checks, same-origin checks on state-changing requests, and auth rate limiting (20 attempts/minute/IP).
- **Zero Backend Dependencies**: Backend uses only Node.js standard library modules.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite 6, React Router 7, Tailwind CSS 3 (`@tailwindcss/forms`) |
| Design Assets | Original Stitch HTML/Tailwind exports preserved in `stitch/` |
| Backend | Node.js 24+, built-in `node:http` REST API |
| Database | SQLite via Node's built-in `node:sqlite` |
| Auth | `scrypt` password hashing, hashed session tokens, `HttpOnly` / `SameSite=Strict` cookies |
| Testing | Node.js built-in test runner (`node --test`), GitHub Actions CI |

---

## Project Structure

```text
sahaara/
├── src/                        # Node.js + SQLite REST API backend
│   ├── server.mjs              # HTTP routes, auth, CSRF, RBAC, background alert scan
│   ├── db.mjs                  # SQLite schema & connection setup
│   └── domain.mjs              # Password hashing, time zones, rule engine
├── web/                        # React + Vite + Tailwind CSS frontend
│   ├── index.html              # Google Fonts & app entry
│   ├── vite.config.js          # Dev/preview server & /api proxy config
│   ├── tailwind.config.js      # SAHAARA Stitch design tokens
│   ├── package.json            # Frontend dependencies
│   └── src/
│       ├── api.mjs             # Browser API client (copied from frontend/api.mjs)
│       ├── assets/images/      # Deduplicated editorial images from stitch/
│       ├── components/         # Reusable UI components & layout shell
│       ├── context/            # AuthContext & in-memory PrefsContext
│       ├── pages/              # Onboarding, elderly, caregiver & shared pages
│       ├── utils/              # Formatting, i18n dictionary, Web Speech helpers
│       └── App.jsx             # React Router routes & role guards
├── frontend/
│   └── api.mjs                 # Original reusable API client reference
├── stitch/                     # Original 16 exported Stitch UI screens (reference)
├── public/                     # Original minimal developer API test UI
├── docs/                       # API contract, Stitch brief & integration guide
├── tests/
│   └── api.test.mjs            # Automated backend API & persistence tests
├── .github/workflows/ci.yml    # GitHub Actions workflow for backend tests
├── .gitignore
├── package.json                # Backend scripts (zero dependencies)
└── README.md
```

---

## Installation & Local Development

### Prerequisites
- **Node.js 24 or newer** (required for built-in `node:sqlite`)
- **npm** (bundled with Node.js)

### 1. Install frontend dependencies
The backend requires **zero** `npm install` packages. Install dependencies for the React frontend inside `web/`:

```bash
npm --prefix web install
```

### 2. Run the backend server (Terminal 1)
```bash
npm start
```
The API server starts on `http://127.0.0.1:3000`. Check health at `http://127.0.0.1:3000/api/health`.

### 3. Run the React frontend (Terminal 2)
```bash
npm --prefix web run dev
```
Open **http://localhost:5173**. Vite proxies `/api` requests to `http://127.0.0.1:3000` while preserving the `Host` header for same-origin CSRF checks and session cookies.

*(Always use the same hostname—`localhost`—throughout your browser session.)*

---

## Testing & Production Build

### Run backend automated tests
```bash
npm test
```

### Build frontend for production
```bash
npm --prefix web run build
```
The static bundle is generated in `web/dist/`.

### Preview the production build locally (with backend running)
```bash
npm --prefix web run preview
```

### Security audit (frontend dependencies)
```bash
npm --prefix web audit
```

---

## Try the Demo Flow (Fictional Data Only)

1. Open **http://localhost:5173** in Window A and click **Get Started**.
2. Choose a language, select **Myself**, and register an older adult account (e.g. `adult@example.test`, password **10–128 characters**).
3. On **Family & Consent** (`/caregivers`), click **Create invitation** and copy the generated one-time code.
4. Open an incognito Window B, register a **Caregiver** account (e.g. `caregiver@example.test`), and paste the invitation code to connect.
5. In Window A, add a daily reminder, mark it complete, and submit a daily check-in selecting **"Yes, please check on me"** or **"I need urgent help"**.
6. In Window B, click **Refresh**. Review the check-in and open alert under **Alerts**, then click **Acknowledge**.
7. To test **missed check-in alerts**, set the older adult's daily deadline in **Profile & Settings** earlier than their current local time *before* submitting today's check-in, then refresh the caregiver dashboard.
8. Revoke access from Window A (or disconnect from Window B) and refresh Window B to verify immediate removal of shared data.

---

## Environment Configuration (Backend)

| Variable | Default | Purpose |
|---|---|---|
| `PORT` | `3000` | HTTP server port |
| `HOST` | `127.0.0.1` | Bind address (`0.0.0.0` only behind a suitable reverse proxy) |
| `DB_PATH` | `data/sahaara.db` | SQLite database file path (auto-created, gitignored) |
| `SECURE_COOKIES` | `false` | Set `true` when serving over HTTPS |
| `PUBLIC_ORIGIN` | inferred from request | Exact deployed frontend origin (e.g. `https://your-domain.example`) |

See [docs/api.md](docs/api.md) for the complete REST API contract.

---

## Safety, Privacy & Limitations

- **Not a medical product**: Rules generate communication prompts only—no diagnoses, prescriptions, risk scores, or clinical predictions.
- **No emergency dispatch**: In an emergency, contact local emergency services or someone nearby immediately.
- **In-app alerts only**: No SMS, email, or push notifications; alerts require a running server and dashboard refresh. Historical missed check-in recovery is capped at 30 days.
- **Prototype scope**: No email verification, password reset/account recovery, encryption at rest, automated retention/deletion workflows, or formal clinical/privacy compliance review.
- **Local-only UI preferences**: Language, text size, voice toggle, and reduced-motion preferences are stored in memory only (not persisted in SQLite or `localStorage`). No care data, notes, passwords, or invitation codes are stored in `localStorage`.
- **Use synthetic data only.** Production deployment with real personal health information requires comprehensive security, privacy, legal, and medical safety review.

---

## Credits

Built from the **ADAPTICS** healthcare hackathon concept by Samruddhi Bhingardeve. UI designs exported from Stitch (`stitch/`).
