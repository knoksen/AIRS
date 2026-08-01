<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/80f11221-af05-48e6-a562-8b24bd93b889

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Run the app:
   `npm run dev`

## Packaging (Windows)

To build and create a Windows installer locally:

1. Build production assets and server bundle:

```bash
npm run dist
```

2. Create Windows installer:

```bash
npm run package:win
```

The installer is produced at `release/installer/AIRS-Setup.exe`.

## GitHub Pages

- The repository includes a GitHub Pages landing page in `docs/index.md`.
- A Pages deployment workflow is defined in `.github/workflows/pages.yml`.
- Once Pages is enabled for this repo, the site can publish from the generated `docs/` content.

See the developer slide-deck for additional details and troubleshooting: [docs/presentation.md](docs/presentation.md)
