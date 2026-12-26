import { canonicalSkills } from "../careerEngine.js";
import { readJsonArray } from "../utils/data.js";
import { HttpError } from "../utils/http.js";

export function findStudentById(db, id) {
  return db
    .prepare("SELECT id, name, email, role FROM students WHERE id = ?")
    .get(id);
}

export function findStudentByEmail(db, email) {
  return db
    .prepare("SELECT id, name, email, role, password_hash FROM students WHERE email = ?")
    .get(email);
}

export function hasAdminAccount(db) {
  return Boolean(db.prepare("SELECT 1 FROM students WHERE role = 'admin' LIMIT 1").get());
}

export function createStudent(db, { id, name, email, passwordHash }) {
  db.prepare(
    "INSERT INTO students (id, name, email, password_hash) VALUES (?, ?, ?, ?)",
  ).run(id, name, email, passwordHash);
}

export function createFirstAdmin(db, { id, name, email, passwordHash }) {
  db.transaction(() => {
    if (hasAdminAccount(db)) {
      throw new HttpError(409, "An administrator account already exists.");
    }
    db.prepare(
      "INSERT INTO students (id, name, email, password_hash, role) VALUES (?, ?, ?, ?, 'admin')",
    ).run(id, name, email, passwordHash);
  })();
}

export function getStudentProfile(db, student) {
  const profile = db
    .prepare("SELECT * FROM student_profiles WHERE student_id = ?")
    .get(student.id);
  return {
    id: student.id,
    name: student.name,
    email: student.email,
    phone: profile?.phone || "",
    education: profile?.education || "",
    major: profile?.major || "",
    graduationYear: profile?.graduation_year || "",
    location: profile?.location || "",
    targetRole: profile?.target_role || "Software engineering",
    skills: profile ? readJsonArray(profile.skills_json) : [],
    interests: profile ? readJsonArray(profile.interests_json) : [],
    updatedAt: profile?.updated_at || null,
  };
}

export function updateStudentProfile(db, studentId, values) {
  db.transaction(() => {
    db.prepare("UPDATE students SET name = ? WHERE id = ?").run(
      values.name,
      studentId,
    );
    db.prepare(
      `INSERT INTO student_profiles
        (student_id, phone, education, major, graduation_year, location,
         target_role, skills_json, interests_json, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
       ON CONFLICT(student_id) DO UPDATE SET
         phone = excluded.phone,
         education = excluded.education,
         major = excluded.major,
         graduation_year = excluded.graduation_year,
         location = excluded.location,
         target_role = excluded.target_role,
         skills_json = excluded.skills_json,
         interests_json = excluded.interests_json,
         updated_at = CURRENT_TIMESTAMP`,
    ).run(
      studentId,
      values.phone,
      values.education,
      values.major,
      values.graduationYear,
      values.location,
      values.targetRole,
      JSON.stringify(values.skills),
      JSON.stringify(values.interests),
    );
  })();
  return getStudentProfile(db, findStudentById(db, studentId));
}

export function getStudentSkills(db, studentId) {
  const profile = db
    .prepare("SELECT skills_json FROM student_profiles WHERE student_id = ?")
    .get(studentId);
  const latestResume = getLatestResumeAnalysis(db, studentId);
  const resumeSkills = latestResume
    ? JSON.parse(latestResume.analysis_json).detectedSkills
    : [];
  return canonicalSkills([
    ...(profile ? readJsonArray(profile.skills_json) : []),
    ...resumeSkills,
  ]);
}

export function createResumeAnalysis(db, { id, studentId, resumeText, analysis }) {
  db.prepare(
    `INSERT INTO resume_analyses (id, student_id, resume_text, analysis_json)
     VALUES (?, ?, ?, ?)`,
  ).run(id, studentId, resumeText, JSON.stringify(analysis));
}

export function getLatestResumeAnalysis(db, studentId) {
  return db
    .prepare(
      `SELECT id, analysis_json, created_at FROM resume_analyses
       WHERE student_id = ? ORDER BY created_at DESC, rowid DESC LIMIT 1`,
    )
    .get(studentId);
}

export function getStudentOverview(db, student) {
  const profile = getStudentProfile(db, student);
  const applications = db
    .prepare(
      `SELECT status, count(*) AS count FROM applications
       WHERE student_id = ? GROUP BY status`,
    )
    .all(student.id);
  const latestResume = getLatestResumeAnalysis(db, student.id);
  const completionFields = [
    profile.name,
    profile.phone,
    profile.education,
    profile.major,
    profile.graduationYear,
    profile.location,
    profile.targetRole,
    profile.skills.length,
  ];

  return {
    student,
    profile,
    profileCompletion: Math.round(
      (completionFields.filter(Boolean).length / completionFields.length) * 100,
    ),
    applicationCounts: Object.fromEntries(
      applications.map(({ status, count }) => [status, count]),
    ),
    totalApplications: applications.reduce((sum, item) => sum + item.count, 0),
    latestResume: latestResume
      ? {
          id: latestResume.id,
          analysis: JSON.parse(latestResume.analysis_json),
          createdAt: latestResume.created_at,
        }
      : null,
  };
}

export function deleteStudentAccount(db, studentId) {
  return db
    .prepare("DELETE FROM students WHERE id = ? AND role = 'student'")
    .run(studentId).changes;
}
