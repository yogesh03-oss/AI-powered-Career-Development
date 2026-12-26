import jwt from "jsonwebtoken";
import { findStudentById } from "../models/student.js";
import { SESSION_COOKIE, sessionCookieOptions } from "../utils/session.js";

export function createAuthMiddleware({ db, jwtSecret }) {
  const requireStudent = (request, response, next) => {
    const token = request.cookies[SESSION_COOKIE];
    if (!token) {
      return response.status(401).json({ error: "Sign in to access this page." });
    }

    try {
      const payload = jwt.verify(token, jwtSecret);
      const student = findStudentById(db, payload.sub);
      if (!student) {
        response.clearCookie(SESSION_COOKIE, sessionCookieOptions());
        return response.status(401).json({ error: "Your session is no longer valid." });
      }
      request.student = student;
      return next();
    } catch {
      response.clearCookie(SESSION_COOKIE, sessionCookieOptions());
      return response.status(401).json({ error: "Your session has expired. Please log in again." });
    }
  };

  const requireAdmin = [
    requireStudent,
    (request, response, next) => {
      if (request.student.role !== "admin") {
        return response.status(403).json({ error: "Administrator access is required." });
      }
      return next();
    },
  ];

  function optionalStudent(request, db) {
    const token = request.cookies[SESSION_COOKIE];
    if (!token) return null;
    const payload = jwt.verify(token, jwtSecret);
    return findStudentById(db, payload.sub);
  }

  return { requireStudent, requireAdmin, optionalStudent };
}
