import { Env, json } from "./_shared";
export const onRequestGet: PagesFunction<Env> = async ({env}) => {
  const now=new Date().toISOString();
  const result=await env.DB.prepare("SELECT id,title,body,published_at FROM announcements WHERE status='published' AND (starts_at IS NULL OR starts_at<=?) AND (ends_at IS NULL OR ends_at>?) ORDER BY published_at DESC LIMIT 20").bind(now,now).all();
  return json({announcements:result.results});
};
