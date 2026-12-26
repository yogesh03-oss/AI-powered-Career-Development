export async function apiRequest(url, options = {}) {
  let response;
  const apiBaseUrl = (import.meta.env.VITE_API_BASE_URL || "").replace(/\/$/, "");

  try {
    response = await fetch(`${apiBaseUrl}${url}`, {
      ...options,
      credentials: "include",
      headers: {
        ...(options.body instanceof FormData
          ? {}
          : { "Content-Type": "application/json" }),
        ...options.headers,
      },
    });
  } catch {
    throw new Error("Can’t reach the server right now. Please try again shortly.");
  }

  let result = null;
  if (response.status !== 204) {
    try {
      result = await response.json();
    } catch {
      throw new Error("The server returned an invalid response. Please try again.");
    }
  }

  if (!response.ok) {
    const error = new Error(result.error || "Your request couldn’t be completed.");
    error.status = response.status;
    throw error;
  }

  return result;
}
