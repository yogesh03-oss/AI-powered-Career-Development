import "dotenv/config";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { test } from "node:test";
import request from "supertest";
import { createApp } from "../src/app.js";
import { createDatabase } from "../src/database.js";

async function makeTestApp() {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "careerly-test-"));
  const uri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017";
  const databaseName = `careerly_test_${randomUUID().replace(/-/g, "")}`;
  const { client, db } = await createDatabase(uri, databaseName);
  const app = createApp({
    db,
    uploadDir: path.join(directory, "uploads"),
    jwtSecret: "test-only-secret-that-is-at-least-32-characters-long",
    adminSetupKey: "test-admin-setup-key-that-is-at-least-32-characters",
    allowedOrigins: ["http://localhost:5173"],
  });
  return {
    app,
    db,
    directory,
    async cleanup() {
      await db.dropDatabase();
      await client.close();
      fs.rmSync(directory, { recursive: true, force: true });
    },
  };
}

function countDocuments(db, collection, filter = {}) {
  return db.collection(collection).countDocuments(filter);
}

test("registration, login, duplicate email, and session lifecycle", async (t) => {
  const { app, db, cleanup } = await makeTestApp();
  t.after(cleanup);
  const client = request.agent(app);

  const registration = await client.post("/api/auth/register").send({
    name: "Taylor Student",
    email: "Taylor@example.com",
    password: "safe-password-123",
  });

  assert.equal(registration.status, 201);
  assert.equal(registration.body.student.email, "taylor@example.com");
  assert.match(registration.headers["set-cookie"][0], /HttpOnly/i);
  const savedStudent = await db
    .collection("students")
    .findOne({ email: "taylor@example.com" });
  assert.match(savedStudent.password_hash, /^\$2[aby]\$/);

  const duplicate = await client.post("/api/auth/register").send({
    name: "Taylor Student",
    email: "TAYLOR@example.com",
    password: "safe-password-123",
  });
  assert.equal(duplicate.status, 409);

  const currentSession = await client.get("/api/auth/me");
  assert.equal(currentSession.status, 200);
  assert.equal(currentSession.body.student.name, "Taylor Student");

  const profile = await client.put("/api/student/profile").send({
    name: "Taylor Student",
    phone: "555-0100",
    education: "Bachelor's degree",
    major: "Computer science",
    graduationYear: 2027,
    location: "Remote",
    targetRole: "Software engineering",
    skills: ["JavaScript", "React"],
    interests: ["building products"],
  });
  assert.equal(profile.status, 200);
  assert.deepEqual(profile.body.profile.skills, ["JavaScript", "React"]);

  const resume = await client.post("/api/student/resume-analysis").send({
    resumeText:
      "Computer science student with JavaScript and React experience. Built accessible web applications with Git and REST APIs.",
  });
  assert.equal(resume.status, 201);
  assert.ok(resume.body.analysis.detectedSkills.includes("JavaScript"));

  const guidance = await client.get("/api/student/guidance");
  assert.equal(guidance.status, 200);
  assert.equal(guidance.body.recommendations[0].role, "Software engineering");
  const assessment = await client.get("/api/student/assessment");
  assert.equal(assessment.status, 200);
  assert.equal(assessment.body.agents.length, 6);

  const skillGap = await client.get(
    "/api/student/skill-gap?role=Software%20engineering",
  );
  assert.equal(skillGap.status, 200);
  assert.ok(skillGap.body.gap.matchedSkills.includes("React"));

  const jobs = await client.get("/api/student/jobs");
  assert.equal(jobs.status, 200);
  assert.ok(jobs.body.jobs.length > 0);
  assert.equal(jobs.body.searchContext.targetRole, "Software engineering");
  assert.equal(jobs.body.searchContext.location, "Remote");
  assert.equal(
    jobs.body.searchContext.qualification,
    "Bachelor's degree · Computer science · Graduating 2027",
  );
  const naukriUrl = new URL(jobs.body.searchContext.naukriUrl);
  assert.equal(naukriUrl.hostname, "www.naukri.com");
  assert.equal(naukriUrl.searchParams.get("l"), "Remote");
  assert.match(naukriUrl.searchParams.get("k"), /software engineer/);
  assert.match(naukriUrl.searchParams.get("k"), /Computer science/);
  assert.ok(jobs.body.jobs[0].eligibility.requiredSkills > 0);
  const learningPath = await client.get(
    "/api/student/learning-path?role=Software%20engineering",
  );
  assert.equal(learningPath.status, 200);
  assert.ok(Array.isArray(learningPath.body.learningPath.modules));
  assert.deepEqual(
    learningPath.body.learningPath.modules.map(({ skill }) => skill).sort(),
    ["Node.js", "Problem solving"],
  );
  const nodeModule = learningPath.body.learningPath.modules.find(
    ({ skill }) => skill === "Node.js",
  );
  assert.equal(nodeModule.resource.channel, "freeCodeCamp.org");
  assert.match(nodeModule.resource.url, /^https:\/\/www\.youtube\.com\/watch\?v=/);

  const logout = await client.post("/api/auth/logout");
  assert.equal(logout.status, 204);
  assert.equal((await client.get("/api/auth/me")).status, 401);

  const invalidLogin = await client.post("/api/auth/login").send({
    email: "taylor@example.com",
    password: "incorrect-password",
  });
  assert.equal(invalidLogin.status, 401);

  const login = await client.post("/api/auth/login").send({
    email: "TAYLOR@example.com",
    password: "safe-password-123",
  });
  assert.equal(login.status, 200);
  assert.equal((await client.get("/api/auth/me")).status, 200);
});

