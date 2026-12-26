import { randomUUID } from "node:crypto";
import { analyzeResume, getCareerRoles } from "../careerEngine.js";
import {
  getApplicationsForStudent,
} from "../models/application.js";
import {
  createResumeAnalysis,
  getLatestResumeAnalysis,
  getStudentOverview,
  getStudentProfile,
  getStudentSkills,
  updateStudentProfile,
} from "../models/student.js";
import {
  careerGuidanceForStudent,
  hasCareerRole,
  jobSearchContextForStudent,
  learningPathForStudent,
  recommendedJobsForStudent,
  skillGapForStudent,
  skillsForRequestedRole,
} from "../services/careerService.js";
import { validText, validateName } from "../utils/http.js";

export function createStudentApi({ db }) {
  async function overview(request, response) {
    return response.json(await getStudentOverview(db, request.student));
  }

  async function profile(request, response) {
    return response.json({ profile: await getStudentProfile(db, request.student) });
  }

  async function updateProfile(request, response) {
    const name =
      typeof request.body?.name === "string" ? request.body.name.trim() : "";
    const fields = ["phone", "education", "major", "location"];
    const textValues = Object.fromEntries(
      fields.map((field) => [
        field,
        typeof request.body?.[field] === "string"
          ? request.body[field].trim()
          : "",
      ]),
    );
    const graduationYear =
      request.body?.graduationYear === "" || request.body?.graduationYear == null
        ? null
        : Number(request.body.graduationYear);
    const targetRole = request.body?.targetRole;
    const skills = request.body?.skills;
    const interests = request.body?.interests;

    if (!validateName(name)) {
      return response.status(400).json({ error: "Enter a name between 2 and 100 characters." });
    }
    if (
      Object.entries(textValues).some(
        ([field, value]) => !validText(value, field === "phone" ? 30 : 100),
      )
    ) {
      return response.status(400).json({ error: "Profile fields are too long." });
    }
    if (
      graduationYear !== null &&
      (!Number.isInteger(graduationYear) ||
        graduationYear < 1950 ||
        graduationYear > 2100)
    ) {
      return response.status(400).json({ error: "Enter a valid graduation year." });
    }
    if (!getCareerRoles().some((role) => role.name === targetRole)) {
      return response.status(400).json({ error: "Choose a supported target career." });
    }
    if (
      !Array.isArray(skills) ||
      skills.length > 30 ||
      skills.some(
        (skill) => typeof skill !== "string" || skill.trim().length > 60,
      )
    ) {
      return response.status(400).json({ error: "Enter up to 30 valid skills." });
    }
    if (
      !Array.isArray(interests) ||
      interests.length > 20 ||
      interests.some(
        (interest) =>
          typeof interest !== "string" || interest.trim().length > 60,
      )
    ) {
      return response.status(400).json({ error: "Enter up to 20 valid interests." });
    }

    const profile = await updateStudentProfile(db, request.student.id, {
      ...textValues,
      name,
      graduationYear,
      targetRole,
      skills: [...new Set(skills.map((skill) => skill.trim()).filter(Boolean))],
      interests: [
        ...new Set(interests.map((interest) => interest.trim()).filter(Boolean)),
      ],
    });
    return response.json({ profile });
  }

  async function analyzeStudentResume(request, response) {
    const resumeText =
      typeof request.body?.resumeText === "string"
        ? request.body.resumeText.trim()
        : "";
    if (resumeText.length < 40 || resumeText.length > 20000) {
      return response.status(400).json({
        error: "Paste between 40 and 20,000 characters of resume text to analyze.",
      });
    }

    const profile = await getStudentProfile(db, request.student);
    const analysis = analyzeResume(resumeText, profile.skills);
    const id = randomUUID();
    await createResumeAnalysis(db, {
      id,
      studentId: request.student.id,
      resumeText,
      analysis,
    });
    return response.status(201).json({ id, analysis });
  }

  async function resumeAnalysis(request, response) {
    const analysis = await getLatestResumeAnalysis(db, request.student.id);
    return response.json({
      analysis: analysis
        ? {
            id: analysis.id,
            result: JSON.parse(analysis.analysis_json),
            createdAt: analysis.created_at,
          }
        : null,
    });
  }

  async function guidance(request, response) {
    return response.json(await careerGuidanceForStudent(db, request.student));
  }

  async function skillGap(request, response) {
    const { role } = await skillsForRequestedRole(request, db);
    if (!hasCareerRole(role)) {
      return response.status(400).json({ error: "Choose a supported target career." });
    }
    return response.json({
      gap: await skillGapForStudent(db, request.student, role),
    });
  }

  async function jobs(request, response) {
    const [recommendedJobs, searchContext] = await Promise.all([
      recommendedJobsForStudent(db, request.student),
      jobSearchContextForStudent(db, request.student),
    ]);
    return response.json({
      jobs: recommendedJobs,
      searchContext,
    });
  }

  async function assessment(request, response) {
    const [profile, skills, guidanceResult, latestResume] = await Promise.all([
      getStudentProfile(db, request.student),
      getStudentSkills(db, request.student.id),
      careerGuidanceForStudent(db, request.student),
      getLatestResumeAnalysis(db, request.student.id),
    ]);
    const [gap, recommendedJobs, learningPath] = await Promise.all([
      skillGapForStudent(db, request.student, profile.targetRole),
      recommendedJobsForStudent(db, request.student).then((jobs) =>
        jobs.slice(0, 4),
      ),
      learningPathForStudent(db, request.student, profile.targetRole),
    ]);

    return response.json({
      agents: [
        {
          name: "Student profile analyst",
          status: skills.length ? "ready" : "needs input",
          detail: `${skills.length} profile and resume skills recognized.`,
        },
        {
          name: "Resume analysis agent",
          status: latestResume ? "ready" : "needs input",
          detail: latestResume
            ? `${JSON.parse(latestResume.analysis_json).detectedSkills.length} resume skills detected.`
            : "Analyze resume text to find transferable skills.",
        },
        {
          name: "Career guidance agent",
          status: "ready",
          detail: `${guidanceResult.recommendations.length} role directions compared.`,
        },
        {
          name: "Skill gap agent",
          status: "ready",
          detail: `${gap.missingSkills.length} skills identified for ${gap.role}.`,
        },
        {
          name: "Opportunity matching agent",
          status: "ready",
          detail: `${recommendedJobs.length} sample opportunities ranked.`,
        },
        {
          name: "Learning path agent",
          status: "ready",
          detail: `${learningPath.modules.length} learning step${learningPath.modules.length === 1 ? "" : "s"} suggested.`,
        },
      ],
      careerGuidance: guidanceResult,
      skillGap: gap,
      recommendedJobs,
      learningPath,
      method:
        "This coordinated career assessment uses your saved profile and resume keywords with a deterministic role framework. It does not call an external AI model.",
      generatedAt: new Date().toISOString(),
    });
  }

  async function learningPath(request, response) {
    const { role } = await skillsForRequestedRole(request, db);
    if (!hasCareerRole(role)) {
      return response.status(400).json({ error: "Choose a supported target career." });
    }
    return response.json({
      learningPath: await learningPathForStudent(db, request.student, role),
    });
  }

  async function applications(request, response) {
    return response.json({
      applications: await getApplicationsForStudent(db, request.student.id),
    });
  }

  return {
    overview,
    profile,
    updateProfile,
    analyzeStudentResume,
    resumeAnalysis,
    guidance,
    skillGap,
    jobs,
    assessment,
    learningPath,
    applications,
  };
}
