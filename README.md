# Pollify — Real-Time Polling & Survey Platform

Pollify is a full-stack, real-time polling and survey platform built with **React (Vite)**, **Node.js**, **Express.js**, and **SQLite (`better-sqlite3`)**. Users can create custom polls, share them, cast verified votes with database-enforced duplicate protection, monitor live animated results, and manage their own surveys through a modern SaaS dashboard.

---

## Features

- **Modern SaaS Landing Page & Dashboard**: Responsive layout with sidebar navigation, top status bar, customizable browser profile, live API connectivity badge, and toast notifications.
- **Create Custom Polls**: Add a question, description, category, 2–15 dynamic answer options, and an optional future expiration date with full client- and server-side validation.
- **Explore & Filter Polls**: Search polls by keyword, filter by category pills, or filter by `Active` / `Closed` status.
- **Verified Voting & Duplicate Prevention**: Persistent anonymous voter identifiers stored in `localStorage` paired with a SQLite `UNIQUE(poll_id, voter_id)` constraint and transactional voting logic prevent duplicate ballots.
- **Live Real-Time Results**: Dynamic percentages calculated from SQLite vote counts, animated color-coded horizontal bars, leading-option trophy indicators, user vote badges, empty states, and automatic 5-second background polling.
- **My Polls Management**: View polls created from your profile, edit poll details (and options before votes arrive), close or reopen polls, and delete polls with confirmation dialogs.
- **Live Analytics Dashboard & Recharts**: Real-time totals for polls created, votes received, active/completed polls, plus interactive Recharts visualizations (**Poll Category Distribution Doughnut**, **Voting Distribution Pie**, **Weekly Voting Activity Bar**, and **Poll Creation Trends Line**) alongside recently created polls and voting activity.
- **Individual Poll Results Analytics**: Every poll details page displays 4 summary cards (Total Votes, Leading Option, Answer Options, Poll Status), animated progress bars, a **Recharts Horizontal Bar Chart**, and a **Recharts Doughnut Chart**.

---

## Technology Stack

### Frontend
- **React 19** with **Vite 6**
- **React Router DOM 7** for multi-page routing
- **Recharts** for responsive interactive data visualizations (`BarChart`, `PieChart`, `LineChart`, `ResponsiveContainer`, `Tooltip`, `Legend`)
- **Axios** for centralized REST API integration
- **Lucide React** for crisp vector icons
- **CSS3** (custom responsive SaaS design system with no external UI framework dependency)

### Backend
- **Node.js** & **Express.js** (REST API architecture)
- **CORS** & **dotenv** for origin control and environment configuration
- **SQLite** via **`better-sqlite3`** for fast, persistent, transactional relational storage

---

## Architecture

```text
┌────────────────────────────┐         HTTP / JSON (Axios)         ┌─────────────────────────────┐
│   React + Vite Frontend    │ ────────────────────────────────────▶ │   Express.js REST API       │
│   http://localhost:5173    │ ◀──────────────────────────────────── │   http://localhost:5000     │
└────────────────────────────┘         VITE_API_URL=/api             └──────────────┬──────────────┘
                                                                                    │
                                                                                    │ better-sqlite3
                                                                                    │ (Transactions + FK +
                                                                                    │  UNIQUE Constraints)
                                                                                    ▼
                                                                     ┌─────────────────────────────┐
                                                                     │   SQLite Persistent DB      │
                                                                     │   backend/database/         │
                                                                     │   pollify.db                │
                                                                     └─────────────────────────────┘
```

---

## Folder Structure

