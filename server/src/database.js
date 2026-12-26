import { MongoClient } from "mongodb";

const sampleJobs = [
  {
    id: "sample-job-software-1",
    company: "Northstar Labs",
    title: "Junior Software Engineer",
    role: "Software engineering",
    location: "Remote",
    employmentType: "Full-time",
    description: "Build and improve thoughtful web products with a supportive engineering team.",
    skills: ["JavaScript", "React", "Node.js", "Git", "REST APIs"],
  },
  {
    id: "sample-job-software-2",
    company: "Juniper Works",
    title: "Frontend Developer",
    role: "Software engineering",
    location: "Hybrid",
    employmentType: "Early career",
    description: "Help turn accessible interface ideas into responsive product experiences.",
    skills: ["JavaScript", "React", "HTML", "CSS", "Git"],
  },
  {
    id: "sample-job-data-1",
    company: "Common Ground Data",
    title: "Associate Data Analyst",
    role: "Data analytics",
    location: "Remote",
    employmentType: "Full-time",
    description: "Help teams find clear, useful signals in their product data.",
    skills: ["SQL", "Python", "Data analysis", "Statistics", "Excel"],
  },
  {
    id: "sample-job-data-2",
    company: "Fieldnote Research",
    title: "Junior Business Analyst",
    role: "Data analytics",
    location: "On-site",
    employmentType: "Early career",
    description: "Turn research and reporting into practical business recommendations.",
    skills: ["SQL", "Excel", "Data analysis", "Communication", "Tableau"],
  },
  {
    id: "sample-job-design-1",
    company: "Softlight Studio",
    title: "Associate Product Designer",
    role: "Product design",
    location: "Remote",
    employmentType: "Full-time",
    description: "Shape simple, accessible product experiences from discovery to delivery.",
    skills: ["Figma", "UI/UX", "User research", "Wireframing", "Communication"],
  },
  {
    id: "sample-job-design-2",
    company: "Little North",
    title: "UX Design Intern",
    role: "Product design",
    location: "Hybrid",
    employmentType: "Internship",
    description: "Explore user needs and help a small team prototype new ideas.",
    skills: ["Figma", "User research", "Wireframing", "UI/UX"],
  },
  {
    id: "sample-job-product-1",
    company: "Daymark",
    title: "Associate Product Coordinator",
    role: "Product management",
    location: "Hybrid",
    employmentType: "Early career",
    description: "Coordinate product discovery, planning, and cross-functional delivery.",
    skills: ["Product strategy", "Agile", "Communication", "Data analysis", "User research"],
  },
  {
    id: "sample-job-marketing-1",
    company: "Paper Kite",
    title: "Digital Marketing Associate",
    role: "Marketing",
    location: "Remote",
    employmentType: "Full-time",
    description: "Create campaigns and learn how content connects with the right audience.",
    skills: ["SEO", "Content marketing", "Analytics", "Communication", "Copywriting"],
  },
];

export async function createDatabase(
  uri,
  databaseName = "careerly_ai",
) {
  const client = new MongoClient(uri, { serverSelectionTimeoutMS: 10000 });
  await client.connect();
  const db = client.db(databaseName);

  try {
    await Promise.all([
      db.collection("students").createIndex({ id: 1 }, { unique: true }),
      db.collection("students").createIndex({ email: 1 }, { unique: true }),
      db.collection("students").createIndex(
        { role: 1 },
        {
          unique: true,
          partialFilterExpression: { role: "admin" },
          name: "one_admin_account",
        },
      ),
      db.collection("student_profiles").createIndex(
        { student_id: 1 },
        { unique: true },
      ),
      db.collection("resume_analyses").createIndex(
        { id: 1 },
        { unique: true },
      ),
      db.collection("resume_analyses").createIndex({
        student_id: 1,
        created_at: -1,
      }),
      db.collection("jobs").createIndex({ id: 1 }, { unique: true }),
      db.collection("jobs").createIndex({ is_active: 1, role: 1 }),
      db.collection("applications").createIndex({ id: 1 }, { unique: true }),
      db.collection("applications").createIndex({
        student_id: 1,
        created_at: -1,
      }),
      db.collection("applications").createIndex({
        status: 1,
        created_at: -1,
      }),
    ]);

    await db.collection("jobs").bulkWrite(
      sampleJobs.map((job) => ({
        updateOne: {
          filter: { id: job.id },
          update: {
            $setOnInsert: {
              id: job.id,
              company: job.company,
              title: job.title,
              role: job.role,
              location: job.location,
              employment_type: job.employmentType,
              description: job.description,
              required_skills_json: JSON.stringify(job.skills),
              is_active: 1,
              created_at: new Date().toISOString().slice(0, 19).replace("T", " "),
            },
          },
          upsert: true,
        },
      })),
    );

    return { client, db };
  } catch (error) {
    await client.close();
    throw error;
  }
}
