import { Router } from "express";

export function createAuthRoutes({ api, authRateLimit }) {
  const router = Router();
  router.post("/admin/bootstrap", authRateLimit, api.bootstrap);
  router.post("/auth/register", authRateLimit, api.register);
  router.post("/auth/login", authRateLimit, api.login);
  router.post("/auth/logout", api.logout);
  router.get("/auth/me", api.currentSession);
  return router;
}
