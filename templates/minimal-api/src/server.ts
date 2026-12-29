import { loadConfig } from "./config.ts";
import { createSqliteStore } from "./db.ts";
import { createApp } from "./app.ts";
import { log } from "./logger.ts";

const config = loadConfig();
const store = createSqliteStore(config.dbPath);
const server = createApp(store, config);

server.listen(config.port, config.host, () => {
  log("info", "server_started", {
    host: config.host,
    port: config.port,
    dbPath: config.dbPath,
  });
});

for (const signal of ["SIGTERM", "SIGINT"] as const) {
  process.on(signal, () => {
    log("info", "server_stopping", { signal });
    server.close(() => {
      store.close();
      process.exit(0);
    });
  });
}
