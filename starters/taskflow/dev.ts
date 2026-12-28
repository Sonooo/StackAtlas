import { createServer } from "vite";
import { serve } from "./api/src/server.ts";
import { once } from "node:events";
import { configuration } from "./api/src/security/index.ts";
const config = configuration();
if (process.env.NODE_ENV !== "development" && process.env.NODE_ENV !== "test")
  throw Error("Development only");
const url = new URL(config.origin);
const api = serve(0);
await once(api, "listening");
const addr = api.address();
if (!addr || typeof addr === "string") throw Error("Missing API address");
const server = await createServer({
  root: "web",
  server: {
    host: url.hostname,
    port: Number(url.port),
    strictPort: true,
    proxy: { "/api": "http://127.0.0.1:" + addr.port },
  },
});
await server.listen();
server.printUrls();
