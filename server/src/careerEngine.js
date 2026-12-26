const skillCatalog = [
  { name: "JavaScript", aliases: ["javascript", "js"] },
  { name: "TypeScript", aliases: ["typescript", "ts"] },
  { name: "React", aliases: ["react", "react.js", "reactjs", "React.js"] },
  { name: "Node.js", aliases: ["node.js", "nodejs", "node"] },
  { name: "Express.js", aliases: ["express.js", "expressjs", "express"] },
  { name: "HTML", aliases: ["html", "html5"] },
  { name: "CSS", aliases: ["css", "css3"] },
  { name: "Git", aliases: ["git", "github"] },
  { name: "REST APIs", aliases: ["rest api", "rest apis", "restful api"] },
  { name: "SQL", aliases: ["sql", "postgresql", "mysql", "sqlite"] },
  { name: "Python", aliases: ["python", "python3"] },
  { name: "Data analysis", aliases: ["data analysis", "data analytics"] },
  { name: "Statistics", aliases: ["statistics", "statistical analysis"] },
  { name: "Excel", aliases: ["excel", "spreadsheets", "google sheets"] },
  { name: "Tableau", aliases: ["tableau"] },
  { name: "Figma", aliases: ["figma"] },
  { name: "UI/UX", aliases: ["ui/ux", "ux/ui", "user interface", "user experience"] },
  { name: "User research", aliases: ["user research", "usability testing"] },
  { name: "Wireframing", aliases: ["wireframing", "wireframes", "prototyping"] },
  { name: "Communication", aliases: ["communication", "presentation skills"] },
  { name: "Product strategy", aliases: ["product strategy", "product discovery"] },
  { name: "Agile", aliases: ["agile", "scrum"] },
  { name: "SEO", aliases: ["seo", "search engine optimization"] },
  { name: "Content marketing", aliases: ["content marketing", "content strategy"] },
  { name: "Analytics", aliases: ["analytics", "google analytics"] },
  { name: "Copywriting", aliases: ["copywriting", "copywriting skills"] },
  { name: "Problem solving", aliases: ["problem solving", "problem-solving"] },
  { name: "MongoDB", aliases: ["mongodb", "mongo db"] },
  { name: "AWS", aliases: ["aws", "amazon web services"] },
];

export const careerRoles = [
  {
    name: "Software engineering",
    summary: "Build reliable, useful software and digital products.",
    skills: ["JavaScript", "React", "Node.js", "Git", "REST APIs", "Problem solving"],
    learning: [
      ["JavaScript", "Build a browser-based project with modern JavaScript."],
      ["React", "Create an accessible, responsive React application."],
      ["Node.js", "Build and document a small REST API."],
      ["Git", "Publish a project with clear commits and a useful README."],
      ["REST APIs", "Design and document a REST API for a small application."],
      ["Problem solving", "Solve and explain a set of programming problems."],
    ],
  },
  {
    name: "Product design",
    summary: "Turn user needs into clear, thoughtful product experiences.",
    skills: ["Figma", "UI/UX", "User research", "Wireframing", "Communication"],
    learning: [
      ["User research", "Plan and conduct a small, ethical usability study."],
      ["Wireframing", "Create and test low-fidelity wireframes for a key user journey."],
      ["Figma", "Create a clickable prototype for a real user task."],
      ["UI/UX", "Document an accessible design system and key decisions."],
      ["Communication", "Present a case study with the problem and outcome."],
    ],
  },
  {
    name: "Data analytics",
    summary: "Find meaningful patterns and help teams make better decisions.",
    skills: ["SQL", "Python", "Data analysis", "Statistics", "Excel", "Tableau"],
    learning: [
      ["SQL", "Answer a practical question using a well-documented dataset."],
      ["Python", "Clean and explore a dataset in a reproducible notebook."],
      ["Data analysis", "Analyze a dataset and present evidence-based findings."],
      ["Statistics", "Explain uncertainty and avoid overclaiming from a sample."],
      ["Excel", "Build a spreadsheet analysis with formulas and clear charts."],
      ["Tableau", "Build a clear dashboard with a concise written takeaway."],
    ],
  },
  {
    name: "Product management",
    summary: "Help cross-functional teams solve the right customer problems.",
    skills: ["Product strategy", "Agile", "Communication", "Data analysis", "User research"],
    learning: [
      ["User research", "Summarize customer needs without inventing evidence."],
      ["Data analysis", "Choose a product metric and explain its limitations."],
      ["Agile", "Write a small, prioritized backlog with acceptance criteria."],
      ["Product strategy", "Present a product brief with measurable outcomes."],
      ["Communication", "Present a product recommendation with clear supporting evidence."],
    ],
  },
  {
    name: "Marketing",
    summary: "Connect helpful ideas with the audiences who need them.",
    skills: ["SEO", "Content marketing", "Analytics", "Communication", "Copywriting"],
    learning: [
      ["Copywriting", "Write and revise a clear audience-focused campaign."],
      ["SEO", "Create a search brief based on audience intent."],
      ["Content marketing", "Plan a useful, consistent editorial calendar."],
      ["Analytics", "Report campaign results with context and next steps."],
      ["Communication", "Present campaign findings and practical next steps."],
    ],
  },
];

