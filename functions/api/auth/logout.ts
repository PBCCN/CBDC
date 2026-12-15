import { Env, sha256 } from "../_shared";
export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  const token = request.headers.get("Cookie")?.match(/(?:^|;\s*)cbdc_session=([^;]+)/)?.[1];
  if (token) await env.DB.prepare("DELETE FROM sessions WHERE token_hash=?").bind(await sha256(decodeURIComponent(token))).run();
  return new Response(JSON.stringify({ message:"已退出" }), { status:200, headers:{"Content-Type":"application/json","Set-Cookie":"cbdc_session=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0","Cache-Control":"no-store"} });
};