test("application upload validates the resume and saves the application", async (t) => {
  const { app, db, directory, cleanup } = await makeTestApp();
  t.after(cleanup);

  const resumePath = path.join(directory, "resume.pdf");
  fs.writeFileSync(resumePath, "%PDF-1.7\nCareerly sample resume");

  const application = await request(app)
    .post("/api/applications")
    .field("name", "Jordan Applicant")
    .field("email", "Jordan@example.com")
    .field("role", "Software engineering")
    .attach("resume", resumePath, { contentType: "application/pdf" });

  assert.equal(application.status, 201);
  assert.equal(application.body.application.email, "jordan@example.com");
  const savedApplication = await db
    .collection("applications")
    .findOne({ id: application.body.application.id });
  assert.equal(savedApplication.resume_original_name, "resume.pdf");
  assert.equal(
    fs.existsSync(path.join(directory, "uploads", savedApplication.resume_filename)),
    true,
  );

  const invalidRole = await request(app)
    .post("/api/applications")
    .field("name", "Jordan Applicant")
    .field("email", "jordan@example.com")
    .field("role", "Chief Executive")
    .attach("resume", resumePath, { contentType: "application/pdf" });
  assert.equal(invalidRole.status, 400);
  assert.equal(await countDocuments(db, "applications"), 1);
  assert.equal(fs.readdirSync(path.join(directory, "uploads")).length, 1);
});

test("application upload rejects a file with a forged PDF extension", async (t) => {
  const { app, db, directory, cleanup } = await makeTestApp();
  t.after(cleanup);

  const forgedPath = path.join(directory, "not-a-pdf.pdf");
  fs.writeFileSync(forgedPath, "not a PDF");
  const response = await request(app)
    .post("/api/applications")
    .field("name", "Jordan Applicant")
    .field("email", "jordan@example.com")
    .field("role", "Software engineering")
    .attach("resume", forgedPath, { contentType: "application/pdf" });

  assert.equal(response.status, 400);
  assert.match(response.body.error, /does not match/i);
  assert.equal(await countDocuments(db, "applications"), 0);
  assert.equal(fs.readdirSync(path.join(directory, "uploads")).length, 0);
});

