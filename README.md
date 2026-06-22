# LifePilot AI

A full-stack life management dashboard: reminders, home maintenance, vehicles,
family/relationship tracking, health, subscriptions, and goals — all in one
instrument-panel-style dashboard with a natural-language quick-add bar.

Built with React + Vite, Tailwind CSS, and Firebase (Auth + Firestore).

## Status

This is a fully working frontend with a complete data layer wired to Firebase.
It runs in **demo mode** out of the box (no config needed) with realistic seed
data across every module, so you can click through the whole thing immediately.

Not included yet, since they need external accounts/server infra:
push notifications, WhatsApp/Telegram delivery, and email sending. The data
model and notification offsets (30/15/7/1/0 days) are already computed client
side in `src/utils/recurrence.js` — wiring delivery is the next step (see
"Adding real notifications" below).

## Quick start (demo mode, no setup)

```bash
npm install
npm run dev
```

Click "Continue with Google" or sign up with any email/password — since no
Firebase config is present, this drops you straight into demo mode with seed
data already loaded across all 8 modules. Everything is interactive (add,
edit, delete) but data lives only in memory and resets on refresh.

## Going live with real Firebase

1. Create a Firebase project at https://console.firebase.google.com
2. Enable **Authentication** → Sign-in methods → Google and Email/Password
3. Enable **Firestore Database** (start in production mode)
4. Project Settings → General → scroll to "Your apps" → add a Web app → copy the config
5. Copy `.env.example` to `.env` and fill in the values:

```bash
cp .env.example .env
```

6. Set Firestore security rules so each user can only read/write their own data:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId}/{document=**} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

7. Restart the dev server. Real auth + Firestore sync (via `onSnapshot`,
   matching your other projects' pattern) takes over automatically — the
   `isFirebaseConfigured()` check in `src/contexts/AuthContext.jsx` switches
   out of demo mode as soon as real keys are present.

## Deploying (Termux → GitHub → Vercel)

```bash
git init
git add .
git commit -m "LifePilot AI v1"
git remote add origin <your-repo-url>
git push -u origin main
```

Then import the repo in Vercel. Framework preset: Vite. Add the six
`VITE_FIREBASE_*` env vars from `.env` in Vercel's Environment Variables
settings before the first deploy.

## Project structure

```
src/
  components/
    auth/              Login screen
    dashboard/         Dashboard page, AI assistant bar, status strip, agenda rows
    reminders/         Bills, renewals, one-off tasks
    maintenance/        Home maintenance tracker (inverter, RO, AC, gas, etc.)
    vehicles/           Insurance, PUC, service tracking (date- and km-based)
    family/             Birthdays, anniversaries, AI wish generator
    health/             Checkups, tests, vaccinations
    subscriptions/      Recurring costs, renewal dates, monthly total
    goals/               Fitness/learning/savings/business progress tracking
    shared/              Reusable UI primitives, GaugeRing (signature widget), nav
  contexts/
    AuthContext.jsx     Google/email auth + demo-mode fallback
    AppDataContext.jsx  Aggregates all 7 Firestore collections (or demo data)
  hooks/
    useUnifiedAgenda.js Merges every module into one sorted due-items list
  lib/
    firebase.js               Firebase init
    useFirestoreCollection.js Generic real-time CRUD hook (onSnapshot-based)
  utils/
    recurrence.js    Core scheduling math: once/daily/weekly/monthly/yearly/
                     custom-interval/odometer-based due-date calculation,
                     urgency status, and gauge progress
    nlParser.js      Natural-language reminder parser (local + optional
                     Anthropic API upgrade path for harder phrasings)
    wishGenerator.js Template-based birthday/anniversary message generator
    seedData.js      Demo-mode seed data
```

## Data model (Firestore)

Each user's data lives under `users/{uid}/{collection}/{docId}`:

- `reminders` — `{ title, module, recurrenceType, intervalDays, anchorDate, notes }`
- `familyMembers` — `{ name, relation, birthday, anniversary }`
- `maintenanceItems` — `{ name, category, recurrenceType, intervalDays, anchorDate }`
- `vehicles` — `{ name, regNumber, insuranceDue, pucDue, lastServiceDate, serviceIntervalDays, serviceIntervalKm, lastServiceKm, currentOdometer }`
- `healthRecords` — `{ type, recurrenceType, intervalDays, anchorDate }`
- `subscriptions` — `{ name, cost, renewalDate, autoRenew }`
- `goals` — `{ title, category, progress, target }`

`recurrenceType` is one of: `once`, `daily`, `weekly`, `monthly`, `yearly`,
`custom_days`. For `custom_days`, `intervalDays` sets the cycle length.
`anchorDate` is the last-completed (or first-due) date in `YYYY-MM-DD` format
— the recurrence engine rolls it forward to the next due occurrence.

## Adding real notifications

The notification *logic* already exists: `getUpcomingNotifications()` in
`recurrence.js` returns which of the 30/15/7/1/0-day offsets match "today"
for any given due date. What's missing is delivery:

- **Email**: easiest next step. A Firebase Cloud Function on a daily cron
  (`functions.pubsub.schedule('0 7 * * *')`) that loops every user's items,
  calls `getUpcomingNotifications`, and sends via Resend/SendGrid.
- **Push**: Firebase Cloud Messaging — register a service worker, store the
  FCM token per user, send from the same cron function.
- **WhatsApp/Telegram**: same cron function, call the WhatsApp Business API
  or a Telegram bot's `sendMessage` endpoint (matches your existing
  EMA Hunter Telegram alert pattern).

All three reuse the same daily cron + `getUpcomingNotifications` query — the
hard part (deciding *when* to notify) is already done client-side and just
needs to move into a scheduled Cloud Function for server-side reliability.

## AI assistant

The quick-add bar on the dashboard parses plain-English input locally (regex
+ keyword matching in `nlParser.js`) — no API calls, works offline. There's
also `parseWithAI()` in the same file, which calls the Anthropic API for
trickier phrasing if you want sharper parsing; it's not wired into the UI by
default to keep the app fully functional with zero external dependencies.
