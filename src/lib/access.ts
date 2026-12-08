/** Name of the cookie that lets a browser past the team password. */
export const ACCESS_COOKIE = "scootover_access";

/** Token stored in the cookie: a SHA-256 of the password, so the password itself never sits in the browser. */
export async function accessToken(password: string) {
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`scootover:${password}`));
  return Array.from(new Uint8Array(bytes), (b) => b.toString(16).padStart(2, "0")).join("");
}

/** Only same-site paths, so the password page can't be used to bounce people elsewhere. */
export const safeNext = (next: string | null | undefined) =>
  next && next.startsWith("/") && !next.startsWith("//") && !next.startsWith("/\\") ? next : "/";
