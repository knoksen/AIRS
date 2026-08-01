---
# AIRS — GitHub Pages Presentation
---
[![GitHub Workflow](https://github.com/knoksen/AIRS/actions/workflows/windows-installer.yml/badge.svg)](https://github.com/knoksen/AIRS/actions)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen)](https://github.com/knoksen/AIRS/pulls)
[![Issues](https://img.shields.io/github/issues/knoksen/AIRS)](https://github.com/knoksen/AIRS/issues)
[![Releases](https://img.shields.io/github/v/release/knoksen/AIRS)](https://github.com/knoksen/AIRS/releases)

---
## Quick Launch

- [Open GitHub Actions](https://github.com/knoksen/AIRS/actions)
- [Open Pull Requests](https://github.com/knoksen/AIRS/pulls)
- [Open Issues](https://github.com/knoksen/AIRS/issues)
- [Open Releases](https://github.com/knoksen/AIRS/releases)
- [View README](https://github.com/knoksen/AIRS/blob/main/README.md)
- [View Presentation](https://github.com/knoksen/AIRS/blob/main/docs/presentation.md)

---
## Project Overview

- **Name:** AIRS
- **Description:** Desktop wrapper and packaging flow for the AIRS web app.
- **Goal:** Build, package, and distribute the Windows installer with GitHub CI support.

---
## Run Locally

1. Install dependencies:

```bash
npm install
```

2. Start the app in development mode:

```bash
npm run dev
```

3. Open your browser at `http://localhost:3000`.

---
## Build & Package (Windows)

- Build production assets:

```bash
npm run dist
```

- Create the Windows installer:

```bash
npm run package:win
```

- Output location:

`release/installer/AIRS-Setup.exe`

---
## Packaging Checklist

- Ensure no running `node` or Electron processes are locking files.
- Kill any `nuget.exe`, `candle.exe`, `light.exe`, or `rcedit.exe` if packaging fails.
- Confirm `release/installer` contains `AIRS-Setup.exe` after `npm run package:win`.

---
## CI & GitHub Pages

- Use the `windows-installer.yml` workflow for Windows packaging automation.
- This page can be served from the repo `docs/` folder if GitHub Pages is enabled.
- You can publish `docs/index.md` directly as the repo documentation landing page.

---
## Notes

- `docs/presentation.md` contains the full packaging guide and troubleshooting notes.
- Update this page as the CI workflow and installer packaging evolve.
