import path from "node:path";
import {
  getAdminOverview,
} from "../models/admin.js";
import {
  deleteStudentAccount,
} from "../models/student.js";
import {
  deleteApplication as deleteApplicationRecord,
  updateApplicationStatus,
} from "../models/application.js";
import { removeUploadedFile } from "../middleware/resumeUpload.js";
import { APPLICATION_STATUSES } from "../utils/http.js";

export function createAdminApi({ db, uploadDir }) {
  function overview(request, response) {
    return response.json(getAdminOverview(db, request.student));
  }

  function deleteStudent(request, response) {
    const deleted = deleteStudentAccount(db, request.params.id);
    if (!deleted) {
      return response.status(404).json({ error: "Student account not found." });
    }
    return response.status(204).end();
  }

  function updateStatus(request, response) {
    const status = request.body?.status;
    if (!APPLICATION_STATUSES.has(status)) {
      return response.status(400).json({ error: "Choose a valid placement status." });
    }
    const updated = updateApplicationStatus(db, request.params.id, status);
    if (!updated) {
      return response.status(404).json({ error: "Application not found." });
    }
    return response.json({ id: request.params.id, status });
  }

  function deleteApplication(request, response) {
    const resumeFilename = deleteApplicationRecord(db, request.params.id);
    if (!resumeFilename) {
      return response.status(404).json({ error: "Application not found." });
    }

    const uploadDirectory = path.resolve(uploadDir);
    const resumePath = path.resolve(uploadDirectory, resumeFilename);
    if (path.dirname(resumePath) !== uploadDirectory) {
      throw new Error("Stored application resume path is invalid.");
    }
    removeUploadedFile({ path: resumePath });
    return response.status(204).end();
  }

  return { overview, deleteStudent, updateStatus, deleteApplication };
}
