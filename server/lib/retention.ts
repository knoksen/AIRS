export interface RetentionCandidate {
  name: string;
  isDirectory: boolean;
  mtimeMs: number;
}

export interface RetentionRuleSet {
  nowMs: number;
  maxAgeMs: number;
  protectedNames: Set<string>;
  keepHidden: boolean;
  logFileExtensions: Set<string>;
}

export function getPositiveNumber(envValue: string | undefined, fallbackValue: number): number {
  if (!envValue) {
    return fallbackValue;
  }

  const parsed = Number(envValue);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    return fallbackValue;
  }

  return parsed;
}

export function getRetentionHours(envValue: string | undefined, fallbackHours: number): number {
  return getPositiveNumber(envValue, fallbackHours);
}

export function shouldDeleteCandidate(candidate: RetentionCandidate, rules: RetentionRuleSet): boolean {
  if (!candidate.name) {
    return false;
  }

  if (rules.keepHidden && candidate.name.startsWith(".")) {
    return false;
  }

  if (rules.protectedNames.has(candidate.name)) {
    return false;
  }

  const ageMs = rules.nowMs - candidate.mtimeMs;
  if (ageMs <= rules.maxAgeMs) {
    return false;
  }

  if (candidate.isDirectory) {
    return true;
  }

  const extension = candidate.name.includes(".")
    ? candidate.name.substring(candidate.name.lastIndexOf(".")).toLowerCase()
    : "";

  return rules.logFileExtensions.has(extension);
}
