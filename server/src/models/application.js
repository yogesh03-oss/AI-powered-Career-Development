import { readJsonArray } from "../utils/data.js";

export function getActiveJobs(db) {
  return db
    .prepare(
      `SELECT id, company, title, role, location, employment_type, description,
              required_skills_json
       FROM jobs WHERE is_active = 1`,
    )
    .all();
}

export function getActiveJobById(db, jobId) {
  return db
    .prepare("SELECT id, role FROM jobs WHERE id = ? AND is_active = 1")
    .get(jobId);
}

export function getJobRequiredSkills(job) {
  return readJsonArray(job.required_skills_json);
}

export function createApplication(db, application) {
  db.prepare(
    `INSERT INTO applications
      (id, name, email, role, resume_filename, resume_original_name,
       student_id, job_id, status)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'submitted')`,
  ).run(
    application.id,
    application.name,
    application.email,
    application.role,
    application.resumeFilename,
    application.originalName,
    application.studentId,
    application.jobId,
  );
}

export function getApplicationsForStudent(db, studentId) {
  return db
    .prepare(
      `SELECT a.id, a.role, a.status, a.created_at, j.company, j.title, j.location
       FROM applications a
       LEFT JOIN jobs j ON j.id = a.job_id
       WHERE a.student_id = ?
       ORDER BY a.created_at DESC`,
    )
    .all(studentId)
    .map((application) => ({
      id: application.id,
      role: application.role,
      status: application.status,
      createdAt: application.created_at,
      company: application.company,
      title: application.title,
      location: application.location,
    }));
}

export function updateApplicationStatus(db, applicationId, status) {
  return db
    .prepare("UPDATE applications SET status = ? WHERE id = ?")
    .run(status, applicationId).changes;
}

export function deleteApplication(db, applicationId) {
  return db.transaction(() => {
    const application = db
      .prepare("SELECT resume_filename FROM applications WHERE id = ?")
      .get(applicationId);
    if (!application) return null;

    const deleted = db
      .prepare("DELETE FROM applications WHERE id = ?")
      .run(applicationId);
    return deleted.changes ? application.resume_filename : null;
  })();
}
