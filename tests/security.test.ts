import test from "node:test";
import assert from "node:assert/strict";
import {
  createCsrfStore,
  createFixedWindowRateLimiter,
  evaluateCsrfGuard,
  evaluateOriginGuard,
  evaluateScopeGuard,
  getCookieValue,
  getClientAddress,
  hasRequiredScope,
  isBearerAuthorized,
  isOriginAllowed,
  isStateChangingMethod,
  parseScopeSet,
  resolveGrantedScopes,
} from "../server/lib/security.ts";
import { assertProtectedPortsAreLocal } from "../server/lib/portPolicy.ts";

test("state-changing method detector", () => {
  assert.equal(isStateChangingMethod("POST"), true);
  assert.equal(isStateChangingMethod("GET"), false);
});

test("origin allowlist behavior", () => {
  assert.equal(isOriginAllowed("http://localhost:5173", ["http://localhost:5173"]), true);
  assert.equal(isOriginAllowed("http://evil.local", ["http://localhost:5173"]), false);
});

test("client address extraction prefers x-forwarded-for", () => {
  const address = getClientAddress("203.0.113.7, 127.0.0.1", "127.0.0.1");
  assert.equal(address, "203.0.113.7");
});

test("bearer authorization uses exact token matching", () => {
  assert.equal(isBearerAuthorized("Bearer token-123", "token-123"), true);
  assert.equal(isBearerAuthorized("Bearer wrong", "token-123"), false);
  assert.equal(isBearerAuthorized(undefined, "token-123"), false);
});

test("fixed-window limiter blocks over limit", () => {
  let tick = 1_000;
  const limiter = createFixedWindowRateLimiter({
    windowMs: 100,
    maxRequests: 2,
    now: () => tick,
  });

  assert.equal(limiter("ip-1").allowed, true);
  assert.equal(limiter("ip-1").allowed, true);
  const blocked = limiter("ip-1");
  assert.equal(blocked.allowed, false);

  tick += 101;
  assert.equal(limiter("ip-1").allowed, true);
});

test("csrf store issues and validates tokens", () => {
  let now = 10_000;
  const store = createCsrfStore({ ttlMs: 100, now: () => now });
  const issued = store.issue();

  assert.equal(store.validate(issued.sessionId, issued.token), true);
  assert.equal(store.validate(issued.sessionId, "wrong"), false);

  now += 101;
  assert.equal(store.validate(issued.sessionId, issued.token), false);
});

test("scope helpers and cookie extraction", () => {
  const scopes = parseScopeSet("share:create, generation:create");
  assert.equal(hasRequiredScope(scopes, "share:create"), true);
  assert.equal(hasRequiredScope(scopes, "share:upload"), false);

  const wildcard = parseScopeSet(undefined, "*");
  assert.equal(hasRequiredScope(wildcard, "any:scope"), true);

  const cookie = getCookieValue("airs_csrf_sid=abc123; theme=dark", "airs_csrf_sid");
  assert.equal(cookie, "abc123");
});

test("scope resolution uses defaults when claims are missing", () => {
  const resolved = resolveGrantedScopes({
    isAdmin: false,
    claimScopes: [],
    defaultScopes: new Set<string>(["generation:create"]),
  });
  assert.equal(resolved.has("generation:create"), true);
  assert.equal(resolved.has("*"), false);
});

test("scope resolution honors explicit claims and admin wildcard", () => {
  const explicit = resolveGrantedScopes({
    isAdmin: false,
    claimScopes: ["share:create"],
    defaultScopes: new Set<string>(["generation:create"]),
  });
  assert.equal(explicit.has("share:create"), true);
  assert.equal(explicit.has("generation:create"), false);

  const admin = resolveGrantedScopes({
    isAdmin: true,
    claimScopes: [],
    defaultScopes: new Set<string>(["generation:create"]),
  });
  assert.equal(admin.has("*"), true);
});

test("origin guard blocks untrusted state-changing origins", () => {
  const decision = evaluateOriginGuard({
    method: "POST",
    origin: "https://evil.example",
    allowedOrigins: ["http://localhost:5173"],
  });
  assert.equal(decision.allowed, false);
  assert.equal(decision.reason, "origin_blocked_state_change");
});

test("csrf guard requires token for browser state-changing requests", () => {
  const missing = evaluateCsrfGuard({
    method: "POST",
    origin: "http://localhost:5173",
    sessionId: null,
    csrfToken: "",
    validateCsrf: () => false,
  });
  assert.equal(missing.allowed, false);
  assert.equal(missing.reason, "csrf_missing");

  const valid = evaluateCsrfGuard({
    method: "POST",
    origin: "http://localhost:5173",
    sessionId: "sid-1",
    csrfToken: "token-1",
    validateCsrf: (sessionId, token) => sessionId === "sid-1" && token === "token-1",
  });
  assert.equal(valid.allowed, true);
});

test("scope guard denies missing scope", () => {
  const deny = evaluateScopeGuard(new Set<string>(["share:create"]), "generation:create");
  assert.equal(deny.allowed, false);
  assert.equal(deny.reason, "scope_missing");

  const allow = evaluateScopeGuard(new Set<string>(["*"]), "generation:create");
  assert.equal(allow.allowed, true);
});

test("protected port policy rejects public bind by default", () => {
  const originalHost = process.env.GATEWAY_API_HOST;
  const originalAllow = process.env.ALLOW_PUBLIC_BIND;

  process.env.GATEWAY_API_HOST = "0.0.0.0";
  delete process.env.ALLOW_PUBLIC_BIND;

  assert.throws(() => assertProtectedPortsAreLocal());

  if (originalHost === undefined) {
    delete process.env.GATEWAY_API_HOST;
  } else {
    process.env.GATEWAY_API_HOST = originalHost;
  }

  if (originalAllow === undefined) {
    delete process.env.ALLOW_PUBLIC_BIND;
  } else {
    process.env.ALLOW_PUBLIC_BIND = originalAllow;
  }
});
