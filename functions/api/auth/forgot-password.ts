import { Env, json, randomToken, sendMail, sha256 } from "../_shared";
export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  let input: {email?:string}; try { input=await request.json(); } catch { return json({error:"请求格式无效"},400); }
  const email=input.email?.trim().toLowerCase() ?? "";
  const user=await env.DB.prepare("SELECT id FROM users WHERE email=? AND email_verified_at IS NOT NULL").bind(email).first<{id:string}>();
  if (user) {
    const token=randomToken(), now=new Date().toISOString();
    await env.DB.prepare("INSERT INTO password_reset_tokens (token_hash,user_id,expires_at,created_at) VALUES (?,?,?,?)").bind(await sha256(token),user.id,new Date(Date.now()+3600000).toISOString(),now).run();
    const link=`${env.PUBLIC_SITE_URL.replace(/\/$/,"")}/reset-password?token=${encodeURIComponent(token)}`;
    try { await sendMail(env,email,"重设 CBDC 账户密码",`请在一小时内打开此链接设置新密码：\n${link}`); } catch (e) { console.error("Password reset email failed",e); }
  }
  return json({message:"如果邮箱已注册且已验证，重设密码邮件将发送至该邮箱。"});
};
