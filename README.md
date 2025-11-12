# JNTUK R20 CGPA Calculator (CSE - AI&ML)

A lightweight React + Vite SPA for calculating SGPA/CGPA for the JNTUK R20 curriculum (CSE - AI & ML flavor). Includes local storage export/import and optional per-user Firestore persistence via Firebase Auth.

---

## Quick facts
- Framework: React 18 + Vite
- Styling: Tailwind CSS + PostCSS
- Firebase: Auth + Firestore (optional)
- Local dev server: Vite (port 5173 by default)

---

## Prerequisites
- Node.js 18+ (tested with Node 22.12.0)
- npm 8+ (tested with npm 10.x)
- Git (optional)

On Windows PowerShell use the following to confirm versions:

```powershell
node -v
npm -v
```

---

## Install
From the project root (where `package.json` lives):

```powershell
npm install
```

If `npm install` fails with ETARGET or a similar registry/target error:
- Verify registry: `npm config get registry` (should be `https://registry.npmjs.org/`)
- Verify your Node/npm versions
- Try clearing cache and reinstalling:

```powershell
npm cache verify
npm install --verbose
```

If a specific package version is reported missing, you can try installing a compatible published version (e.g. `npm install firebase@latest --save`) and then re-run `npm install`.

---

## Running the app (development)

```powershell
npm run dev
```

Open http://localhost:5173/ in your browser. If the page stays blank, open DevTools (F12) and check Console for runtime errors — common causes:
- A `require(...)` call in browser code (should use ES imports)
- Missing environment / Firebase config if code depends on it

I fixed one such problem in this repo: `src/App.jsx` had a runtime `require('./contexts/AuthContext')` fallback which caused the app to fail to render. The code now uses the `useAuth()` hook directly.

---

## Build and preview

```powershell
npm run build
npm run preview
```

This generates a production build in `dist/` and serves it locally for preview.

---

## Firebase setup (optional)
The project has a small Firebase integration located at `src/firebase.js` which exports `auth` and `db` (Firestore). The file currently contains an example config object. To enable Firebase features:

1. Create a Firebase project at https://console.firebase.google.com
2. Register a web app and copy the config values (apiKey, authDomain, projectId, etc.)
3. Replace the values in `src/firebase.js` or better: create a local environment scheme (see note below)

Current `src/firebase.js` looks like:

```js
const firebaseConfig = {
  apiKey: "...",
  authDomain: "...",
  projectId: "...",
  storageBucket: "...",
  messagingSenderId: "...",
  appId: "...",
  measurementId: "..."
};
```

Security note: The Firebase config object is not a secret (it's used by the client), but you should still avoid committing production credentials to public repos. For local development you can:
- Replace values directly in `src/firebase.js` (quick), or
- Use environment variables (e.g., Vite's `import.meta.env.VITE_FIREBASE_API_KEY`) and load them into `firebase.js`.

Example using Vite env (optional, more secure):

1. Create a `.env.local` in project root with keys prefixed by `VITE_`:

```env
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_PROJECT_ID=...
# etc
```

2. Modify `src/firebase.js` to read from `import.meta.env.VITE_FIREBASE_API_KEY` etc.

3. Restart dev server after changing env files.

---

## Project structure

```
index.html
package.json
vite.config.js
src/
  main.jsx           # app entry - mounts React
  index.css          # tailwind + base styles
  firebase.js        # firebase init (auth + firestore)
  App.jsx            # main app UI and logic
  contexts/
    AuthContext.jsx  # auth provider (Google + email)
  components/
    NavTabs.jsx
    ExportImport.jsx
    ProtectedRoute.jsx
  pages/
    CGPA.jsx
    SGPA.jsx
    Semesters.jsx
```

Notes:
- `App.jsx` contains the core logic for semesters, grade lists, SGPA/CGPA calculations and localStorage persistence.
- `contexts/AuthContext.jsx` exposes `useAuth()` and an `AuthProvider` used by `main.jsx`.

---

## Common troubleshooting
- Blank page / white screen:
  - Open DevTools console to view runtime errors.
  - Look for `require is not defined` or other CommonJS usage; switch to ES imports.
  - Ensure `node_modules` is installed (run `npm install`).
- 'vite' not recognized:
  - Means `node_modules/.bin/vite` isn't available -> run `npm install` first.
- ETARGET errors during `npm install`:
  - Usually a missing package version or transient registry issue. Try `npm cache verify` and re-run. If problem persists, install a compatible version explicitly.

---

## Security & deployment notes
- This app uses Firebase client SDK for authentication and Firestore — secure rules must be set in the Firebase console before using production data.
- For hosting you can use Firebase Hosting, Netlify, Vercel, or GitHub Pages. Build the app (`npm run build`) and follow your host's static-site deployment instructions.

---

## Helpful commands summary (PowerShell)

```powershell
# install deps
npm install

# start dev server
npm run dev

# build for production
npm run build

# preview production build
npm run preview

# optional: check vulnerable packages
npm audit
npm audit fix
```

---

## Who wrote this
Original project author + local fixes for install and runtime issues performed during debugging in Nov 2025.

---

If you want, I can:
- Add a `.env.example` with Vite variable names for Firebase,
- Commit and push a cleaned `package-lock.json`, or
- Add a short CONTRIBUTING.md with local dev tips.

Tell me which of those you'd like and I'll add it.
