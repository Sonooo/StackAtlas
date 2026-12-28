import { createApp } from "./app.ts";
import { domain } from "./dashboard/index.ts";
import { database } from "./db/pool.ts";
import { purge } from "./sessions/index.ts";
export function serve(port: number) {
  const pool = database();
  const app = createApp(pool, domain);
  const timer = setInterval(() => {
    purge(pool).catch(() => console.error("Session cleanup failed"));
  }, 3600000);
  timer.unref();
  const server = app.listen(
    port,
    process.env.DB_HOST === "db" ? "0.0.0.0" : "127.0.0.1",
  );
  server.on("close", () => {
    clearInterval(timer);
    void pool.end();
  });
  return server;
}
if (import.meta.main) serve(Number(process.env.API_PORT ?? 3080));