test("first administrator setup is one-time and can update placement status", async (t) => {
  const { app, db, directory, cleanup } = await makeTestApp();
  t.after(cleanup);
  const admin = request.agent(app);
  const student = request.agent(app);

  const invalidSetup = await admin.post("/api/admin/bootstrap").send({
    name: "Placement Admin",
    email: "admin@example.com",
    password: "admin-password-123",
    setupKey: "wrong-key",
  });
  assert.equal(invalidSetup.status, 403);

  const setup = await admin.post("/api/admin/bootstrap").send({
    name: "Placement Admin",
    email: "admin@example.com",
    password: "admin-password-123",
    setupKey: "test-admin-setup-key-that-is-at-least-32-characters",
  });
  assert.equal(setup.status, 201);
  assert.equal((await admin.get("/api/admin/overview")).status, 200);
  assert.equal((await admin.get("/api/student/assessment")).status, 200);

  const studentRegistration = await student
    .post("/api/auth/register")
    .send({
      name: "Pipeline Student",
      email: "pipeline@example.com",
      password: "student-password-123",
    });
  assert.equal(studentRegistration.status, 201);
  const studentId = studentRegistration.body.student.id;
  const profile = await student.put("/api/student/profile").send({
    name: "Pipeline Student",
    targetRole: "Software engineering",
    skills: ["JavaScript"],
    interests: [],
  });
  assert.equal(profile.status, 200);
  const resumeAnalysis = await student.post("/api/student/resume-analysis").send({
    resumeText:
      "Computer science student with JavaScript and React experience building accessible web applications.",
  });
  assert.equal(resumeAnalysis.status, 201);

  const jobs = await student.get("/api/student/jobs");
  const job = jobs.body.jobs.find((item) => item.role === "Software engineering");
  const resumePath = path.join(directory, "pipeline-resume.pdf");
  fs.writeFileSync(resumePath, "%PDF-1.7\nPipeline student resume");

  const mismatchedEmail = await student
    .post("/api/applications")
    .field("name", "Pipeline Student")
    .field("email", "someone-else@example.com")
    .field("role", job.role)
    .field("jobId", job.id)
    .attach("resume", resumePath, { contentType: "application/pdf" });
  assert.equal(mismatchedEmail.status, 400);
  assert.equal(fs.readdirSync(path.join(directory, "uploads")).length, 0);

  const application = await student
    .post("/api/applications")
    .field("name", "Pipeline Student")
    .field("email", "pipeline@example.com")
    .field("role", job.role)
    .field("jobId", job.id)
    .attach("resume", resumePath, { contentType: "application/pdf" });
  assert.equal(application.status, 201);
  assert.equal(application.body.application.status, "submitted");

  const ownApplications = await student.get("/api/student/applications");
  assert.equal(ownApplications.body.applications.length, 1);
  assert.equal(ownApplications.body.applications[0].title, job.title);

  const statusUpdate = await admin
    .patch(`/api/admin/applications/${application.body.application.id}`)
    .send({ status: "interview_scheduled" });
  assert.equal(statusUpdate.status, 200);
  assert.equal(
    (await student.get("/api/student/applications")).body.applications[0].status,
    "interview_scheduled",
  );

  const studentCannotDeleteApplication = await student.delete(
    `/api/admin/applications/${application.body.application.id}`,
  );
  assert.equal(studentCannotDeleteApplication.status, 403);

  const studentCannotDeleteAccounts = await student.delete(
    `/api/admin/students/${studentId}`,
  );
  assert.equal(studentCannotDeleteAccounts.status, 403);

  const secondSetup = await request(app).post("/api/admin/bootstrap").send({
    name: "Another Admin",
    email: "another-admin@example.com",
    password: "admin-password-456",
    setupKey: "test-admin-setup-key-that-is-at-least-32-characters",
  });
  assert.equal(secondSetup.status, 409);

  const studentsCanNotReadAdminData = await student.get("/api/admin/overview");
  assert.equal(studentsCanNotReadAdminData.status, 403);

  const deleteAdminAccount = await admin.delete(
    `/api/admin/students/${setup.body.student.id}`,
  );
  assert.equal(deleteAdminAccount.status, 404);

  const deletion = await admin.delete(`/api/admin/students/${studentId}`);
  assert.equal(deletion.status, 204);
  assert.equal(
    await countDocuments(db, "students", { id: studentId }),
    0,
  );
  assert.equal(
    await countDocuments(db, "student_profiles", { student_id: studentId }),
    0,
  );
  assert.equal(
    await countDocuments(db, "resume_analyses", { student_id: studentId }),
    0,
  );
  const retainedApplication = await db
    .collection("applications")
    .findOne({ id: application.body.application.id });
  assert.equal(retainedApplication.student_id, null);
  assert.equal(
    fs.existsSync(path.join(directory, "uploads", retainedApplication.resume_filename)),
    true,
  );
  assert.equal((await student.get("/api/auth/me")).status, 401);
  assert.equal(
    (await admin.get("/api/admin/overview")).body.applications.length,
    1,
  );
  const applicationDeletion = await admin.delete(
    `/api/admin/applications/${application.body.application.id}`,
  );
  assert.equal(applicationDeletion.status, 204);
  assert.equal(
    await countDocuments(db, "applications", {
      id: application.body.application.id,
    }),
    0,
  );
  assert.equal(
    fs.existsSync(path.join(directory, "uploads", retainedApplication.resume_filename)),
    false,
  );
  const overviewAfterDeletion = await admin.get("/api/admin/overview");
  assert.equal(overviewAfterDeletion.body.counts.applications, 0);
  assert.equal(overviewAfterDeletion.body.applications.length, 0);
  assert.equal(
    (await admin.delete(`/api/admin/students/${studentId}`)).status,
    404,
  );
  assert.equal(
    (
      await admin.delete(
        `/api/admin/applications/${application.body.application.id}`,
      )
    ).status,
    404,
  );
  assert.equal(await countDocuments(db, "students", { role: "admin" }), 1);
});
