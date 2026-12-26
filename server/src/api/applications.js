import { randomUUID } from "node:crypto";
import path from "node:path";
import jwt from "jsonwebtoken";
import {
  createApplication,
  getActiveJobById,
} from "../models/application.js";
import {
  hasExpectedSignature,
  removeUploadedFile,
} from "../middleware/resumeUpload.js";
import { ALLOWED_ROLES, normalizeEmail, validEmail, validateName } from "../utils/http.js";
import { SESSION_COOKIE, sessionCookieOptions } from "../utils/session.js";

export function createApplicationsApi({ db, optionalStudent }) {
  async function submit(request, response, next) {
    const file = request.file;
    const name =
      typeof request.body?.name === "string" ? request.body.name.trim() : "";
    const email = normalizeEmail(request.body?.email);
    const role = request.body?.role;

    if (!validateName(name)) {
      removeUploadedFile(file);
      return response.status(400).json({ error: "Enter a name between 2 and 100 characters." });
    }
    if (!validEmail(email)) {
      removeUploadedFile(file);
      return response.status(400).json({ error: "Enter a valid email address." });
    }
    if (!ALLOWED_ROLES.has(role)) {
      removeUploadedFile(file);
      return response.status(400).json({ error: "Choose one of the available career directions." });
    }
    if (!file) {
      return response.status(400).json({ error: "Upload a PDF, DOC, or DOCX resume." });
    }
    if (!hasExpectedSignature(file)) {
      removeUploadedFile(file);
      return response.status(400).json({ error: "The uploaded file does not match its file type." });
    }

    try {
      let student = null;
      try {
        student = await optionalStudent(request, db);
        if (request.cookies[SESSION_COOKIE] && !student) {
          removeUploadedFile(file);
          response.clearCookie(SESSION_COOKIE, sessionCookieOptions());
          return response.status(401).json({ error: "Your session is no longer valid." });
        }
      } catch (error) {
        if (!(error instanceof jwt.JsonWebTokenError)) throw error;
        removeUploadedFile(file);
        response.clearCookie(SESSION_COOKIE, sessionCookieOptions());
        return response.status(401).json({ error: "Your session has expired. Please log in again." });
      }
      if (student && student.email !== email) {
        removeUploadedFile(file);
        return response.status(400).json({
          error: "Use the email address associated with your signed-in account.",
        });
      }

      const jobId =
        typeof request.body?.jobId === "string" && request.body.jobId
          ? request.body.jobId
          : null;
      if (jobId) {
        const job = await getActiveJobById(db, jobId);
        if (!job || job.role !== role) {
          removeUploadedFile(file);
          return response.status(400).json({ error: "That opportunity is no longer available." });
        }
      }

      const id = randomUUID();
      const originalName = path
        .basename(file.originalname)
        .replace(/[\u0000-\u001f\u007f]/g, "")
        .slice(0, 255);
      await createApplication(db, {
        id,
        name: student?.name || name,
        email,
        role,
        resumeFilename: file.filename,
        originalName,
        studentId: student?.id || null,
        jobId,
      });
      return response.status(201).json({
        application: { id, name, email, role, jobId, status: "submitted" },
      });
    } catch (error) {
      removeUploadedFile(file);
      return next(error);
    }
  }

  return { submit };
}
