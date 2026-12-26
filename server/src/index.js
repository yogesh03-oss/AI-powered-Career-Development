import "dotenv/config";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createApp } from "./app.js";
import { createDatabase } from "./database.js";

const currentDirectory = path.dirname(fileURLToPath(import.meta.url));
const serverDirectory = path.resolve(currentDirectory, "..");
const port = Number(process.env.PORT || 4000);
const jwtSecret = process.env.JWT_SECRET;
const allowedOrigins = (process.env.CLIENT_ORIGIN ||
  "http://localhost:5173,http://127.0.0.1:5173")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("PORT must be a valid TCP port.");
}
if (typeof jwtSecret !== "string" || jwtSecret.length < 32) {
  throw new Error("Set JWT_SECRET to a random value of at least 32 characters.");
}

const db = createDatabase(
  process.env.DATABASE_PATH || path.join(serverDirectory, "data", "careerly.sqlite"),
);
const app = createApp({
  db,
  uploadDir: process.env.UPLOAD_DIR || path.join(serverDirectory, "uploads"),
  jwtSecret,
  adminSetupKey: process.env.ADMIN_SETUP_KEY || "",
  allowedOrigins,
});
const server = app.listen(port, () => {
  console.log(`Careerly AI API listening on http://localhost:${port}`);
});

function shutdown() {
  server.close(() => {
    db.close();
    process.exit(0);
  });
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
