import jwt from "jsonwebtoken";
import { findStudentById } from "../models/student.js";
import { getSessionToken, SESSION_COOKIE, sessionCookieOptions } from "../utils/session.js";

export function createAuthMiddleware({ db, jwtSecret }) {
  const requireStudent = async (request, response, next) => {
    const token = getSessionToken(request);
    if (!token) {
      return response.status(401).json({ error: "Sign in to access this page." });
    }

    let payload;
    try {
      payload = jwt.verify(token, jwtSecret);
    } catch {
      response.clearCookie(SESSION_COOKIE, sessionCookieOptions());
      return response.status(401).json({ error: "Your session has expired. Please log in again." });
    }

    try {
      const student = await findStudentById(db, payload.sub);
      if (!student) {
        response.clearCookie(SESSION_COOKIE, sessionCookieOptions());
        return response.status(401).json({ error: "Your session is no longer valid." });
      }
      request.student = student;
      return next();
    } catch (error) {
      return next(error);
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

  async function optionalStudent(request, db) {
    const token = getSessionToken(request);
    if (!token) return null;
    const payload = jwt.verify(token, jwtSecret);
    return findStudentById(db, payload.sub);
  }

  return { requireStudent, requireAdmin, optionalStudent };
}
