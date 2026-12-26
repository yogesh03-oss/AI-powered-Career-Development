export async function getAdminOverview(db, currentAdmin) {
  const [studentsCount, applicationsCount, activeJobs, placed, applicationRows, students] =
    await Promise.all([
      db.collection("students").countDocuments({ role: "student" }),
      db.collection("applications").countDocuments(),
      db.collection("jobs").countDocuments({ is_active: 1 }),
      db.collection("applications").countDocuments({ status: "placed" }),
      db
        .collection("applications")
        .find(
          {},
          {
            sort: { created_at: -1 },
            limit: 50,
            projection: {
              _id: 0,
              id: 1,
              name: 1,
              email: 1,
              role: 1,
              status: 1,
              created_at: 1,
              job_id: 1,
            },
          },
        )
        .toArray(),
      db
        .collection("students")
        .find(
          { role: "student" },
          {
            sort: { created_at: -1 },
            limit: 20,
            projection: { _id: 0, id: 1, name: 1, email: 1, created_at: 1 },
          },
        )
        .toArray(),
    ]);
  const jobIds = applicationRows.map((application) => application.job_id);
  const jobs = jobIds.length
    ? await db
        .collection("jobs")
        .find(
          { id: { $in: jobIds } },
          { projection: { _id: 0, id: 1, company: 1, title: 1 } },
        )
        .toArray()
    : [];
  const jobsById = new Map(jobs.map((job) => [job.id, job]));
  const applications = applicationRows.map((application) => {
    const job = jobsById.get(application.job_id);
    return {
      id: application.id,
      name: application.name,
      email: application.email,
      role: application.role,
      status: application.status,
      createdAt: application.created_at,
      company: job?.company || null,
      title: job?.title || null,
    };
  });

  return {
    counts: {
      students: studentsCount,
      applications: applicationsCount,
      activeJobs,
      placed,
    },
    applications,
    students,
    currentAdmin,
  };
}