const learningResources = {
  JavaScript: {
    title: "Learn JavaScript - Full Course for Beginners",
    url: "https://www.youtube.com/watch?v=PkZNo7MFNFg",
    channel: "freeCodeCamp.org",
    difficulty: "Beginner",
    duration: "3:26:43",
  },
  React: {
    title: "React Fundamentals - Full Course for Beginners",
    url: "https://www.youtube.com/watch?v=6Ied4aZxUzc",
    channel: "freeCodeCamp.org",
    difficulty: "Beginner",
    duration: "1:03:47",
  },
  "Node.js": {
    title: "Learn Node.js - Full Tutorial for Beginners",
    url: "https://www.youtube.com/watch?v=RLtyhwFtXQA",
    channel: "freeCodeCamp.org",
    difficulty: "Beginner",
    duration: "2:48:44",
  },
  Git: {
    title: "Git and GitHub for Beginners - Crash Course",
    url: "https://www.youtube.com/watch?v=RGOj5yH7evk",
    channel: "freeCodeCamp.org",
    difficulty: "Beginner",
    duration: "1:08:30",
  },
  "REST APIs": {
    title: "APIs for Beginners - How to use an API (Full Course / Tutorial)",
    url: "https://www.youtube.com/watch?v=GZvSYJDk-us",
    channel: "freeCodeCamp.org",
    difficulty: "Beginner",
    duration: "2:19:33",
  },
  "Problem solving": {
    title: "Problem Solving for Beginners: Build Algorithms from Scratch with First Principles and JavaScript",
    url: "https://www.youtube.com/watch?v=xJjxQjZTryI",
    channel: "freeCodeCamp.org",
    difficulty: "Beginner",
    duration: "4:00:58",
  },
  Figma: {
    title: "Figma Course - Web Design Tutorial for Beginners",
    url: "https://www.youtube.com/watch?v=D56hs0Twfco",
    channel: "freeCodeCamp.org",
    difficulty: "Beginner",
    duration: "3:14:27",
  },
  "UI/UX": {
    title: "UI / UX Design Tutorial – Wireframe, Mockup & Design in Figma",
    url: "https://www.youtube.com/watch?v=c9Wg6Cb_YlU",
    channel: "freeCodeCamp.org",
    difficulty: "Beginner",
    duration: "1:26:21",
  },
  "User research": {
    title: "Great Design With User Research - Design a Mobile App Using Figma",
    url: "https://www.youtube.com/watch?v=YD0egXpd-Y0",
    channel: "freeCodeCamp.org",
    difficulty: "Beginner",
    duration: "3:40:22",
  },
  Wireframing: {
    title: "Figma Wireframe Tutorial For Beginners | How To Create Wireframes In Figma?",
    url: "https://www.youtube.com/watch?v=mHoux2jITnE",
    channel: "Simplilearn",
    difficulty: "Beginner",
    duration: "21:33",
  },
  Communication: {
    title: "Complete Communication Skills Course | Free Communication Skills Course | Simplilearn",
    url: "https://www.youtube.com/watch?v=A0BMyN3Eofk",
    channel: "Simplilearn",
    difficulty: "Beginner",
    duration: "53:24",
  },
  SQL: {
    title: "SQL Tutorial - Full Database Course for Beginners",
    url: "https://www.youtube.com/watch?v=HXV3zeQKqGY",
    channel: "freeCodeCamp.org",
    difficulty: "Beginner",
    duration: "4:20:39",
  },
  Python: {
    title: "Learn Python - Full Course for Beginners [Tutorial]",
    url: "https://www.youtube.com/watch?v=rfscVS0vtbw",
    channel: "freeCodeCamp.org",
    difficulty: "Beginner",
    duration: "4:26:52",
  },
  "Data analysis": {
    title: "Data Analysis with Python Course - Numpy, Pandas, Data Visualization",
    url: "https://www.youtube.com/watch?v=GPVsHOlRBBI",
    channel: "freeCodeCamp.org",
    difficulty: "Beginner",
    duration: "9:56:23",
  },
  Statistics: {
    title: "Statistics - A Full University Course on Data Science Basics",
    url: "https://www.youtube.com/watch?v=xxpc-HPKN28",
    channel: "freeCodeCamp.org",
    difficulty: "Beginner",
    duration: "8:15:04",
  },
  Excel: {
    title: "Microsoft Excel Tutorial for Beginners - Full Course",
    url: "https://www.youtube.com/watch?v=Vl0H-qTclOg",
    channel: "freeCodeCamp.org",
    difficulty: "Beginner",
    duration: "2:26:10",
  },
  Tableau: {
    title: "Learn Tableau in Under 2 hours | Dashboards, Relationships, Visualizations + Mini Project",
    url: "https://www.youtube.com/watch?v=j8FSP8XuFyk",
    channel: "Alex The Analyst",
    difficulty: "Beginner",
    duration: "1:30:10",
  },
  "Product strategy": {
    title: "Product Management 101: Everything You Need to Know (Full Course)",
    url: "https://www.youtube.com/watch?v=5nAeyqNuZYU",
    channel: "Explained Hub",
    difficulty: "Beginner",
    duration: "39:25",
  },
  Agile: {
    title: "Agile Full Course | Agile Tutorial for Beginners | Agile Methodology Explained",
    url: "https://www.youtube.com/watch?v=QvhPNI5WkD0",
    channel: "Simplilearn",
    difficulty: "Beginner",
    duration: "4:03:10",
  },
  SEO: {
    title: "Complete SEO Course for Beginners: Learn to Rank #1 in Google",
    url: "https://www.youtube.com/watch?v=xsVTqzratPs",
    channel: "Ahrefs",
    difficulty: "Beginner",
    duration: "1:57:03",
  },
  "Content marketing": {
    title: "Content Marketing Full Course | Content Marketing Tutorial For Beginners",
    url: "https://www.youtube.com/watch?v=osVm6UrwEYc",
    channel: "Simplilearn",
    difficulty: "Beginner",
    duration: "2:05:40",
  },
  Analytics: {
    title: "Google Analytics 4 Tutorial (2026)",
    url: "https://www.youtube.com/watch?v=YCCWXp408h0",
    channel: "Loves Data",
    difficulty: "Beginner",
    duration: "1:01:35",
  },
  Copywriting: {
    title: "Practical Copywriting Course for Beginners [FREE COURSE]",
    url: "https://www.youtube.com/watch?v=Pum2gV7N_9A",
    channel: "Mike Nardi",
    difficulty: "Beginner",
    duration: "37:30",
  },
};

