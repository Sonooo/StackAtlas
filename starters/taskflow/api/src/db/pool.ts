import { Pool, type PoolClient } from "pg";
export function database(admin = false) {
  const key = admin ? "POSTGRES_PASSWORD" : "APP_DB_PASSWORD";
  const password = process.env[key];
  if (!password) throw Error("Missing " + key);
  return new Pool({
    host: process.env.DB_HOST ?? "127.0.0.1",
    port: Number(process.env.DB_PORT ?? 5432),
    database: "taskflow",
    user: admin ? "postgres" : "taskflow_app",
    password,
    connectionTimeoutMillis: 5000,
    max: 8,
  });
}
export async function transaction<T>(
  pool: Pool,
  work: (c: PoolClient) => Promise<T>,
) {
  const c = await pool.connect();
  let discard = false;
  try {
    await c.query("BEGIN");
    const result = await work(c);
    await c.query("COMMIT");
    return result;
  } catch (error) {
    try {
      await c.query("ROLLBACK");
    } catch {
      discard = true;
    }
    throw error;
  } finally {
    c.release(discard);
  }
}
