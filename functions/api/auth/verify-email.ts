import { Env, json, sha256 } from "../_shared";

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  let input: { token?: string };
  try { input = await request.json(); } catch { return json({ error: "请求格式无效" }, 400); }
  if (!input.token || input.token.length > 256) return json({ error: "验证链接无效或已过期" }, 400);
  const tokenHash = await sha256(input.token);
  const row = await env.DB.prepare("SELECT user_id FROM verification_tokens WHERE token_hash=? AND expires_at>? ").bind(tokenHash, new Date().toISOString()).first<{ user_id: string }>();
  if (!row) return json({ error: "验证链接无效或已过期" }, 400);
  const now = new Date().toISOString();
  await env.DB.batch([
    env.DB.prepare("UPDATE users SET email_verified_at=?, status='pending_review', updated_at=? WHERE id=? AND status='pending_email'").bind(now, now, row.user_id),
    env.DB.prepare("DELETE FROM verification_tokens WHERE token_hash=?").bind(tokenHash),
  ]);
  return json({ message: "邮箱验证成功，账户已提交管理员审核。" });
};
