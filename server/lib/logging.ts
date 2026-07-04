const KEY_REDACTION_PATTERNS = [
  /api[-_]?key/i,
  /token/i,
  /secret/i,
  /password/i,
  /authorization/i,
  /private[-_]?key/i,
  /destination/i,
  /session/i,
  /cookie/i,
];

const VALUE_REDACTION_PATTERNS = [
  /(-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----[\s\S]*?-----END (?:RSA |EC |OPENSSH )?PRIVATE KEY-----)/g,
  /(AKIA[0-9A-Z]{16})/g,
  /(AIza[0-9A-Za-z\-_]{35})/g,
  /(ya29\.[0-9A-Za-z\-_]+)/g,
  /(eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9._-]+\.[A-Za-z0-9._-]+)/g,
  /([a-zA-Z0-9._%+-]+:[a-zA-Z0-9._%+-]+@)/g,
  /([A-Za-z0-9+/]{40,}={0,2})/g,
];

const REDACTED = "[REDACTED]";

function shouldRedactKey(key: string): boolean {
  return KEY_REDACTION_PATTERNS.some((pattern) => pattern.test(key));
}

export function redactSensitiveString(input: string): string {
  let output = input;
  for (const pattern of VALUE_REDACTION_PATTERNS) {
    output = output.replace(pattern, REDACTED);
  }
  return output;
}

export function sanitizeForLog(value: unknown): unknown {
  if (value === null || value === undefined) {
    return value;
  }

  if (typeof value === "string") {
    return redactSensitiveString(value);
  }

  if (typeof value === "number" || typeof value === "boolean") {
    return value;
  }

  if (Array.isArray(value)) {
    return value.map((entry) => sanitizeForLog(entry));
  }

  if (value instanceof Error) {
    return {
      name: value.name,
      message: redactSensitiveString(value.message),
    };
  }

  if (typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [key, innerValue] of Object.entries(value as Record<string, unknown>)) {
      out[key] = shouldRedactKey(key) ? REDACTED : sanitizeForLog(innerValue);
    }
    return out;
  }

  return redactSensitiveString(String(value));
}

function formatLogArgs(args: unknown[]): unknown[] {
  return args.map((arg) => sanitizeForLog(arg));
}

export function installConsoleRedaction(): void {
  const raw = {
    log: console.log.bind(console),
    info: console.info.bind(console),
    warn: console.warn.bind(console),
    error: console.error.bind(console),
    debug: console.debug.bind(console),
  };

  console.log = (...args: unknown[]) => raw.log(...formatLogArgs(args));
  console.info = (...args: unknown[]) => raw.info(...formatLogArgs(args));
  console.warn = (...args: unknown[]) => raw.warn(...formatLogArgs(args));
  console.error = (...args: unknown[]) => raw.error(...formatLogArgs(args));
  console.debug = (...args: unknown[]) => raw.debug(...formatLogArgs(args));
}
