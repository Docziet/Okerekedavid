# Okereke David Chidozie — Personal Portfolio, Workspace & Pathfinder AI

Official repository for **Okereke David Chidozie** (`https://davidokereke.vercel.app`) — an editorial technology portfolio, printable Visual & ATS CV studio, private **David's Workspace** CMS (`/admin`), and **Pathfinder AI** academic course & tech career guidance platform (`/pathfinder`).

---

## 1. Local Development Setup

### Prerequisites
- **Node.js 20+** and **npm 10+**
- A Google Gemini API key (`GEMINI_API_KEY`) for **Ask David's AI**, **Pathfinder AI**, and Workspace AI helpers (when omitted, built-in grounded deterministic fallbacks keep the site functional)
- Firebase configuration (`firebase-applet-config.json` is already bundled for this workspace; optional `VITE_FIREBASE_*` overrides supported)

### Install & Run Locally
1. Install dependencies:
   ```bash
   npm install
   ```
2. Create a local environment file from `.env.example`:
   ```bash
   cp .env.example .env.local
   ```
   Set your server-side secrets in `.env.local` (never commit `.env.local`):
   ```env
   GEMINI_API_KEY=your_gemini_api_key_here
   FIREBASE_API_KEY=your_firebase_web_api_key_if_different
   PORT=3000
   ```
3. Start the full-stack development server (Express + Vite + API routes on port 3000):
   ```bash
   npm run dev
   ```
4. Open `http://localhost:3000`.

### Available Quality & Build Scripts
- `npm run lint` — TypeScript typecheck (`tsc --noEmit`)
- `npm run lint:rules` — Validate `firestore.rules` with `@firebase/eslint-plugin-security-rules`
- `npx tsx --test src/utils/*.test.ts` — Run unit tests (scoring, Pathfinder engine, helpers)
- `npm run build` — Production Vite bundle into `dist/`

---

## 2. Key Routes & Private Workspace Access

| URL Path | Purpose |
| :--- | :--- |
| `/` | Public Portfolio (Hero Portrait Carousel, Projects, Leadership, Research, Experience, Credentials, Pathfinder AI Spotlight, Contact) |
| `/cv` | Printable Visual & ATS CV Studio |
| `/pathfinder` | Pathfinder AI Course & Tech Career Discovery Platform (`/pathfinder/academic`, `/pathfinder/technology`, `/pathfinder/results`, `/pathfinder/roadmap`) |
| `/admin` | **David's Workspace** — private owner CMS (not linked publicly on the footer; navigate directly to `/admin` or press `Alt+Shift+D`) |

---

## 3. Pushing to GitHub

1. Initialize and verify `.gitignore` excludes `node_modules/`, `dist/`, `.env*`, and local upload binaries:
   ```bash
   git status
   ```
2. Commit your changes cleanly:
   ```bash
   git add .
   git commit -m "Prepare Okereke David Chidozie portfolio & Pathfinder AI for Vercel"
   ```
3. Add your GitHub remote (if not set yet) and push:
   ```bash
   git remote add origin https://github.com/Docziet/YOUR_REPO_NAME.git
   git branch -M main
   git push -u origin main
   ```

---

## 4. Deploying on Vercel (`davidokereke.vercel.app`)

`vercel.json` is pre-configured with Vite build settings, security headers (`X-Content-Type-Options`, `Cross-Origin-Opener-Policy: same-origin-allow-popups` for Google sign-in popups), and clean SPA rewrites for `/admin`, `/cv`, and `/pathfinder/*` (excluding `/api/*` and static assets).

1. Go to [Vercel Dashboard](https://vercel.com/new) and import your GitHub repository.
2. Confirm Project Settings (auto-detected from `vercel.json`):
   - **Framework Preset:** `Vite`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
3. Under **Settings → Environment Variables**, add:
   - **`GEMINI_API_KEY`** *(Required for live Gemini AI in Ask David's AI, Pathfinder AI, and Workspace AI — keep server-only, NEVER prefix with `VITE_`)*
   - **`FIREBASE_API_KEY`** *(Recommended server-side key matching your Firebase project so `/api/media/*` and `/api/ai/admin/*` verify Google Admin tokens)*
   - Optional **`VITE_FIREBASE_*`** variables if switching to another Firebase project (see Section 5 below).
4. Under **Settings → Domains**, assign `davidokereke.vercel.app` (or your custom domain).
5. Trigger **Deploy**.

---

## 5. Remaining Integrations & Post-Deploy Checklist

1. **Firebase Authorized Domains (Required for Google Sign-In on `/admin`):**
   - Open [Firebase Console](https://console.firebase.google.com/) → **Authentication → Settings → Authorized domains**.
   - Add **`davidokereke.vercel.app`** (and any custom domain you bind later). Without this, Google sign-in popups on `/admin` will be blocked by Firebase Auth.
2. **Admin Email & Switching Firebase Projects (e.g., migrating to `docziet@gmail.com`):**
   - Admin ownership checks the signed-in Google email in `src/lib/firebase.ts`, `firestore.rules`, and `api/_lib/portfolioServer.ts`.
   - If moving Firebase ownership to another account: create the Firestore database in the new Firebase project, enable Google Sign-In in Authentication, replace `firebase-applet-config.json` (or set `VITE_FIREBASE_*` + `FIREBASE_API_KEY` on Vercel), and deploy `firestore.rules`.
3. **EmailJS Direct Contact Notifications (Optional / Configured Live in Workspace):**
   - Sign into `/admin` → **Messages Inbox** → configure your EmailJS Service ID, Template ID, and Public Key so contact form submissions forward straight to `docziet@gmail.com` (every inquiry is also always persisted in Firestore `contact_messages`).
4. **Media & Certificate Uploads on Vercel (`BLOB_READ_WRITE_TOKEN`):**
   - Local Express (`server.ts`) writes uploaded PNG/JPEG/WebP/PDF files directly to `public/uploads/`.
   - On Vercel serverless deployments, create a **Vercel Blob** store under your project's **Storage** tab (or set **`BLOB_READ_WRITE_TOKEN`** in **Settings → Environment Variables**) so `/admin` uploads persist automatically. Alternatively, you can paste any external `https://` image or PDF URL in **Hero → Personal Portraits**, **Media Manager**, and **Certifications**.
5. **Verification & Analytics:**
   - Submit `https://davidokereke.vercel.app` in **Google Search Console** after deploy so `robots.txt` and OpenGraph metadata index cleanly.
