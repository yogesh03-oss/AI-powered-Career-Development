export const SESSION_COOKIE = "careerly_session";

const SESSION_DURATION_MS = 7 * 24 * 60 * 60 * 1000;

export function sessionCookieOptions() {
  const isProduction = process.env.NODE_ENV === "production";
  return {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? "none" : "lax",
    path: "/api",
    maxAge: SESSION_DURATION_MS,
  };
}

export function setSessionCookie(response, token) {
  response.cookie(SESSION_COOKIE, token, sessionCookieOptions());
}

export function getSessionToken(request) {
  const cookieToken = request.cookies?.[SESSION_COOKIE];
  if (cookieToken) return cookieToken;

  const authHeader = request.get("authorization") || "";
  if (authHeader.startsWith("Bearer ")) {
    const bearerToken = authHeader.slice(7).trim();
    if (bearerToken) return bearerToken;
  }

  return null;
}
