const TOKEN_STORAGE_KEY = "careerly_session_token";

function getStoredToken() {
  try {
    return window.sessionStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

function setStoredToken(token) {
  try {
    if (token) {
      window.sessionStorage.setItem(TOKEN_STORAGE_KEY, token);
    } else {
      window.sessionStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors in restricted browsing contexts.
  }
}

export async function apiRequest(url, options = {}) {
  let response;
  const apiBaseUrl = (import.meta.env.VITE_API_BASE_URL || "").replace(/\/$/, "");
  const token = getStoredToken();

  try {
    response = await fetch(`${apiBaseUrl}${url}`, {
      ...options,
      credentials: "include",
      headers: {
        ...(options.body instanceof FormData
          ? {}
          : { "Content-Type": "application/json" }),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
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
    if (response.status === 401) {
      setStoredToken(null);
    }
    const error = new Error(result.error || "Your request couldn’t be completed.");
    error.status = response.status;
    throw error;
  }

  if (url === "/api/auth/logout") {
    setStoredToken(null);
  } else if (result?.token) {
    setStoredToken(result.token);
  }

  return result;
}
