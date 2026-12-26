import fs from "node:fs";
import path from "node:path";
import Database from "better-sqlite3";

const sampleJobs = [
  {
    id: "sample-job-software-1",
    company: "Northstar Labs",
    title: "Junior Software Engineer",
    role: "Software engineering",
    location: "Remote",
    employmentType: "Full-time",
    description: "Build and improve thoughtful web products with a supportive engineering team.",
    skills: ["JavaScript", "React", "Node.js", "Git", "REST APIs"],
  },
  {
    id: "sample-job-software-2",
    company: "Juniper Works",
    title: "Frontend Developer",
    role: "Software engineering",
    location: "Hybrid",
    employmentType: "Early career",
    description: "Help turn accessible interface ideas into responsive product experiences.",
    skills: ["JavaScript", "React", "HTML", "CSS", "Git"],
  },
  {
    id: "sample-job-data-1",
    company: "Common Ground Data",
    title: "Associate Data Analyst",
    role: "Data analytics",
    location: "Remote",
    employmentType: "Full-time",
    description: "Help teams find clear, useful signals in their product data.",
    skills: ["SQL", "Python", "Data analysis", "Statistics", "Excel"],
  },
  {
    id: "sample-job-data-2",
    company: "Fieldnote Research",
    title: "Junior Business Analyst",
    role: "Data analytics",
    location: "On-site",
    employmentType: "Early career",
    description: "Turn research and reporting into practical business recommendations.",
    skills: ["SQL", "Excel", "Data analysis", "Communication", "Tableau"],
  },
  {
    id: "sample-job-design-1",
    company: "Softlight Studio",
    title: "Associate Product Designer",
    role: "Product design",
    location: "Remote",
    employmentType: "Full-time",
    description: "Shape simple, accessible product experiences from discovery to delivery.",
    skills: ["Figma", "UI/UX", "User research", "Wireframing", "Communication"],
  },
  {
    id: "sample-job-design-2",
    company: "Little North",
    title: "UX Design Intern",
    role: "Product design",
    location: "Hybrid",
    employmentType: "Internship",
    description: "Explore user needs and help a small team prototype new ideas.",
    skills: ["Figma", "User research", "Wireframing", "UI/UX"],
  },
  {
    id: "sample-job-product-1",
    company: "Daymark",
    title: "Associate Product Coordinator",
    role: "Product management",
    location: "Hybrid",
    employmentType: "Early career",
    description: "Coordinate product discovery, planning, and cross-functional delivery.",
    skills: ["Product strategy", "Agile", "Communication", "Data analysis", "User research"],
  },
  {
    id: "sample-job-marketing-1",
    company: "Paper Kite",
    title: "Digital Marketing Associate",
    role: "Marketing",
    location: "Remote",
    employmentType: "Full-time",
    description: "Create campaigns and learn how content connects with the right audience.",
    skills: ["SEO", "Content marketing", "Analytics", "Communication", "Copywriting"],
  },
];

function ensureColumn(db, table, columnName, definition) {
  const columns = db.pragma(`table_info(${table})`);
  if (!columns.some((column) => column.name === columnName)) {
    db.exec(`ALTER TABLE ${table} ADD COLUMN ${definition}`);
  }
}

export function createDatabase(databasePath) {
  fs.mkdirSync(path.dirname(databasePath), { recursive: true });
  const db = new Database(databasePath);
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");

  db.exec(`
    CREATE TABLE IF NOT EXISTS students (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS student_profiles (
      student_id TEXT PRIMARY KEY REFERENCES students(id) ON DELETE CASCADE,
      phone TEXT NOT NULL DEFAULT '',
      education TEXT NOT NULL DEFAULT '',
      major TEXT NOT NULL DEFAULT '',
      graduation_year INTEGER,
      location TEXT NOT NULL DEFAULT '',
      target_role TEXT NOT NULL DEFAULT 'Software engineering',
      skills_json TEXT NOT NULL DEFAULT '[]',
      interests_json TEXT NOT NULL DEFAULT '[]',
      updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS resume_analyses (
      id TEXT PRIMARY KEY,
      student_id TEXT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
      resume_text TEXT NOT NULL,
      analysis_json TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS jobs (
      id TEXT PRIMARY KEY,
      company TEXT NOT NULL,
      title TEXT NOT NULL,
      role TEXT NOT NULL,
      location TEXT NOT NULL,
      employment_type TEXT NOT NULL,
      description TEXT NOT NULL,
      required_skills_json TEXT NOT NULL,
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS applications (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      role TEXT NOT NULL,
      resume_filename TEXT NOT NULL,
      resume_original_name TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
  `);

  ensureColumn(db, "students", "role", "role TEXT NOT NULL DEFAULT 'student'");
  ensureColumn(
    db,
    "applications",
    "student_id",
    "student_id TEXT REFERENCES students(id) ON DELETE SET NULL",
  );
  ensureColumn(
    db,
    "applications",
    "job_id",
    "job_id TEXT REFERENCES jobs(id) ON DELETE SET NULL",
  );
  ensureColumn(
    db,
    "applications",
    "status",
    "status TEXT NOT NULL DEFAULT 'submitted'",
  );

  db.exec(`
    CREATE INDEX IF NOT EXISTS idx_applications_student
      ON applications(student_id, created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_applications_status
      ON applications(status, created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_resume_analyses_student
      ON resume_analyses(student_id, created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_jobs_active
      ON jobs(is_active, role);
  `);

  const insertJob = db.prepare(`
    INSERT OR IGNORE INTO jobs
      (id, company, title, role, location, employment_type, description, required_skills_json)
    VALUES
      (@id, @company, @title, @role, @location, @employmentType, @description, @skills)
  `);
  const seedJobs = db.transaction(() => {
    for (const job of sampleJobs) {
      insertJob.run({ ...job, skills: JSON.stringify(job.skills) });
    }
  });
  seedJobs();

  return db;
}
