import {
  getCareerRoles,
  getLearningPath,
  getSkillGap,
  scoreMatch,
} from "../careerEngine.js";
import {
  getActiveJobs,
  getJobRequiredSkills,
} from "../models/application.js";
import { getStudentProfile, getStudentSkills } from "../models/student.js";

const jobSearchTermsByRole = {
  "Software engineering": "software engineer",
  "Product design": "product designer UX designer",
  "Data analytics": "data analyst",
  "Product management": "product manager",
  Marketing: "digital marketing",
};

function qualificationSummary(profile) {
  return [
    profile.education,
    profile.major,
    profile.graduationYear ? `Graduating ${profile.graduationYear}` : "",
  ]
    .filter(Boolean)
    .join(" · ");
}

export async function careerGuidanceForStudent(db, student) {
  const [profile, skills] = await Promise.all([
    getStudentProfile(db, student),
    getStudentSkills(db, student.id),
  ]);
  const interests = profile.interests.map((interest) => interest.toLowerCase());
  const recommendations = getCareerRoles()
    .map((role) => {
      const matchedSkills = role.skills.filter((skill) => skills.includes(skill));
      const interestMatch = interests.some((interest) =>
        `${role.name} ${role.summary}`.toLowerCase().includes(interest),
      );
      const score = Math.min(
        100,
        scoreMatch(role.skills, skills) +
          (role.name === profile.targetRole ? 15 : 0) +
          (interestMatch ? 10 : 0),
      );
      return {
        role: role.name,
        summary: role.summary,
        match: score,
        matchedSkills,
        nextSkills: role.skills.filter((skill) => !skills.includes(skill)).slice(0, 3),
        isCurrentGoal: role.name === profile.targetRole,
      };
    })
    .sort((left, right) => right.match - left.match);

  return {
    headline:
      skills.length > 0
        ? `Your experience gives you a starting point for ${recommendations[0].role}.`
        : "Add a few skills or analyze your resume to get more tailored career ideas.",
    recommendations,
    method: "Profile- and keyword-based guidance. Explore these options and decide what fits you.",
  };
}

export async function recommendedJobsForStudent(db, student) {
  const [profile, skills, jobs] = await Promise.all([
    getStudentProfile(db, student),
    getStudentSkills(db, student.id),
    getActiveJobs(db),
  ]);
  const qualification = qualificationSummary(profile);
  return jobs
    .map((job) => {
      const requiredSkills = getJobRequiredSkills(job);
      const matchedSkills = requiredSkills.filter((skill) => skills.includes(skill));
      const fit = Math.min(
        100,
        Math.round(
          scoreMatch(requiredSkills, skills) * 0.85 +
            (job.role === profile.targetRole ? 15 : 0),
        ),
      );
      return {
        id: job.id,
        company: job.company,
        title: job.title,
        role: job.role,
        location: job.location,
        employmentType: job.employment_type,
        description: job.description,
        requiredSkills,
        matchedSkills,
        eligibility: {
          matchedSkills: matchedSkills.length,
          requiredSkills: requiredSkills.length,
          qualification: qualification || "Not provided in your profile",
          note: "Sample role only. Confirm qualifications and eligibility on the live listing.",
        },
        fit,
        sample: true,
      };
    })
    .sort((left, right) => right.fit - left.fit);
}

export async function jobSearchContextForStudent(db, student) {
  const [profile, skills] = await Promise.all([
    getStudentProfile(db, student),
    getStudentSkills(db, student.id),
  ]);
  const roleTerms = jobSearchTermsByRole[profile.targetRole] || profile.targetRole;
  const query = [
    roleTerms,
    ...skills.slice(0, 3),
    profile.education,
    profile.major,
  ]
    .filter(Boolean)
    .join(" ");
  const location = profile.location || "India";
  const naukriUrl = new URL("https://www.naukri.com/jobs-in-india");
  naukriUrl.searchParams.set("k", query);
  naukriUrl.searchParams.set("l", location);

  return {
    targetRole: profile.targetRole,
    query,
    location,
    qualification:
      qualificationSummary(profile) || "Add education details to your profile",
    skills,
    naukriUrl: naukriUrl.toString(),
  };
}

export async function skillsForRequestedRole(request, db) {
  const [profile, skills] = await Promise.all([
    getStudentProfile(db, request.student),
    getStudentSkills(db, request.student.id),
  ]);
  return {
    role: request.query.role || profile.targetRole,
    skills,
  };
}

export async function skillGapForStudent(db, student, role) {
  return getSkillGap(role, await getStudentSkills(db, student.id));
}

export async function learningPathForStudent(db, student, role) {
  return getLearningPath(role, await getStudentSkills(db, student.id));
}

export function hasCareerRole(role) {
  return getCareerRoles().some((item) => item.name === role);
}
