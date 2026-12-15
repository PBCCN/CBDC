import { Env, hashPassword, json, sha256 } from "../_shared";
export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  let input:{token?:string;password?:string}; try { input=await request.json(); } catch { return json({error:"请求格式无效"},400); }
  if (!input.token || input.token.length>256 || !input.password || input.password.length<12 || input.password.length>128) return json({error:"链接无效或密码长度不符合要求"},400);
  const tokenHash=await sha256(input.token), now=new Date().toISOString();
  const row=await env.DB.prepare("SELECT user_id FROM password_reset_tokens WHERE token_hash=? AND expires_at>? ").bind(tokenHash,now).first<{user_id:string}>();
  if (!row) return json({error:"重设链接无效或已过期"},400);
  await env.DB.batch([env.DB.prepare("UPDATE users SET password_hash=?,updated_at=? WHERE id=?").bind(await hashPassword(input.password),now,row.user_id),env.DB.prepare("DELETE FROM password_reset_tokens WHERE user_id=?").bind(row.user_id),env.DB.prepare("DELETE FROM sessions WHERE user_id=?").bind(row.user_id)]);
  return json({message:"密码已更新，请重新登录。"});
};