function normalizeText(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/[^a-z0-9+#./]+/g, " ")
    .replace(/([a-z0-9])\.(?=\s|$)/g, "$1 ")
    .replace(/\s+/g, " ")
    .trim();
}

function extractSkills(text) {
  const normalized = ` ${normalizeText(text)} `;
  return skillCatalog
    .filter(({ aliases }) =>
      aliases.some((alias) => normalized.includes(` ${normalizeText(alias)} `)),
    )
    .map(({ name }) => name);
}

export function canonicalSkills(values = []) {
  const found = new Set();
  for (const value of values) {
    const match = extractSkills(value)[0];
    if (match) found.add(match);
  }
  return [...found];
}

export function analyzeResume(resumeText, profileSkills = []) {
  const detectedSkills = canonicalSkills([
    ...extractSkills(resumeText),
    ...profileSkills,
  ]);

  const roleMatches = careerRoles
    .map((role) => {
      const matchedSkills = role.skills.filter((skill) =>
        detectedSkills.includes(skill),
      );
      return {
        role: role.name,
        summary: role.summary,
        score: scoreMatch(role.skills, detectedSkills),
        matchedSkills,
        nextSkills: role.skills.filter((skill) => !detectedSkills.includes(skill)).slice(0, 3),
      };
    })
    .sort((left, right) => right.score - left.score);

  return {
    detectedSkills,
    strengths: detectedSkills.slice(0, 6),
    roleMatches,
    suggestions:
      detectedSkills.length === 0
        ? [
            "Add the tools, technologies, and methods you have actually used.",
            "Include a project or experience example that shows how you applied them.",
            "Paste the resume text again after adding those details.",
          ]
        : [
            "Add a specific project or work example for your strongest skills.",
            "Describe outcomes with accurate numbers when you have them.",
            "Use the suggested learning path to focus on the next role-specific skills.",
          ],
    method: "Keyword-based guidance from the information you provided; verify suggestions before acting on them.",
  };
}

export function scoreMatch(requiredSkills, studentSkills) {
  if (requiredSkills.length === 0) return 0;
  const matched = requiredSkills.filter((skill) => studentSkills.includes(skill));
  return Math.round((matched.length / requiredSkills.length) * 100);
}

export function getSkillGap(roleName, studentSkills) {
  const role = careerRoles.find((item) => item.name === roleName) || careerRoles[0];
  const matchedSkills = role.skills.filter((skill) => studentSkills.includes(skill));
  const missingSkills = role.skills.filter((skill) => !studentSkills.includes(skill));
  return {
    role: role.name,
    summary: role.summary,
    readiness: scoreMatch(role.skills, studentSkills),
    matchedSkills,
    missingSkills,
    prioritySkills: missingSkills.slice(0, 4),
  };
}

export function getLearningPath(roleName, studentSkills) {
  const role = careerRoles.find((item) => item.name === roleName) || careerRoles[0];
  const gap = getSkillGap(role.name, studentSkills);
  const modules = role.learning
    .filter(([skill]) => gap.missingSkills.includes(skill))
    .map(([skill, project], index) => ({
      id: `${role.name}-${skill}`.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
      skill,
      title: `Build confidence with ${skill}`,
      project,
      estimatedWeeks: index < 2 ? 2 : 3,
      status: index === 0 ? "next" : "up-next",
      resource: learningResources[skill],
    }));

  return {
    targetRole: role.name,
    readiness: gap.readiness,
    completedSkills: gap.matchedSkills,
    modules,
    milestone:
      modules.length > 0
        ? `Create a small portfolio project that demonstrates ${modules[0].skill}.`
        : "Choose a real-world project to deepen and demonstrate your current skills.",
  };
}

export function getCareerRoles() {
  return careerRoles;
}
