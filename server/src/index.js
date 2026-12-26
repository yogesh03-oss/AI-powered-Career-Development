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

const { client, db } = await createDatabase(
  process.env.MONGODB_URI || "mongodb://127.0.0.1:27017",
  process.env.MONGODB_DATABASE || "careerly_ai",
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
  console.log(`MongoDB database: ${process.env.MONGODB_DATABASE || "careerly_ai"}`);
});

function shutdown() {
  server.close(() => {
    client.close().then(
      () => process.exit(0),
      (error) => {
        console.error("Failed to close the MongoDB connection.", error);
        process.exit(1);
      },
    );
  });
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
