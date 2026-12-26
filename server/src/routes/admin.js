import { Router } from "express";

export function createAdminRoutes({ api, requireAdmin }) {
  const router = Router();
  router.use(...requireAdmin);
  router.get("/overview", api.overview);
  router.delete("/students/:id", api.deleteStudent);
  router.delete("/applications/:id", api.deleteApplication);
  router.patch("/applications/:id", api.updateStatus);
  return router;
}
