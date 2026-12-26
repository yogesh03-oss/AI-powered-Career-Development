export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export function normalizeEmail(email) {
  return typeof email === "string" ? email.trim().toLowerCase() : "";
}

export function validateName(name) {
  return (
    typeof name === "string" &&
    name.trim().length >= 2 &&
    name.trim().length <= 100
  );
}

export function validEmail(email) {
  return email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function validText(value, maxLength) {
  return typeof value === "string" && value.trim().length <= maxLength;
}

export const ALLOWED_ROLES = new Set([
  "Software engineering",
  "Product design",
  "Data analytics",
  "Product management",
  "Marketing",
  "Something else",
]);

export const APPLICATION_STATUSES = new Set([
  "submitted",
  "reviewed",
  "shortlisted",
  "interview_scheduled",
  "placed",
  "declined",
]);
