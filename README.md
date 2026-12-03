# CleanStreet — Report Waste. Build a Cleaner Pune.

CleanStreet is a full-stack civic waste reporting and automated municipal notification platform built for a college **Community Engagement Project (CEP)** on Waste Management and Cleanliness in **Pune, Maharashtra, India**.

Citizens can capture or upload a photograph of roadside garbage, overflowing dustbins, plastic waste, or illegal dumping, automatically detect GPS coordinates on OpenStreetMap, and submit a complaint without creating an account. CleanStreet stores the complaint in SQLite and automatically dispatches an email with the attached photograph and clickable Google Maps link to **Pune Municipal Corporation (PMC)** (`feedback@punecorporation.org`) when Live Mode is enabled.

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Tailwind CSS v4, Lucide Icons, Motion (Framer Motion), Recharts
- **Maps & Location:** Leaflet, OpenStreetMap, Browser Geolocation API, Nominatim Reverse Geocoding
- **Backend:** Node.js, Express.js, TypeScript (`tsx`)
- **Database:** SQLite (`better-sqlite3` with WAL mode and parameterized statements)
- **Email Automation:** Nodemailer (SMTP / Gmail App Password) with automatic retry, duplicate prevention, and audit logs
- **Security:** `scrypt` password hashing, server-verified Bearer sessions, math CAPTCHA, IP rate limiting, magic-byte upload verification, EXIF metadata stripping, photo moderation gate, and CSV formula-injection escaping

---

## Project Structure

```text
cleanstreet/
├── server.ts                  # Express backend, API routes, Vite dev / static prod serving
├── server/
│   ├── db.ts                  # SQLite schema, WAL setup, parameterized queries, Pune seed data
│   ├── mailer.ts              # Nodemailer SMTP service, exact PMC template, retries, Demo Mode
│   └── security.ts            # scrypt hashing, CAPTCHA, rate limiter, EXIF stripper, path checks
├── src/
│   ├── App.tsx                # Main application shell (navigation, i18n, dark/light theme)
│   ├── types.ts               # Shared TypeScript interfaces
│   ├── i18n/translations.ts   # English, Marathi, and Hindi language packs
│   ├── utils/imageCompress.ts # Client-side Canvas compression & format validation
│   ├── components/            # Navbar, Footer, BrandLogo, LeafletMap, StatusText
│   └── pages/                 # Home, ReportWaste, TrackComplaint, LiveMap, Impact, About, Admin
├── data/                      # Auto-created persistent SQLite DB & uploaded photos (gitignored)
├── .env.example               # Environment configuration template
└── package.json
```

---

## Local Installation (Windows, macOS & Linux)

### 1. Prerequisites
- Install **Node.js 20 LTS or newer** from [https://nodejs.org](https://nodejs.org)
- Install **Git** from [https://git-scm.com](https://git-scm.com)

### 2. Setup on Windows (PowerShell or VS Code Terminal)
```powershell
# Clone your repository
git clone https://github.com/<your-username>/cleanstreet.git
cd cleanstreet

# Install dependencies
npm install

# Copy environment template
Copy-Item .env.example .env

# Start development server on http://localhost:3000
npm run dev
```

Open **http://localhost:3000** in your browser.

---

## Gmail SMTP & Google App Password Configuration

Never use your normal Gmail login password. Use a dedicated 16-character **Google App Password**:

1. Sign in to your Google Account and go to **Security** (`https://myaccount.google.com/security`).
2. Enable **2-Step Verification** if not already turned on.
3. Open **App Passwords** (`https://myaccount.google.com/apppasswords`).
4. Enter an app name such as `CleanStreet Pune` and click **Create**.
5. Copy the 16-character password (remove spaces) and configure `.env` (or your host's Secrets panel):

```env
MUNICIPAL_EMAIL=feedback@punecorporation.org
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your_gmail@gmail.com
SMTP_PASS=your16charapppassword
SMTP_FROM=your_gmail@gmail.com
ADMIN_PASSWORD=YourStrongAdminPassword123!
SESSION_SECRET=replace_with_32_plus_char_random_hex_string
DEMO_MODE=true
TEST_EMAIL=your_test_inbox@gmail.com
```

### Demo Mode vs. Live Mode
- **`DEMO_MODE=true` (Default):** Ideal for college project presentations and testing. Complaints are never emailed to PMC. If `SMTP_USER`, `SMTP_PASS`, and `TEST_EMAIL` are set, real test emails go only to `TEST_EMAIL`. Otherwise, emails are captured in the SQLite **Demo Sandbox** and can be inspected in the Admin Dashboard.
- **`DEMO_MODE=false` (Live Mode):** Enables real automated email forwarding to `feedback@punecorporation.org`. Complaints only display **"Forwarded to PMC"** after the SMTP server confirms delivery.

---

## Publishing to GitHub

Make sure `.env` and `data/` remain ignored by `.gitignore` so credentials and citizen uploads are never pushed.

```bash
git init
git add .
git commit -m "Initial commit: CleanStreet Pune full-stack civic platform"
git branch -M main
git remote add origin https://github.com/<your-username>/cleanstreet.git
git push -u origin main
```

---

## Online 24/7 HTTPS Deployment (With Persistent Storage)

Because CleanStreet uses **SQLite** and saves uploaded photographs to disk, deploy on a Node.js host that supports a **persistent mounted volume** so records and photos survive restarts:

### Option 1: Render.com (Starter Web Service + Persistent Disk)
1. Connect your GitHub repo on [Render](https://render.com) as a **Web Service**.
2. **Build Command:** `npm install && npm run build`
3. **Start Command:** `npm start`
4. Attach a **Persistent Disk** mounted at `/var/data` (1 GB is plenty for a CEP project).
5. Add Environment Variables in Render Dashboard:
   - `DB_PATH=/var/data/cleanstreet.db`
   - `UPLOADS_DIR=/var/data/uploads`
   - `MUNICIPAL_EMAIL=feedback@punecorporation.org`
   - `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`
   - `ADMIN_PASSWORD`, `SESSION_SECRET`, `DEMO_MODE`
6. Render automatically provisions free HTTPS TLS certificates.

### Option 2: Railway.app (Node.js + Volume)
1. Deploy directly from your GitHub repo on [Railway](https://railway.app).
2. Add a **Volume** mounted at `/app/data`.
3. Set `DB_PATH=/app/data/cleanstreet.db` and `UPLOADS_DIR=/app/data/uploads`, plus your SMTP and Admin environment variables.
4. Railway exposes an automatic HTTPS domain.

### Option 3: Fly.io (Free/Low-Cost Persistent Volume)
1. Run `fly launch` and create a persistent volume (`fly volumes create cleanstreet_data --size 1`).
2. Mount the volume at `/data` in `fly.toml` and set secrets via `fly secrets set SMTP_USER=... SMTP_PASS=... ADMIN_PASSWORD=...`.
