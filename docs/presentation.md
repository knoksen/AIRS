---
# AIRS — Packaging & Run Guide
---
## 1 — Project Overview

- **Name:** AIRS (A desktop wrapper for the AIRS web app)
- **Purpose:** Local desktop deployment and distribution for the AIRS Vite + Express app.

---
## 2 — Repo Layout (key paths)

- `electron-main.js` — Electron entry that launches `dist/server.cjs` and opens the UI.
- `server.ts` — Express backend used by the desktop app.
- `dist/` — Built frontend assets and `dist/server.cjs` (production bundle).
- `package-win.js` — Packaging script that runs `electron-packager` and creates the Windows installer.
- `release/installer` — Output folder containing `AIRS-Setup.exe` (Windows installer).

---
## 3 — Run Locally (Dev)

1. Install dependencies:

```
npm install
```

2. Start dev server (hot reload disabled for packaging safety):

```
npm run dev
```

Open http://localhost:3000 in the desktop or browser.

---
## 4 — Build and Package (Windows)

1. Build production assets and server bundle:

```
npm run dist
```

2. Create Windows installer (runs `electron-packager` then `electron-winstaller`):

```
npm run package:win
```

3. Result: `release/installer/AIRS-Setup.exe` and supporting artifacts in `release/installer`.

Notes:
- If a file-lock (EBUSY) occurs on Windows, stop dev servers and retry. See Troubleshooting.

---
## 5 — Troubleshooting Packaging

- EBUSY (resource busy or locked): often caused by a running dev server or lingering packager processes. Kill any `node`, `nuget.exe`, `candle.exe`, `light.exe`, and `rcedit.exe` before packaging.
- If `release/installer` is empty, check `package-win-run.log` in repo root for vendor tool output and temp paths.

---
## 6 — CI Recommendations

- Use a Windows GitHub Actions runner to run `npm ci && npm run package:win` and persist the `release/installer` artifact.
- Run packaging in a fresh ephemeral workspace to avoid file locks.

---
## 7 — Next Steps

- Upgrade packaging libs in `devDependencies` for improved tooling.
- Add a CI workflow to produce installers and attach them to releases.
- Create a small installer verification step to smoke-test the produced exe on a Windows VM.

---
## 8 — Contact & References

For more details, see the top-level README.
