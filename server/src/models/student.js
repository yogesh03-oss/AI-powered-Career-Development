import { canonicalSkills } from "../careerEngine.js";
import { readJsonArray } from "../utils/data.js";
import { HttpError } from "../utils/http.js";

function timestamp() {
  return new Date().toISOString().slice(0, 19).replace("T", " ");
}

export async function findStudentById(db, id) {
  return db.collection("students").findOne(
    { id },
    { projection: { _id: 0, id: 1, name: 1, email: 1, role: 1 } },
  );
}

export async function findStudentByEmail(db, email) {
  return db.collection("students").findOne(
    { email },
    {
      projection: {
        _id: 0,
        id: 1,
        name: 1,
        email: 1,
        role: 1,
        password_hash: 1,
      },
    },
  );
}

export async function hasAdminAccount(db) {
  return Boolean(
    await db.collection("students").findOne(
      { role: "admin" },
      { projection: { _id: 1 } },
    ),
  );
}

export async function createStudent(db, { id, name, email, passwordHash }) {
  await db.collection("students").insertOne({
    id,
    name,
    email,
    password_hash: passwordHash,
    role: "student",
    created_at: timestamp(),
  });
}

export async function createFirstAdmin(db, { id, name, email, passwordHash }) {
  if (await hasAdminAccount(db)) {
    throw new HttpError(409, "An administrator account already exists.");
  }

  try {
    await db.collection("students").insertOne({
      id,
      name,
      email,
      password_hash: passwordHash,
      role: "admin",
      created_at: timestamp(),
    });
  } catch (error) {
    if (error.code === 11000 && error.keyPattern?.role) {
      throw new HttpError(409, "An administrator account already exists.");
    }
    throw error;
  }
}

export async function getStudentProfile(db, student) {
  const profile = await db
    .collection("student_profiles")
    .findOne({ student_id: student.id });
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

export async function updateStudentProfile(db, studentId, values) {
  await db.collection("students").updateOne(
    { id: studentId },
    { $set: { name: values.name } },
  );
  await db.collection("student_profiles").updateOne(
    { student_id: studentId },
    {
      $set: {
        phone: values.phone,
        education: values.education,
        major: values.major,
        graduation_year: values.graduationYear,
        location: values.location,
        target_role: values.targetRole,
        skills_json: JSON.stringify(values.skills),
        interests_json: JSON.stringify(values.interests),
        updated_at: timestamp(),
      },
    },
    { upsert: true },
  );
  const savedStudent = await findStudentById(db, studentId);
  return getStudentProfile(db, savedStudent);
}

export async function getStudentSkills(db, studentId) {
  const [profile, latestResume] = await Promise.all([
    db.collection("student_profiles").findOne(
      { student_id: studentId },
      { projection: { skills_json: 1 } },
    ),
    getLatestResumeAnalysis(db, studentId),
  ]);
  const resumeSkills = latestResume
    ? JSON.parse(latestResume.analysis_json).detectedSkills
    : [];
  return canonicalSkills([
    ...(profile ? readJsonArray(profile.skills_json) : []),
    ...resumeSkills,
  ]);
}

export async function createResumeAnalysis(
  db,
  { id, studentId, resumeText, analysis },
) {
  await db.collection("resume_analyses").insertOne({
    id,
    student_id: studentId,
    resume_text: resumeText,
    analysis_json: JSON.stringify(analysis),
    created_at: timestamp(),
  });
}

export async function getLatestResumeAnalysis(db, studentId) {
  return db.collection("resume_analyses").findOne(
    { student_id: studentId },
    {
      sort: { created_at: -1, _id: -1 },
      projection: { _id: 0, id: 1, analysis_json: 1, created_at: 1 },
    },
  );
}

export async function getStudentOverview(db, student) {
  const [profile, applications, latestResume] = await Promise.all([
    getStudentProfile(db, student),
    db.collection("applications")
      .find({ student_id: student.id }, { projection: { status: 1 } })
      .toArray(),
    getLatestResumeAnalysis(db, student.id),
  ]);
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
  const applicationCounts = {};
  for (const application of applications) {
    applicationCounts[application.status] =
      (applicationCounts[application.status] || 0) + 1;
  }

  return {
    student,
    profile,
    profileCompletion: Math.round(
      (completionFields.filter(Boolean).length / completionFields.length) * 100,
    ),
    applicationCounts,
    totalApplications: applications.length,
    latestResume: latestResume
      ? {
          id: latestResume.id,
          analysis: JSON.parse(latestResume.analysis_json),
          createdAt: latestResume.created_at,
        }
      : null,
  };
}

export async function deleteStudentAccount(db, studentId) {
  const students = db.collection("students");
  if (!(await students.findOne({ id: studentId, role: "student" }))) return 0;

  await db.collection("applications").updateMany(
    { student_id: studentId },
    { $set: { student_id: null } },
  );
  await Promise.all([
    db.collection("student_profiles").deleteOne({ student_id: studentId }),
    db.collection("resume_analyses").deleteMany({ student_id: studentId }),
  ]);
  const deleted = await students.deleteOne({ id: studentId, role: "student" });
  return deleted.deletedCount;
}
