import { createServer } from "node:http";
import { readFileSync, statSync } from "node:fs";
import { resolve, sep, extname } from "node:path";
import { gzipSync } from "node:zlib";
export async function servePortal(directory = resolve("apps/portal/dist")) {
  const server = createServer((req, res) => {
    const path = new URL(req.url!, "http://localhost").pathname;
    const file = resolve(
      directory,
      "." + path + (path.endsWith("/") ? "index.html" : ""),
    );
    if (
      !file.startsWith(directory + sep) ||
      !statSync(file, { throwIfNoEntry: false })?.isFile()
    ) {
      res.writeHead(404).end();
      return;
    }
    const mime: Record<string, string> = {
      ".html": "text/html",
      ".js": "application/javascript",
      ".json": "application/json",
      ".wasm": "application/wasm",
      ".txt": "text/plain",
    };
    res.setHeader(
      "Content-Type",
      mime[extname(file)] ?? "application/octet-stream",
    );
    const bytes = readFileSync(file);
    if (
      req.headers["accept-encoding"]?.includes("gzip") &&
      !file.endsWith(".zip")
    ) {
      res.setHeader("Content-Encoding", "gzip");
      res.end(gzipSync(bytes));
    } else res.end(bytes);
  });
  await new Promise<void>((ok) => server.listen(0, "127.0.0.1", ok));
  const address = server.address();
  if (!address || typeof address === "string") throw Error("No local server");
  return {
    origin: "http://127.0.0.1:" + address.port,
    pointTo: (root: string) => {
      directory = resolve(root);
    },
    close: () => server.close(),
  };
}
