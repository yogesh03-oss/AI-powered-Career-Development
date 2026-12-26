import multer from "multer";

export function errorHandler(error, _request, response, _next) {
  if (error instanceof multer.MulterError) {
    const message =
      error.code === "LIMIT_FILE_SIZE"
        ? "Your resume must be 5 MB or smaller."
        : "Upload one valid resume file.";
    return response.status(400).json({ error: message });
  }

  const status = Number.isInteger(error.status) ? error.status : 500;
  if (status >= 500) {
    console.error("API request failed:", error);
  }
  return response.status(status).json({
    error: status >= 500 ? "The server couldn’t complete your request." : error.message,
  });
}
