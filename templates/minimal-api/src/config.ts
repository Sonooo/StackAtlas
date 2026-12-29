export type Config = {
  port: number;
  host: string;
  dbPath: string;
  nodeEnv: string;
  allowedOrigin: string;
  bodyLimitBytes: number;
};

export function loadConfig(env: NodeJS.ProcessEnv = process.env): Config {
  const port = Number(env.PORT ?? 3000);
  if (!Number.isInteger(port) || port < 0 || port > 65535) {
    throw new Error("PORT must be an integer between 0 and 65535");
  }
  const nodeEnv = env.NODE_ENV ?? "development";
  const allowedOrigin =
    env.APP_ORIGIN ?? (nodeEnv === "production" ? "" : "http://localhost:3000");
  if (nodeEnv === "production" && !allowedOrigin.startsWith("https://")) {
    throw new Error("Set APP_ORIGIN to an exact https:// origin in production");
  }
  return {
    port,
    host: env.HOST ?? "127.0.0.1",
    dbPath: env.DATABASE_PATH ?? "./data/items.sqlite",
    nodeEnv,
    allowedOrigin,
    bodyLimitBytes: Number(env.BODY_LIMIT_BYTES ?? 65536),
  };
}