```text
polling/
├── frontend/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   │   ├── ConfirmDialog.jsx
│   │   │   ├── DashboardAnalytics.jsx
│   │   │   ├── EmptyState.jsx
│   │   │   ├── ErrorState.jsx
│   │   │   ├── Layout.jsx
│   │   │   ├── LiveResultsPanel.jsx
│   │   │   ├── LoadingSpinner.jsx
│   │   │   ├── PollCard.jsx
│   │   │   ├── PollResultsCharts.jsx
│   │   │   ├── Sidebar.jsx
│   │   │   ├── ToastContainer.jsx
│   │   │   ├── TopBar.jsx
│   │   │   └── UserProfileModal.jsx
│   │   ├── context/
│   │   │   ├── ToastContext.jsx
│   │   │   └── UserContext.jsx
│   │   ├── hooks/
│   │   │   └── usePollingInterval.js
│   │   ├── pages/
│   │   │   ├── CreatePollPage.jsx
│   │   │   ├── DashboardPage.jsx
│   │   │   ├── ExplorePollsPage.jsx
│   │   │   ├── LandingPage.jsx
│   │   │   ├── MyPollsPage.jsx
│   │   │   ├── NotFoundPage.jsx
│   │   │   └── PollDetailsPage.jsx
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── styles/
│   │   │   └── global.css
│   │   ├── utils/
│   │   │   └── formatters.js
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
│
├── backend/
│   ├── config/
│   │   └── env.js
│   ├── controllers/
│   │   ├── dashboardController.js
│   │   ├── pollController.js
│   │   └── voteController.js
│   ├── database/
│   │   ├── db.js
│   │   └── seed.js
│   ├── middleware/
│   │   └── errorHandler.js
│   ├── routes/
│   │   ├── dashboardRoutes.js
│   │   └── pollRoutes.js
│   ├── utils/
│   │   ├── percentages.js
│   │   ├── pollFormatter.js
│   │   └── validators.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
│
├── .gitignore
└── README.md
```

---

## Database Schema & ER Diagram

SQLite is initialized automatically on server startup (`backend/database/db.js`) with `PRAGMA foreign_keys = ON` and WAL mode enabled.

```mermaid
erDiagram
    POLLS ||--o{ OPTIONS : "has"
    POLLS ||--o{ VOTES : "receives"
    OPTIONS ||--o{ VOTES : "chosen_in"

    POLLS {
        INTEGER id PK "PRIMARY KEY AUTOINCREMENT"
        TEXT question "NOT NULL"
        TEXT description "NOT NULL DEFAULT ''"
        TEXT category "NOT NULL DEFAULT 'General'"
        TEXT created_by "NOT NULL DEFAULT 'anonymous'"
        TEXT creator_name "NOT NULL DEFAULT 'Pollify User'"
        TEXT created_at "NOT NULL (ISO-8601)"
        TEXT expires_at "NULLABLE (ISO-8601)"
        TEXT status "CHECK ('active','closed')"
    }

    OPTIONS {
        INTEGER id PK "PRIMARY KEY AUTOINCREMENT"
        INTEGER poll_id FK "REFERENCES polls(id) ON DELETE CASCADE"
        TEXT option_text "NOT NULL"
    }

    VOTES {
        INTEGER id PK "PRIMARY KEY AUTOINCREMENT"
        INTEGER poll_id FK "REFERENCES polls(id) ON DELETE CASCADE"
        INTEGER option_id FK "REFERENCES options(id) ON DELETE CASCADE"
        TEXT voter_id UK "UNIQUE (poll_id, voter_id)"
        TEXT created_at "NOT NULL (ISO-8601)"
    }
```

**Key Integrity Rules:**
- `polls (1) ──< (N) options` with `ON DELETE CASCADE`
- `polls (1) ──< (N) votes` with `ON DELETE CASCADE`
- `options (1) ──< (N) votes` with `ON DELETE CASCADE`
- Composite unique constraint `UNIQUE (poll_id, voter_id)` prevents a voter from casting more than one ballot per poll at the database engine level.

### `polls`
| Column | Type | Constraints |
| :--- | :--- | :--- |
| `id` | `INTEGER` | `PRIMARY KEY AUTOINCREMENT` |
| `question` | `TEXT` | `NOT NULL` |
| `description` | `TEXT` | `NOT NULL DEFAULT ''` |
| `category` | `TEXT` | `NOT NULL DEFAULT 'General'` |
| `created_by` | `TEXT` | `NOT NULL DEFAULT 'anonymous'` |
| `creator_name` | `TEXT` | `NOT NULL DEFAULT 'Pollify User'` |
| `created_at` | `TEXT` | `NOT NULL` |
| `expires_at` | `TEXT` | `DEFAULT NULL` |
| `status` | `TEXT` | `NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'closed'))` |

