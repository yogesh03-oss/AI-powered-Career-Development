export function readJsonArray(value) {
  const parsed = JSON.parse(value || "[]");
  return Array.isArray(parsed) ? parsed : [];
}
