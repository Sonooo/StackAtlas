const REDACT = new Set([
  "password",
  "token",
  "secret",
  "authorization",
  "cookie",
  "set-cookie",
  "api_key",
  "apikey",
  "session",
]);

export type LogLevel = "info" | "warn" | "error";
const ORDER: Record<LogLevel, number> = { info: 10, warn: 20, error: 30 };

export function redactFields(value: unknown, depth = 0): unknown {
  if (depth > 4 || value === null || typeof value !== "object") return value;
  if (Array.isArray(value)) return value.map((v) => redactFields(v, depth + 1));
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
    out[k] = REDACT.has(k.toLowerCase())
      ? "[REDACTED]"
      : redactFields(v, depth + 1);
  }
  return out;
}

export function createLogger(
  minLevel: LogLevel = (process.env.LOG_LEVEL as LogLevel) || "info",
  write: (line: string, level: LogLevel) => void = (line, level) => {
    if (level === "error") process.stderr.write(line);
    else process.stdout.write(line);
  },
) {
  const floor = ORDER[minLevel] ?? ORDER.info;
  return function log(
    level: LogLevel,
    event: string,
    meta: Record<string, unknown> = {},
  ) {
    if (ORDER[level] < floor) return;
    const record = {
      time: new Date().toISOString(),
      level,
      event,
      ...(redactFields(meta) as Record<string, unknown>),
    };
    write(JSON.stringify(record) + "\n", level);
  };
}
