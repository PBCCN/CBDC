export interface Env {
  DB: D1Database;
  PUBLIC_SITE_URL: string;
  MAIL_API_URL?: string;
  MAIL_API_KEY?: string;
  MAIL_FROM?: string;
}

export function json(data: unknown, status = 200): Response {
  return Response.json(data, { status, headers: { "Cache-Control": "no-store" } });
}

export function randomToken(bytes = 32): string {
  const data = crypto.getRandomValues(new Uint8Array(bytes));
  return btoa(String.fromCharCode(...data)).replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "");
}

export async function sha256(value: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
}

export async function hashPassword(password: string, salt = randomToken(16)): Promise<string> {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: new TextEncoder().encode(salt), iterations: 310000 }, key, 256);
  return `pbkdf2$310000$${salt}$${btoa(String.fromCharCode(...new Uint8Array(bits)))}`;
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [kind, rounds, salt, expected] = stored.split("$");
  if (kind !== "pbkdf2" || !rounds || !salt || !expected) return false;
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: new TextEncoder().encode(salt), iterations: Number(rounds) }, key, 256);
  return btoa(String.fromCharCode(...new Uint8Array(bits))) === expected;
}

export async function sendMail(env: Env, to: string, subject: string, text: string): Promise<void> {
  if (!env.MAIL_API_URL || !env.MAIL_API_KEY || !env.MAIL_FROM) throw new Error("Email provider is not configured");
  const response = await fetch(env.MAIL_API_URL, {
    method: "POST",
    headers: { Authorization: `Bearer ${env.MAIL_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: env.MAIL_FROM, to, subject, text }),
  });
  if (!response.ok) throw new Error(`Email provider returned ${response.status}`);
}

export async function currentUser(request: Request, env: Env): Promise<{ id: string; email: string; role: string; status: string } | null> {
  const token = request.headers.get("Authorization")?.replace(/^Bearer\s+/i, "") ??
    request.headers.get("Cookie")?.match(/(?:^|;\s*)cbdc_session=([^;]+)/)?.[1];
  if (!token) return null;
  const row = await env.DB.prepare(`SELECT u.id, u.email, u.role, u.status FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token_hash=? AND s.expires_at>?`)
    .bind(await sha256(decodeURIComponent(token)), new Date().toISOString()).first<{ id: string; email: string; role: string; status: string }>();
  return row ?? null;
}

export function clientIp(request: Request): string | null {
  return request.headers.get("CF-Connecting-IP")?.slice(0, 64) ?? null;
}
