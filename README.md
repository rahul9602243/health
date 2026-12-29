# Nari Vita — Period Care First

Production-ready full-stack web application for women's cycle care, certified at-home cramp-relief sessions, women-only 11:00 AM – 3:00 PM partner gym slots in Jaipur, 24/7 emergency pharmacy SOS, bilingual Hindi/English voice assistant, and PCOD/PCOS Guard pattern analysis.

## Live Deployment Links

| Resource | URL |
| :--- | :--- |
| Live Frontend URL | `https://<your-frontend-domain>` |
| Live Backend API Base URL | `https://api.<your-domain>.com` |
| API Health Check URL | `https://api.<your-domain>.com/api/health` |
| GitHub Repo URL | `https://github.com/<your-org>/nari-vita` |

## Exact One-Line Live Deployment Commands

- **Database Migration & Seed:** `psql "$DATABASE_URL" -f database/schema.sql && psql "$DATABASE_URL" -f database/seed.sql`
- **Backend Start:** `cd backend && npm install && npm start`
- **Frontend Build:** `cd frontend && npm install && npm run build` (outputs to `frontend/dist`)

## Project Folder Structure

```text
nari-vita/
├── .env.example
├── README.md
├── render.yaml
├── database/
│   ├── schema.sql
│   └── seed.sql
├── backend/
│   ├── Dockerfile
│   ├── Procfile
│   ├── package.json
│   └── src/
│       ├── server.js
│       ├── config/
│       │   ├── db.js
│       │   └── env.js
│       ├── middleware/
│       │   ├── auth.js
│       │   └── errorHandler.js
│       ├── utils/
│       │   ├── crypto.js
│       │   └── cycleMath.js
│       └── routes/
│           ├── health.js
│           ├── auth.js
│           ├── cycles.js
│           ├── bookings.js
│           ├── sos.js
│           ├── pcod.js
│           └── assistant.js
└── frontend/
    ├── index.html
    ├── package.json
    ├── vite.config.js
    ├── tailwind.config.js
    ├── postcss.config.js
    ├── vercel.json
    ├── netlify.toml
    ├── public/
    │   ├── icon.svg
    │   ├── manifest.json
    │   └── sw.js
    └── src/
        ├── main.jsx
        ├── index.css
        ├── App.jsx
        ├── context/AuthContext.jsx
        ├── lib/
        │   ├── api.js
        │   └── mockData.js
        ├── components/
        │   ├── Logo.jsx
        │   ├── Header.jsx
        │   ├── Footer.jsx
        │   ├── Hero3DShowcase.jsx
        │   └── PcodGuardDiagram.jsx
        └── pages/
            ├── LandingPage.jsx
            ├── AuthOnboardingPage.jsx
            ├── DashboardPage.jsx
            ├── MicroGymPage.jsx
            ├── SosPage.jsx
            ├── AssistantPage.jsx
            └── PcodGuardPage.jsx
```

## Security & Architecture Notes

- **Password Hashing:** `bcryptjs` cost 10.
- **Session Management:** Stateless JWT (`Authorization: Bearer <token>`).
- **Encryption at Rest:** AES-256-GCM envelope (`v1:<iv>:<tag>:<ciphertext>`) for sensitive clinical notes, private symptom journal entries, home booking addresses, SOS delivery addresses, and AI assistant message logs.
- **Teen Safety:** Accounts marked `teen` (under 18) cannot book sessions or enable location dispatch until `POST /api/auth/parent-consent` records verified guardian consent.
- **CORS & HTTPS:** Enforced via `ALLOWED_ORIGINS` and `x-forwarded-proto` redirect in production (`NODE_ENV=production`).
- **Health Check:** `GET /api/health` returns service uptime, database latency, and active integration flags.

## Generate Production Secrets

```bash
# JWT_SECRET (64-char hex)
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

# DATA_ENCRYPTION_KEY (32-byte hex for AES-256-GCM)
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

## Hosting Setup

1. **PostgreSQL:** Provision a managed PostgreSQL 14+ instance (Neon, Supabase, RDS, or Render Postgres) and run the migration + seed command above.
2. **Backend:** Deploy `backend/` on Render (using `render.yaml`), Railway, or Docker (`backend/Dockerfile`). Configure all backend variables from `.env.example`.
3. **Frontend:** Deploy `frontend/` on Vercel (`frontend/vercel.json`) or Netlify (`frontend/netlify.toml`). Set `VITE_API_BASE_URL`, `VITE_GOOGLE_MAPS_API_KEY`, and `VITE_APP_ENV=production`.
