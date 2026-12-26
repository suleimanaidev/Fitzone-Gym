# FitZone Gym — Next.js Setup Guide

Frontend-only Next.js app (App Router, plain JS/JSX). No database, no backend, no auth service, no API keys, no environment variables. All data is stored in the browser's `localStorage`; the admin session is in `sessionStorage` (refresh stays logged in, closing the tab logs out).

## Requirements

| Requirement | Version |
|---|---|
| Node.js | **22.12+** (Node **24 LTS** recommended) |
| npm | bundled with Node.js |
| Next.js | **15.5.31** (installed automatically by `npm install`) |

## Quick Start (one command)

**Linux / macOS**
```bash
cd fitzone-nextjs-setup
chmod +x setup.sh
./setup.sh          # install + production build + start at http://localhost:3000
./setup.sh --dev    # optional: dev mode with hot reload
```

**Windows**
```bat
cd fitzone-nextjs-setup
setup.bat           :: install + production build + start at http://localhost:3000
setup.bat --dev     :: optional: dev mode with hot reload
```

Open **http://localhost:3000** for the public gym landing page.

- Landing page: **http://localhost:3000/** (also available at **/landing**)
- Admin app: **http://localhost:3000/admin** — use the **Admin Login** button on the landing page, then log in with:

- Username: **`admin`**
- Password: **`admin123`**

The login page shows these testing credentials and pre-fills them for quick testing.

## Manual Start (if not using the setup script)

```bash
npm install
npm run build
npm start
# development mode instead:
npm run dev
```

To use a different port: `npm start -- -p 4000` (or `npx next start -p 4000`).

## What happens on first load

- Demo data from spec section 3.10 is seeded once into `localStorage` (`gym_settings`, `gym_plans`, `gym_members`, `gym_payments`, `gym_attendance`, `gym_initialized`).
- Anything you add/edit afterwards is saved to `localStorage` and is never overwritten by the demo seed.
- Demo data can be reset any time from **Settings → Reset Demo Data**.
- Backup export/import (JSON) is available in **Settings**.

## Project Structure

```
fitzone-nextjs-setup/
├── package.json          # scripts: dev, build, start (Next.js 15.5.31 + React 18)
├── package-lock.json     # exact dependency lock
├── next.config.mjs       # minimal Next.js config
├── jsconfig.json         # "@/*" path alias -> src/*
├── setup.sh              # one-command setup (Linux / macOS)
├── setup.bat             # one-command setup (Windows)
├── README-SETUP.md       # this file
└── src/
    ├── app/
    │   ├── layout.jsx    # root layout + metadata
    │   ├── page.jsx      # renders <AppClient />
    │   ├── globals.css   # base styles (Phase 1-2)
    │   ├── phase3.css    # members / plans / fees styles
    │   ├── phase4.css    # attendance styles
    │   ├── phase5.css    # settings / backup / polish styles
    │   └── landing/      # public landing page at /landing
    │       ├── page.jsx          # route entry + metadata
    │       ├── LandingClient.jsx # hero, features, programs, gallery, vibe band, plans, testimonials, contact
    │       └── landing.css       # scoped .lp-* landing styles (responsive)
    ├── components/
    │   ├── AppClient.jsx          # app shell, routing, state, localStorage persistence
    │   ├── LoginScreen.jsx        # admin login (admin / admin123)
    │   ├── DashboardScreen.jsx    # stats + expiring/expired overview
    │   ├── MembersScreen.jsx      # search/filter + members table
    │   ├── MemberFormModal.jsx    # add/edit member
    │   ├── MemberDetailScreen.jsx # member profile + payment history
    │   ├── PlansScreen.jsx        # membership plans
    │   ├── EditPlanModal.jsx      # edit plan price/duration
    │   ├── DueFeesScreen.jsx      # due fees list (expired first)
    │   ├── PaymentModal.jsx       # record payment from due fees
    │   ├── RecordPaymentForm.jsx  # shared payment + renewal form
    │   ├── AttendanceScreen.jsx   # daily check-in
    │   ├── SettingsScreen.jsx     # gym name, export/import backup, demo reset
    │   ├── ConfirmDialog.jsx      # confirmation modal
    │   ├── ToastStack.jsx         # toast notifications
    │   └── Icons.jsx              # inline SVG icons
    ├── lib/
    │   ├── storage.js    # localStorage wrapper, dates, PKR/time formatting, status rules
    │   └── demo-data.js  # section 3.10 demo dataset + first-run seed
    └── public/
        └── images/vibe/  # local aesthetic gym shots for the landing "Vibe" band
```

## Notes

- Landing page lives at `/` (and `/landing`); the admin app lives at `/admin` and is linked from the landing page's "Admin Login" buttons.
- Landing page shows gym name & plans from the same `localStorage` keys (`gym_settings`, `gym_plans`) when available, with default FitZone content as fallback.
- Gym photos come from Unsplash royalty-free URLs with dark gradient fallback if an image fails to load.
- The "Vibe" band (between Gallery and Plans) uses six local editorial shots in `public/images/vibe/` (`vibe-1.jpg` … `vibe-6.jpg`). Swap those files to change the look — no code change needed.
- No `.env` file is needed. Do not add any API keys or backend config.
- The 7-day status rule (`Active` / `Expiring Soon` / `Expired`) is always calculated live from `endDate` vs today; `status` is never stored on a member.
- Payment renewal extends an active member from their current `endDate`, and an expired member from today.
- Check-in is allowed once per day per member; expired members require a confirmation warning first.
- Editing a plan only affects new members and future renewals — existing member end dates are never recalculated.
