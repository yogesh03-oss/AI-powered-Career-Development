import { Router } from "express";

export function createStudentRoutes({ api, requireStudent }) {
  const router = Router();
  router.use(requireStudent);
  router.get("/overview", api.overview);
  router.get("/profile", api.profile);
  router.put("/profile", api.updateProfile);
  router.post("/resume-analysis", api.analyzeStudentResume);
  router.get("/resume-analysis", api.resumeAnalysis);
  router.get("/guidance", api.guidance);
  router.get("/skill-gap", api.skillGap);
  router.get("/jobs", api.jobs);
  router.get("/assessment", api.assessment);
  router.get("/learning-path", api.learningPath);
  router.get("/applications", api.applications);
  return router;
}
