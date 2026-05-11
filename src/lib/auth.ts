// Shared auth constants and utilities.
// No "use server" — this file is imported by both middleware (Edge) and server actions (Node).
// Uses the Web Crypto API (crypto.subtle) which is available in both runtimes.

export const COOKIE_NAME = "admin_session";
export const COOKIE_MAX_AGE = 60 * 60 * 8; // 8 hours

export async function hashPassword(password: string): Promise<string> {
  const data = new TextEncoder().encode(password);
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}
