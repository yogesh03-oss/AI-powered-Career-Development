import fs from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import multer from "multer";
import { HttpError } from "../utils/http.js";

const MAX_RESUME_BYTES = 5 * 1024 * 1024;
const FILE_TYPES = {
  ".pdf": "application/pdf",
  ".doc": "application/msword",
  ".docx":
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
};

export function createResumeUpload(uploadDir) {
  fs.mkdirSync(uploadDir, { recursive: true });
  return multer({
    storage: multer.diskStorage({
      destination: uploadDir,
      filename: (_request, file, callback) => {
        const extension = path.extname(file.originalname).toLowerCase();
        callback(null, `${randomUUID()}${extension}`);
      },
    }),
    limits: { fileSize: MAX_RESUME_BYTES, files: 1 },
    fileFilter: (_request, file, callback) => {
      const extension = path.extname(file.originalname).toLowerCase();
      if (FILE_TYPES[extension] !== file.mimetype) {
        callback(new HttpError(400, "Upload a PDF, DOC, or DOCX resume."));
        return;
      }
      callback(null, true);
    },
  });
}

export function hasExpectedSignature(file) {
  const header = Buffer.alloc(8);
  const fd = fs.openSync(file.path, "r");
  let bytesRead;
  try {
    bytesRead = fs.readSync(fd, header, 0, header.length, 0);
  } finally {
    fs.closeSync(fd);
  }

  const extension = path.extname(file.originalname).toLowerCase();
  if (extension === ".pdf") {
    return bytesRead >= 5 && header.subarray(0, 5).toString("ascii") === "%PDF-";
  }
  if (extension === ".doc") {
    return header.subarray(0, 8).equals(Buffer.from("D0CF11E0A1B11AE1", "hex"));
  }
  return (
    extension === ".docx" &&
    bytesRead >= 4 &&
    header[0] === 0x50 &&
    header[1] === 0x4b &&
    header[2] === 0x03 &&
    header[3] === 0x04
  );
}

export function removeUploadedFile(file) {
  if (file?.path) fs.rmSync(file.path, { force: true });
}
