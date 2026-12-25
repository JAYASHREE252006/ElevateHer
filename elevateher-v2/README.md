# ElevateHer

**Education, financial literacy, mentorship, skill-building, and career growth for women in STEM — in one platform.**

ElevateHer is a full-stack web app that gives users a single profile spanning five pillars:

1. **Education** — self-paced STEM courses with progress tracking
2. **Financial Literacy** — bite-sized money modules + an interactive savings goal calculator
3. **Mentorship** — browse mentors and send mentorship requests
4. **Skill Building** — scored quizzes that award badges
5. **Career Growth** — a curated job/internship board with a save-and-track list

All activity (completed courses, quiz scores, badges, mentor requests, saved jobs, savings goals)
rolls up into a personal dashboard and profile.

## Tech stack

- **React 19 + Vite** — frontend framework and build tool
- **React Router 7** — client-side routing, incl. protected routes
- **Tailwind CSS v4** — utility-first styling with a custom design token theme
- **Firebase Authentication** — email/password signup & login
- **Cloud Firestore** — per-user profile documents (progress, badges, saved items)
- **Firebase Hosting** — static deployment target

This is a genuinely full-stack project even though there's no custom backend server: Firebase
Auth + Firestore *is* the backend (managed auth, a NoSQL database, and security rules that enforce
per-user data access). That's a legitimate, resume-relevant architecture pattern (the same one used
by plenty of production startups) and it's the fastest path to a live, working product.

## Project structure

```
src/
  firebase.js                Firebase app initialization (reads config from env vars)
  context/AuthContext.jsx    Auth state, signup/login/logout, user profile fetching
  utils/firestoreHelpers.js  Functions that write progress back to Firestore
  data/seedData.js           Demo content for courses, mentors, jobs, quizzes, finance modules
  components/                Navbar, Footer, ProtectedRoute
  pages/                      One page per route (Landing, Login, Signup, Dashboard,
                               Education, FinancialLiteracy, Mentorship, SkillBuilding,
                               Careers, Profile)
firestore.rules              Security rules: a user can only read/write their own document
firebase.json                 Firebase Hosting config
```

## Local setup

### 1. Install dependencies

```bash
npm install
```

### 2. Create a Firebase project

1. Go to console.firebase.google.com → **Add project**
2. Once created, click the **web icon (`</>`)** to register a web app
3. Copy the `firebaseConfig` values shown

### 3. Enable Auth and Firestore

- In the Firebase console: **Build → Authentication → Get started → Sign-in method → Email/Password → Enable**
- **Build → Firestore Database → Create database** (start in production mode — the included rules handle security)

### 4. Add your config

```bash
cp .env.example .env
```

Fill in `.env` with the values from step 2:

```
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_PROJECT_ID=...
VITE_FIREBASE_STORAGE_BUCKET=...
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...
```

### 5. Deploy Firestore security rules

The rules in `firestore.rules` restrict each user to their own document only. Deploy them from the
Firebase console (Firestore → Rules tab → paste the contents of `firestore.rules` → Publish), or
via CLI (see deployment section below).

### 6. Run locally

```bash
npm run dev
```

Visit the printed localhost URL, sign up, and click through all five pillars.

## Deployment (Firebase Hosting)

This is the natural hosting target since you're already using Firebase for auth/data.

```bash
npm install -g firebase-tools
firebase login
firebase init hosting        # choose your existing project; public dir = dist; SPA = yes
npm run build
firebase deploy
```

Firebase will print a live URL like `https://your-project.web.app`.

To deploy Firestore rules at the same time:

```bash
firebase deploy --only firestore:rules,hosting
```

### Alternative: Vercel or Netlify

The app is a static build (`npm run build` → `dist/`), so it also deploys cleanly to Vercel or
Netlify:

- **Vercel:** `npm i -g vercel` → `vercel` → follow prompts (framework preset: Vite)
- **Netlify:** drag-and-drop the `dist/` folder into Netlify, or connect the repo with build
  command `npm run build` and publish directory `dist`

Either way, add the same `VITE_FIREBASE_*` variables as environment variables in that platform's
dashboard — the build reads them at build time.

## Demo content vs. real data

Courses, mentors, jobs, quizzes, and finance modules currently live in `src/data/seedData.js` as
static arrays — this keeps the project runnable without needing a content database. Swapping this
for a live Firestore collection (`courses`, `mentors`, `jobs`, etc.) instead of a hardcoded file is
a natural "v2" extension and a good talking point in interviews: it's a one-file change to the data
layer since every page already reads from these arrays through a single import.

## Ideas for extending this further

- Replace static seed data with Firestore collections + an admin view to manage them
- Add mentor-side accounts so mentors can accept/decline requests from their own dashboard
- Real payment/scholarship matching via a fintech API (e.g. Plaid for account linking)
- Email notifications (Firebase Cloud Functions + SendGrid) when a mentor responds
- Cloud Functions to compute leaderboard/streak data server-side instead of client-side counts

## Resume bullet points

Feel free to adapt these:

- *Designed and built ElevateHer, a full-stack React/Firebase web platform unifying education,
  financial literacy, mentorship, skill assessment, and career resources for women in STEM,
  supporting authenticated user profiles with persistent cross-feature progress tracking.*
- *Implemented Firebase Authentication and Firestore with per-user security rules, an interactive
  financial calculator, a scored quiz engine with badge awards, and a job-board save/track flow.*
- *Architected a 5-module content system (courses, mentors, jobs, quizzes, finance content) behind
  a shared data layer, enabling a straightforward migration from static seed data to a live
  database-backed CMS.*
- *Deployed a production build via Firebase Hosting with environment-based configuration for
  secrets management.*
