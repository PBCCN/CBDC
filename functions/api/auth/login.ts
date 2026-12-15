import { Env, clientIp, json, randomToken, sha256, verifyPassword } from "../_shared";

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  let input: { email?: string; password?: string };
  try { input = await request.json(); } catch { return json({ error: "请求格式无效" }, 400); }
  const email = input.email?.trim().toLowerCase() ?? "";
  const user = await env.DB.prepare("SELECT id,email,password_hash,role,status,email_verified_at FROM users WHERE email=?").bind(email).first<{id:string;email:string;password_hash:string;role:string;status:string;email_verified_at:string|null}>();
  const ok = user ? await verifyPassword(input.password ?? "", user.password_hash) : false;
  const now = new Date().toISOString();
  await env.DB.prepare("INSERT INTO login_events (id,user_id,email,event_type,ip_address,user_agent,created_at) VALUES (?,?,?,?,?,?,?)").bind(crypto.randomUUID(), user?.id ?? null, email.slice(0,254), ok ? "login_success" : "login_failure", clientIp(request), request.headers.get("User-Agent")?.slice(0,500) ?? null, now).run();
  if (!user || !ok) return json({ error: "邮箱或密码不正确" }, 401);
  if (!user.email_verified_at) return json({ error: "请先验证邮箱" }, 403);
  if (user.status === "pending_review") return json({ error: "账户正在等待管理员审核" }, 403);
  if (user.status !== "active") return json({ error: "账户当前不可登录" }, 403);
  const token = randomToken();
  await env.DB.prepare("INSERT INTO sessions (token_hash,user_id,expires_at,created_at) VALUES (?,?,?,?)").bind(await sha256(token), user.id, new Date(Date.now()+7*86400000).toISOString(), now).run();
  return new Response(JSON.stringify({ user: { id:user.id,email:user.email,role:user.role } }), { headers: { "Content-Type":"application/json", "Cache-Control":"no-store", "Set-Cookie":`cbdc_session=${encodeURIComponent(token)}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=604800` } });
};