### `options`
| Column | Type | Constraints |
| :--- | :--- | :--- |
| `id` | `INTEGER` | `PRIMARY KEY AUTOINCREMENT` |
| `poll_id` | `INTEGER` | `NOT NULL`, `FOREIGN KEY (poll_id) REFERENCES polls(id) ON DELETE CASCADE` |
| `option_text` | `TEXT` | `NOT NULL` |

### `votes`
| Column | Type | Constraints |
| :--- | :--- | :--- |
| `id` | `INTEGER` | `PRIMARY KEY AUTOINCREMENT` |
| `poll_id` | `INTEGER` | `NOT NULL`, `FOREIGN KEY (poll_id) REFERENCES polls(id) ON DELETE CASCADE` |
| `option_id` | `INTEGER` | `NOT NULL`, `FOREIGN KEY (option_id) REFERENCES options(id) ON DELETE CASCADE` |
| `voter_id` | `TEXT` | `NOT NULL` |
| `created_at` | `TEXT` | `NOT NULL` |
| *Constraint* | `UNIQUE` | `UNIQUE (poll_id, voter_id)` — enforces one vote per voter per poll |

---

## API Endpoint Documentation

Base URL: `http://localhost:5000/api`

### Health
- **`GET /api/health`** — Verifies Express server and SQLite database connectivity.

### Polls
- **`POST /api/polls`** — Create a new poll with 2–15 unique options.
- **`GET /api/polls`** — List all polls. Supports query params: `search`, `category`, `status`, `created_by`, `voter_id`.
- **`GET /api/polls/:id`** — Get full poll details, options, vote counts, and `has_voted` status for `voter_id`.
- **`PUT /api/polls/:id`** — Update poll details (and options if zero votes have been cast).
- **`DELETE /api/polls/:id`** — Delete a poll and cascade delete its options and votes.
- **`PATCH /api/polls/:id/close`** — Close or reopen a poll.

### Voting & Live Results
- **`POST /api/polls/:id/vote`** — Cast a vote inside a SQLite transaction (`{ option_id, voter_id }`). Validates option ownership and poll status; returns `409 Conflict` if `voter_id` already voted.
- **`GET /api/polls/:id/results`** — Fetch live vote counts, percentages, and leading options.

### Dashboard & Analytics
- **`GET /api/dashboard/stats`** — Returns `totalPolls`, `totalVotes`, `activePolls`, `completedPolls`, and `categoryBreakdown`.
- **`GET /api/dashboard/analytics`** — Returns real-time SQLite chart datasets: `pollCategoryDistribution`, `votingDistribution`, `weeklyVotingActivity` (Monday–Sunday), and `pollCreationTrends`.
- **`GET /api/dashboard/recent`** — Returns `recentPolls` and `recentVotes`.

---

## Environment Variables

### Backend (`backend/.env`)
```env
PORT=5000
NODE_ENV=development
CORS_ORIGIN=http://localhost:5173
DB_PATH=./database/pollify.db
```

### Frontend (`frontend/.env`)
```env
VITE_API_URL=http://localhost:5000/api
```

---

## Installation & Running Locally

### 1. Install Backend Dependencies, Seed Sample Data & Start Server
```bash
cd backend
cp .env.example .env
npm install
npm run seed   # Optional: populates 6 sample polls & 200 votes (idempotent)
npm run dev
```
The Express server runs at `http://localhost:5000`.

### 2. Install Frontend Dependencies & Start Vite Dev Server
Open a second terminal:
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```
The React app runs at `http://localhost:5173`.

> **Single Combined URL:** After running `npm run build` inside `frontend/`, the Express backend at `http://localhost:5000` also serves the built React app and SPA routes together with `/api/*`.

---

## Screenshots

> Add your own captured application screenshots here if needed:
> - **Main Dashboard** — Overview metrics, recent polls, and live voting activity
> - **Poll Creation Form** — Poll builder with category, options, and expiration date
> - **Public Voting Interface** — Answer option selection and vote confirmation
> - **Live Results** — Real-time percentage bars, total votes, and leading option indicator
> - **Mobile Responsive Layout** — Mobile viewport navigation and poll cards

---

## Future Improvements

- WebSocket / Server-Sent Events (SSE) push notifications for sub-second result broadcasting
- Optional multi-select / ranked-choice poll modes
- CSV / JSON export of poll results
- User authentication (JWT / OAuth) for cross-device poll ownership
- Shareable QR codes and embeddable poll widgets
