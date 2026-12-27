import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import { createAdminApi } from "./api/admin.js";
import { createApplicationsApi } from "./api/applications.js";
import { createAuthApi } from "./api/auth.js";
import { createStudentApi } from "./api/student.js";
import { createAuthMiddleware } from "./middleware/auth.js";
import { errorHandler } from "./middleware/errorHandler.js";
import { createAuthRateLimit } from "./middleware/rateLimit.js";
import { createResumeUpload } from "./middleware/resumeUpload.js";
import { createAdminRoutes } from "./routes/admin.js";
import { createApplicationsRoutes } from "./routes/applications.js";
import { createAuthRoutes } from "./routes/auth.js";
import { createStudentRoutes } from "./routes/student.js";
import { HttpError } from "./utils/http.js";

export function createApp({
  db,
  uploadDir,
  jwtSecret,
  adminSetupKey = "",
  allowedOrigins = [],
}) {
  if (!db) throw new Error("A database connection is required.");
  if (!uploadDir) throw new Error("An upload directory is required.");
  if (typeof jwtSecret !== "string" || jwtSecret.length < 32) {
    throw new Error("JWT_SECRET must be at least 32 characters long.");
  }
  if (adminSetupKey && adminSetupKey.length < 32) {
    throw new Error("ADMIN_SETUP_KEY must be at least 32 characters long.");
  }

  const app = express();
  app.set("trust proxy", 1);
  const { requireStudent, requireAdmin, optionalStudent } =
    createAuthMiddleware({ db, jwtSecret });

  app.disable("x-powered-by");
  app.use(helmet());
  app.use(
    cors({
      credentials: true,
      origin(origin, callback) {
        if (!origin || allowedOrigins.includes(origin)) {
          callback(null, true);
          return;
        }
        callback(new HttpError(403, "This origin is not allowed."));
      },
    }),
  );
  app.use(express.json({ limit: "16kb" }));
  app.use(cookieParser());

  app.get("/api/health", (_request, response) => {
    response.json({ status: "ok" });
  });

  app.use(
    "/api",
    createAuthRoutes({
      api: createAuthApi({ db, jwtSecret, adminSetupKey }),
      authRateLimit: createAuthRateLimit(),
    }),
  );
  app.use(
    "/api/student",
    createStudentRoutes({
      api: createStudentApi({ db }),
      requireStudent,
    }),
  );
  app.use(
    "/api/admin",
    createAdminRoutes({
      api: createAdminApi({ db, uploadDir }),
      requireAdmin,
    }),
  );
  app.use(
    "/api/applications",
    createApplicationsRoutes({
      api: createApplicationsApi({ db, optionalStudent }),
      resumeUpload: createResumeUpload(uploadDir),
    }),
  );
  app.use(errorHandler);

  return app;
}
