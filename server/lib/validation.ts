export interface GenerateShowPayload {
  topic: string;
  duration: string;
  mood: string;
  generationId?: string;
}

export interface SharePayload {
  title: string;
  summary?: string;
  transcript?: unknown[];
  prompt?: string;
  duration?: number;
  host?: string;
  isBase64Encoded?: boolean;
  date?: string;
}

function asRecord(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return null;
  }
  return value as Record<string, unknown>;
}

function clampText(value: unknown, fallback: string, maxLen = 280): string {
  if (typeof value !== "string") {
    return fallback;
  }
  return value.trim().slice(0, maxLen);
}

export function validateGenerateShowPayload(input: unknown): {
  ok: true;
  value: GenerateShowPayload;
} | {
  ok: false;
  error: string;
} {
  const obj = asRecord(input);
  if (!obj) {
    return { ok: false, error: "Invalid request body" };
  }

  const topic = clampText(obj.topic, "", 300);
  if (!topic) {
    return { ok: false, error: "Missing required field: topic" };
  }

  const duration = clampText(obj.duration, "15", 10);
  const mood = clampText(obj.mood, "Informative", 60);
  const generationId = obj.generationId ? clampText(obj.generationId, "", 120) : undefined;

  return {
    ok: true,
    value: {
      topic,
      duration,
      mood,
      generationId,
    },
  };
}

export function validateSharePayload(input: unknown): {
  ok: true;
  value: SharePayload;
} | {
  ok: false;
  error: string;
} {
  const obj = asRecord(input);
  if (!obj) {
    return { ok: false, error: "Invalid request body" };
  }

  const title = clampText(obj.title, "", 180);
  if (!title) {
    return { ok: false, error: "Missing required metadata: title" };
  }

  const transcript = Array.isArray(obj.transcript) ? obj.transcript : [];

  return {
    ok: true,
    value: {
      title,
      summary: clampText(obj.summary, "", 2000),
      transcript,
      prompt: clampText(obj.prompt, "", 1500),
      duration: typeof obj.duration === "number" ? obj.duration : 0,
      host: clampText(obj.host, "", 120),
      isBase64Encoded: Boolean(obj.isBase64Encoded),
      date: clampText(obj.date, "", 100),
    },
  };
}

export function validateDownloadProxyUrl(rawUrl: unknown): {
  ok: true;
  value: URL;
} | {
  ok: false;
  error: string;
} {
  if (typeof rawUrl !== "string" || !rawUrl.trim()) {
    return { ok: false, error: "Missing url parameter" };
  }

  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    return { ok: false, error: "Invalid url parameter" };
  }

  if (parsed.protocol !== "https:") {
    return { ok: false, error: "Only https URLs are allowed" };
  }

  const allowlist = (process.env.DOWNLOAD_PROXY_ALLOWLIST || "")
    .split(",")
    .map((host) => host.trim().toLowerCase())
    .filter(Boolean);

  if (allowlist.length > 0 && !allowlist.includes(parsed.hostname.toLowerCase())) {
    return { ok: false, error: "URL host is not allowed" };
  }

  return { ok: true, value: parsed };
}
