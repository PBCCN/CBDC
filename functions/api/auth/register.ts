import { Env, hashPassword, json, randomToken, sendMail, sha256 } from "../_shared";

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  let input: { email?: string; password?: string; displayName?: string };
  try { input = await request.json(); } catch { return json({ error: "请求格式无效" }, 400); }
  const email = input.email?.trim().toLowerCase();
  const password = input.password ?? "";
  const displayName = input.displayName?.trim().slice(0, 80) ?? "";
  if (!email || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json({ error: "请输入有效邮箱" }, 400);
  if (password.length < 12 || password.length > 128) return json({ error: "密码长度需为 12 至 128 个字符" }, 400);
  const existing = await env.DB.prepare("SELECT id FROM users WHERE email=?").bind(email).first();
  if (existing) return json({ error: "该邮箱已注册或正在处理" }, 409);

  const id = crypto.randomUUID();
  const now = new Date().toISOString();
  const token = randomToken();
  await env.DB.prepare("INSERT INTO users (id,email,password_hash,display_name,status,created_at,updated_at) VALUES (?,?,?,?,?,?,?)")
    .bind(id, email, await hashPassword(password), displayName, "pending_email", now, now).run();
  await env.DB.prepare("INSERT INTO verification_tokens (token_hash,user_id,expires_at,created_at) VALUES (?,?,?,?)")
    .bind(await sha256(token), id, new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(), now).run();
  const link = `${env.PUBLIC_SITE_URL.replace(/\/$/, "")}/verify-email?token=${encodeURIComponent(token)}`;
  try { await sendMail(env, email, "验证您的 CBDC 账户邮箱", `请在 24 小时内打开此链接验证邮箱：\n${link}`); }
  catch (error) {
    console.error("Verification email delivery failed", error);
    return json({ error: "账户已创建，但验证邮件暂时发送失败，请联系管理员" }, 502);
  }
  return json({ message: "注册成功，请查收验证邮件。邮箱验证后，账户将进入管理员审核。" }, 201);
};
