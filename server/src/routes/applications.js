import { Router } from "express";

export function createApplicationsRoutes({ api, resumeUpload }) {
  const router = Router();
  router.post("/", resumeUpload.single("resume"), api.submit);
  return router;
}
