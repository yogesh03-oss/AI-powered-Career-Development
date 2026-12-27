import { randomUUID, timingSafeEqual } from "node:crypto";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import {
  createFirstAdmin,
  createStudent,
  findStudentByEmail,
  findStudentById,
  hasAdminAccount,
} from "../models/student.js";
import { HttpError, normalizeEmail, validEmail, validateName } from "../utils/http.js";
import { getSessionToken, SESSION_COOKIE, sessionCookieOptions, setSessionCookie } from "../utils/session.js";

export function createAuthApi({ db, jwtSecret, adminSetupKey }) {
  async function bootstrap(request, response, next) {
    if (!adminSetupKey) {
      return response.status(503).json({ error: "Administrator setup is not enabled." });
    }
    try {
      if (await hasAdminAccount(db)) {
        return response.status(409).json({ error: "An administrator account already exists." });
      }
    } catch (error) {
      return next(error);
    }

    const providedKey =
      typeof request.body?.setupKey === "string" ? request.body.setupKey : "";
    const expected = Buffer.from(adminSetupKey);
    const provided = Buffer.from(providedKey);
    if (
      provided.length !== expected.length ||
      !timingSafeEqual(
        provided.length === expected.length ? provided : Buffer.alloc(expected.length),
        expected,
      )
    ) {
      return response.status(403).json({ error: "Administrator setup key is incorrect." });
    }

    const name =
      typeof request.body?.name === "string" ? request.body.name.trim() : "";
    const email = normalizeEmail(request.body?.email);
    const password = request.body?.password;
    if (!validateName(name)) {
      return response.status(400).json({ error: "Enter a name between 2 and 100 characters." });
    }
    if (!validEmail(email)) {
      return response.status(400).json({ error: "Enter a valid email address." });
    }
    if (
      typeof password !== "string" ||
      password.length < 8 ||
      Buffer.byteLength(password, "utf8") > 72
    ) {
      return response.status(400).json({ error: "Your password must be 8–72 bytes long." });
    }

    try {
      const id = randomUUID();
      const passwordHash = await bcrypt.hash(password, 12);
      await createFirstAdmin(db, { id, name, email, passwordHash });
      const token = jwt.sign({}, jwtSecret, { subject: id, expiresIn: "7d" });
      setSessionCookie(response, token);
      return response.status(201).json({
        student: { id, name, email, role: "admin" },
        token,
      });
    } catch (error) {
      if (error.code === 11000) {
        return response.status(409).json({ error: "An account with this email already exists." });
      }
      if (error instanceof HttpError) {
        return response.status(error.status).json({ error: error.message });
      }
      return next(error);
    }
  }

  async function register(request, response, next) {
    const name =
      typeof request.body?.name === "string" ? request.body.name.trim() : "";
    const email = normalizeEmail(request.body?.email);
    const password = request.body?.password;

    if (!validateName(name)) {
      return response.status(400).json({ error: "Enter a name between 2 and 100 characters." });
    }
    if (!validEmail(email)) {
      return response.status(400).json({ error: "Enter a valid email address." });
    }
    if (
      typeof password !== "string" ||
      password.length < 8 ||
      Buffer.byteLength(password, "utf8") > 72
    ) {
      return response.status(400).json({ error: "Your password must be 8–72 bytes long." });
    }

    try {
      const id = randomUUID();
      const passwordHash = await bcrypt.hash(password, 12);
      await createStudent(db, { id, name, email, passwordHash });
      const token = jwt.sign({}, jwtSecret, { subject: id, expiresIn: "7d" });
      setSessionCookie(response, token);
      return response.status(201).json({
        student: { id, name, email, role: "student" },
        token,
      });
    } catch (error) {
      if (error.code === 11000) {
        return response.status(409).json({ error: "An account with this email already exists." });
      }
      return next(error);
    }
  }

  async function login(request, response, next) {
    const email = normalizeEmail(request.body?.email);
    const password = request.body?.password;

    if (!validEmail(email) || typeof password !== "string") {
      return response.status(400).json({ error: "Enter a valid email address and password." });
    }

    try {
      const student = await findStudentByEmail(db, email);
      const passwordMatches =
        student && (await bcrypt.compare(password, student.password_hash));
      if (!passwordMatches) {
        return response.status(401).json({ error: "Email or password is incorrect." });
      }

      const token = jwt.sign({}, jwtSecret, { subject: student.id, expiresIn: "7d" });
      setSessionCookie(response, token);
      return response.json({
        student: {
          id: student.id,
          name: student.name,
          email: student.email,
          role: student.role,
        },
        token,
      });
    } catch (error) {
      return next(error);
    }
  }

  function logout(_request, response) {
    response.clearCookie(SESSION_COOKIE, sessionCookieOptions());
    return response.status(204).end();
  }

  async function currentSession(request, response, next) {
    const token = getSessionToken(request);
    if (!token) {
      return response.status(401).json({ error: "Sign in to access your account." });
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
        return response.status(401).json({ error: "Your session is no longer valid." });
      }
      return response.json({ student });
    } catch (error) {
      return next(error);
    }
  }

  return { bootstrap, register, login, logout, currentSession };
}
