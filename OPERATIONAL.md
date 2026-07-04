# Operational Runbook

## Known-Good Development Run

1. Install dependencies:
   - `npm install`
2. Set environment variables (example):
   - `GEMINI_API_KEY=<your-key>`
   - `GATEWAY_API_HOST=127.0.0.1`
   - `GATEWAY_API_PORT=8787`
   - `CONTROL_UI_DEV_HOST=127.0.0.1`
   - `CONTROL_UI_DEV_PORT=5173`
   - `REQUIRE_API_AUTH=true` (recommended in production)
   - `API_AUTH_TOKEN=<long-random-token>` (recommended for server-to-server API auth)
   - `RATE_LIMIT_WINDOW_MS=60000`
   - `RATE_LIMIT_MAX_REQUESTS=60`
   - `RATE_LIMIT_GENERATE_MAX_REQUESTS=10`
   - `API_AUTH_SCOPES=share:create,share:upload,generation:create,generation:cancel,security:read`
   - `FIREBASE_DEFAULT_SCOPES=generation:create,generation:cancel,share:create,share:upload`
   - `CSRF_TTL_MS=1800000`
   - `OUTPUT_RETENTION_HOURS=24`
   - `CLEANUP_INTERVAL_MINUTES=15`
   - `CLEANUP_LOG_FILES=false` (set true only if logs are written under `output`)
3. Run quality gate:
   - `npm run check`
4. Start app:
   - `npm run dev`
5. Verify health endpoint:
   - `curl http://127.0.0.1:8787/api/health`

## Known-Good Production Build/Run

1. Install dependencies:
   - `npm ci`
2. Build:
   - `npm run build`
3. Run server:
   - `npm run start`
4. Confirm binding and health:
   - `curl http://127.0.0.1:8787/api/health`

## Port Governance

Protected ports are expected to remain localhost-bound by default:

- 7657 Router Console
- 4444 I2P HTTP Proxy
- 7658 local eepsite
- 7650 I2PControl
- 8787 Gateway API
- 5173 Control UI dev server

To verify current bindings on Windows PowerShell:

- `Get-NetTCPConnection -State Listen | Where-Object { $_.LocalPort -in 7657,4444,7658,7650,8787,5173 } | Select-Object LocalAddress,LocalPort,OwningProcess`

If any protected port is bound to a public interface (for example `0.0.0.0`), stop the service and correct host configuration.

## Security and OpSec

- Never log secrets, private destinations, keys, session tokens, API keys, or credentials.
- The server installs redaction at process startup and sanitizes known sensitive patterns.
- Avoid storing sensitive values in artifact files under `output`.
- Keep `ALLOW_PUBLIC_BIND` unset unless there is explicit operator approval.
- Enforce privileged API access in production via `REQUIRE_API_AUTH=true` and either a valid Firebase bearer token or `API_AUTH_TOKEN`.
- Issue browser CSRF tokens from `GET /api/security/csrf-token` and include `X-CSRF-Token` on state-changing requests.
- Use route scopes (`share:create`, `share:upload`, `generation:create`, `generation:cancel`) to limit API token privileges.
- Security counters are exposed at `GET /api/security/metrics` and require `security:read` scope.
- Keep rate limiting enabled to protect state-changing and compute-heavy endpoints.
- Retention policy is enforced for generated artifacts under `output` using `OUTPUT_RETENTION_HOURS`.
- Retention cleanup runs at startup and then every `CLEANUP_INTERVAL_MINUTES`.

## Credentials Rotation

1. Rotate provider key in source system.
2. Update runtime secret store or environment variable.
3. Restart service.
4. Validate with a health check and one non-sensitive smoke request.

## Troubleshooting

### Service startup failures

- Confirm required environment variables are set.
- Confirm requested bind ports are free.
- Check startup output for protected-port policy violations.

### Tunnel/connectivity issues

- Validate local I2P/control dependencies are active on localhost ports.
- Confirm no firewall or policy is forcing public bind addresses.

### Storage/permissions issues

- Ensure process has read/write access to `output`.
- Ensure GCS bucket env var is set only when cloud sharing is intended.

## Release Checklist

- No secrets/private keys/destinations are logged.
- Protected I2P/control/proxy/eep-site/dev ports are not publicly exposed.
- No new network surface is introduced without explicit opt-in and docs.
- `npm run check` passes.
- CI workflow passes on pull request.
