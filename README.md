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

## Quality Gates

Run all baseline checks locally:

1. `npm run check`

This runs type checks, unit tests, and production build.

## Security and OpSec

Protected ports are localhost-bound by default and must not be exposed publicly without explicit operator approval:

- Router Console: 7657
- I2P HTTP Proxy: 4444
- local eepsite: 7658
- I2PControl: 7650
- Gateway API: 8787
- Control UI dev server: 5173

Key rules:

- Never log secrets, private keys, destinations, session tokens, API keys, or credentials.
- Use explicit opt-in (`ALLOW_PUBLIC_BIND=true`) before binding any protected surface to non-local interfaces.
- Keep CORS limited to trusted local origins unless explicitly required.

See [OPERATIONAL.md](OPERATIONAL.md) for full runbook, troubleshooting, and release checklist.
