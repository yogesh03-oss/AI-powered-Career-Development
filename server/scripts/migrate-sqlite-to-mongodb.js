import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import Database from "better-sqlite3";
import { createDatabase } from "../src/database.js";

const scriptDirectory = path.dirname(fileURLToPath(import.meta.url));
const serverDirectory = path.resolve(scriptDirectory, "..");
const sqlitePath =
  process.env.DATABASE_PATH ||
  path.join(serverDirectory, "data", "careerly.sqlite");
const mongoUri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017";
const databaseName = process.env.MONGODB_DATABASE || "careerly_ai";

if (!fs.existsSync(sqlitePath)) {
  throw new Error(`SQLite database not found at ${sqlitePath}`);
}

const sqlite = new Database(sqlitePath, { readonly: true, fileMustExist: true });
let mongo;

function readRows(table) {
  return sqlite.prepare(`SELECT * FROM "${table}"`).all();
}

async function importRows(
  collectionName,
  rows,
  mapRow = (row) => row,
  keyField = "id",
) {
  if (!rows.length) return 0;
  const collection = mongo.db.collection(collectionName);
  const operations = rows.map((row) => {
    const document = mapRow(row);
    return {
      replaceOne: {
        filter: { [keyField]: document[keyField] },
        replacement: document,
        upsert: true,
      },
    };
  });
  await collection.bulkWrite(operations, { ordered: true });
  return rows.length;
}

try {
  mongo = await createDatabase(mongoUri, databaseName);
  const counts = {};
  counts.students = await importRows(
    "students",
    readRows("students"),
    (row) => ({ ...row, role: row.role || "student" }),
  );
  counts.student_profiles = await importRows(
    "student_profiles",
    readRows("student_profiles"),
    (row) => row,
    "student_id",
  );
  counts.resume_analyses = await importRows(
    "resume_analyses",
    readRows("resume_analyses"),
  );
  counts.jobs = await importRows("jobs", readRows("jobs"));
  counts.applications = await importRows(
    "applications",
    readRows("applications"),
    (row) => ({
      ...row,
      student_id: row.student_id || null,
      job_id: row.job_id || null,
      status: row.status || "submitted",
    }),
  );

  console.log(`Imported SQLite data into MongoDB database "${databaseName}":`);
  for (const [collection, count] of Object.entries(counts)) {
    console.log(`  ${collection}: ${count}`);
  }
  console.log("The SQLite database was opened read-only and has not been modified.");
} finally {
  sqlite.close();
  if (mongo) await mongo.client.close();
}
