import { randomBytes } from "node:crypto";
import { writeFileSync, readFileSync } from "node:fs";
const config = readFileSync(".env.example", "utf8").replace(
  /_PASSWORD=$/gm,
  () => "_PASSWORD=" + randomBytes(24).toString("hex"),
);
writeFileSync(".env", config, { flag: "wx", mode: 0o600 });
console.log("Created development .env. Keep it private.");
