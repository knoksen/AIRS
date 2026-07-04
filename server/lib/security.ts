import crypto from "crypto";

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

interface CsrfEntry {
  token: string;
  expiresAt: number;
}

export interface GuardDecision {
  allowed: boolean;
  reason?: string;
}

export function isStateChangingMethod(method: string): boolean {
  return method === "POST" || method === "PUT" || method === "PATCH" || method === "DELETE";
}

export function isOriginAllowed(origin: string | undefined, allowedOrigins: string[]): boolean {
  if (!origin) {
    return true;
  }
  return allowedOrigins.includes(origin);
}

export function evaluateOriginGuard(options: {
  method: string;
  origin: string | undefined;
  allowedOrigins: string[];
}): GuardDecision {
  if (!options.origin) {
    return { allowed: true };
  }

  if (isOriginAllowed(options.origin, options.allowedOrigins)) {
    return { allowed: true };
  }

  if (isStateChangingMethod(options.method)) {
    return { allowed: false, reason: "origin_blocked_state_change" };
  }

  return { allowed: false, reason: "origin_blocked" };
}

export function evaluateCsrfGuard(options: {
  method: string;
  origin: string | undefined;
  sessionId: string | null;
  csrfToken: string;
  validateCsrf: (sessionId: string, token: string) => boolean;
}): GuardDecision {
  if (!options.origin || !isStateChangingMethod(options.method)) {
    return { allowed: true };
  }

  if (!options.sessionId || !options.csrfToken) {
    return { allowed: false, reason: "csrf_missing" };
  }

  if (!options.validateCsrf(options.sessionId, options.csrfToken)) {
    return { allowed: false, reason: "csrf_invalid" };
  }

  return { allowed: true };
}

export function getClientAddress(forwardedFor: string | undefined, remoteAddress: string | undefined): string {
  if (forwardedFor) {
    const first = forwardedFor.split(",")[0]?.trim();
    if (first) {
      return first;
    }
  }
  return remoteAddress || "unknown";
}

export function isBearerAuthorized(
  authorizationHeader: string | undefined,
  expectedToken: string | undefined
): boolean {
  if (!expectedToken) {
    return false;
  }
  if (!authorizationHeader || !authorizationHeader.startsWith("Bearer ")) {
    return false;
  }
  const provided = authorizationHeader.slice(7).trim();
  if (!provided) {
    return false;
  }

  const expectedBuffer = Buffer.from(expectedToken);
  const providedBuffer = Buffer.from(provided);
  if (expectedBuffer.length !== providedBuffer.length) {
    return false;
  }

  return crypto.timingSafeEqual(expectedBuffer, providedBuffer);
}

export function createFixedWindowRateLimiter(options: {
  windowMs: number;
  maxRequests: number;
  now?: () => number;
}): (key: string) => { allowed: boolean; retryAfterMs: number } {
  const cache = new Map<string, RateLimitEntry>();
  const now = options.now || (() => Date.now());

  return (key: string) => {
    const current = now();
    const existing = cache.get(key);

    if (!existing || current >= existing.resetAt) {
      cache.set(key, { count: 1, resetAt: current + options.windowMs });
      return { allowed: true, retryAfterMs: 0 };
    }

    existing.count += 1;
    if (existing.count > options.maxRequests) {
      return { allowed: false, retryAfterMs: Math.max(0, existing.resetAt - current) };
    }

    return { allowed: true, retryAfterMs: 0 };
  };
}

export function parseScopeSet(raw: string | undefined, fallback = "*"): Set<string> {
  const source = raw && raw.trim() ? raw : fallback;
  return new Set(
    source
      .split(",")
      .map((scope) => scope.trim())
      .filter(Boolean)
  );
}

export function hasRequiredScope(grantedScopes: Set<string>, requiredScope: string): boolean {
  return grantedScopes.has("*") || grantedScopes.has(requiredScope);
}

export function evaluateScopeGuard(grantedScopes: Set<string>, requiredScope: string): GuardDecision {
  if (hasRequiredScope(grantedScopes, requiredScope)) {
    return { allowed: true };
  }

  return { allowed: false, reason: "scope_missing" };
}

export function resolveGrantedScopes(options: {
  isAdmin: boolean;
  claimScopes: string[];
  defaultScopes: Set<string>;
}): Set<string> {
  if (options.isAdmin) {
    return new Set<string>(["*"]);
  }

  if (options.claimScopes.length > 0) {
    return new Set<string>(options.claimScopes);
  }

  return new Set<string>(options.defaultScopes);
}

export function getCookieValue(cookieHeader: string | undefined, name: string): string | null {
  if (!cookieHeader) {
    return null;
  }

  const parts = cookieHeader.split(";");
  for (const part of parts) {
    const [k, ...rest] = part.trim().split("=");
    if (k === name) {
      return rest.join("=") || null;
    }
  }

  return null;
}

export function createCsrfStore(options?: { ttlMs?: number; now?: () => number }) {
  const ttlMs = options?.ttlMs ?? 30 * 60 * 1000;
  const now = options?.now ?? (() => Date.now());
  const sessions = new Map<string, CsrfEntry>();

  const pruneExpired = () => {
    const current = now();
    for (const [sessionId, entry] of sessions.entries()) {
      if (current >= entry.expiresAt) {
        sessions.delete(sessionId);
      }
    }
  };

  return {
    issue(): { sessionId: string; token: string; expiresAt: number } {
      pruneExpired();
      const sessionId = crypto.randomUUID();
      const token = crypto.randomUUID();
      const expiresAt = now() + ttlMs;
      sessions.set(sessionId, { token, expiresAt });
      return { sessionId, token, expiresAt };
    },

    validate(sessionId: string, token: string): boolean {
      pruneExpired();
      const entry = sessions.get(sessionId);
      if (!entry) {
        return false;
      }

      if (now() >= entry.expiresAt) {
        sessions.delete(sessionId);
        return false;
      }

      return entry.token === token;
    },
  };
}
