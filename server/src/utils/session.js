export const SESSION_COOKIE = "careerly_session";

const SESSION_DURATION_MS = 7 * 24 * 60 * 60 * 1000;

export function sessionCookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/api",
    maxAge: SESSION_DURATION_MS,
  };
}

export function setSessionCookie(response, token) {
  response.cookie(SESSION_COOKIE, token, sessionCookieOptions());
}
