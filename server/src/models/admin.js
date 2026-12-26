export function getAdminOverview(db, currentAdmin) {
  const counts = {
    students: db
      .prepare("SELECT count(*) AS count FROM students WHERE role = 'student'")
      .get().count,
    applications: db
      .prepare("SELECT count(*) AS count FROM applications")
      .get().count,
    activeJobs: db
      .prepare("SELECT count(*) AS count FROM jobs WHERE is_active = 1")
      .get().count,
    placed: db
      .prepare("SELECT count(*) AS count FROM applications WHERE status = 'placed'")
      .get().count,
  };
  const applications = db
    .prepare(
      `SELECT a.id, a.name, a.email, a.role, a.status, a.created_at,
              j.company, j.title
       FROM applications a LEFT JOIN jobs j ON j.id = a.job_id
       ORDER BY a.created_at DESC LIMIT 50`,
    )
    .all()
    .map((application) => ({
      id: application.id,
      name: application.name,
      email: application.email,
      role: application.role,
      status: application.status,
      createdAt: application.created_at,
      company: application.company,
      title: application.title,
    }));
  const students = db
    .prepare(
      `SELECT id, name, email, created_at FROM students
       WHERE role = 'student' ORDER BY created_at DESC LIMIT 20`,
    )
    .all();

  return { counts, applications, students, currentAdmin };
}
