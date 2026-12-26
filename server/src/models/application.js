import { readJsonArray } from "../utils/data.js";

function timestamp() {
  return new Date().toISOString().slice(0, 19).replace("T", " ");
}

export async function getActiveJobs(db) {
  return db
    .collection("jobs")
    .find(
      { is_active: 1 },
      {
        projection: {
          _id: 0,
          id: 1,
          company: 1,
          title: 1,
          role: 1,
          location: 1,
          employment_type: 1,
          description: 1,
          required_skills_json: 1,
        },
      },
    )
    .toArray();
}

export async function getActiveJobById(db, jobId) {
  return db
    .collection("jobs")
    .findOne(
      { id: jobId, is_active: 1 },
      { projection: { _id: 0, id: 1, role: 1 } },
    );
}

export function getJobRequiredSkills(job) {
  return readJsonArray(job.required_skills_json);
}

export async function createApplication(db, application) {
  await db.collection("applications").insertOne({
    id: application.id,
    name: application.name,
    email: application.email,
    role: application.role,
    resume_filename: application.resumeFilename,
    resume_original_name: application.originalName,
    student_id: application.studentId,
    job_id: application.jobId,
    status: "submitted",
    created_at: timestamp(),
  });
}

export async function getApplicationsForStudent(db, studentId) {
  const applications = await db
    .collection("applications")
    .find(
      { student_id: studentId },
      {
        sort: { created_at: -1 },
        projection: {
          _id: 0,
          id: 1,
          role: 1,
          status: 1,
          created_at: 1,
          job_id: 1,
        },
      },
    )
    .toArray();
  const jobIds = applications.map((application) => application.job_id);
  const jobs = jobIds.length
    ? await db
        .collection("jobs")
        .find(
          { id: { $in: jobIds } },
          { projection: { _id: 0, id: 1, company: 1, title: 1, location: 1 } },
        )
        .toArray()
    : [];
  const jobsById = new Map(jobs.map((job) => [job.id, job]));

  return applications.map((application) => {
    const job = jobsById.get(application.job_id);
    return {
      id: application.id,
      role: application.role,
      status: application.status,
      createdAt: application.created_at,
      company: job?.company || null,
      title: job?.title || null,
      location: job?.location || null,
    };
  });
}

export async function updateApplicationStatus(db, applicationId, status) {
  const result = await db
    .collection("applications")
    .updateOne({ id: applicationId }, { $set: { status } });
  return result.matchedCount;
}

export async function deleteApplication(db, applicationId) {
  const applications = db.collection("applications");
  const application = await applications.findOne(
    { id: applicationId },
    { projection: { _id: 0, resume_filename: 1 } },
  );
  if (!application) return null;

  const deleted = await applications.deleteOne({ id: applicationId });
  return deleted.deletedCount ? application.resume_filename : null;
}
