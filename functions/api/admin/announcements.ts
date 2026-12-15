import { Env, currentUser, json } from "../_shared";
export const onRequestGet: PagesFunction<Env> = async ({request,env}) => {
 const a=await currentUser(request,env); if(!a||a.role!=="admin"||a.status!=="active")return json({error:"未授权"},401);
 return json({announcements:(await env.DB.prepare("SELECT * FROM announcements ORDER BY created_at DESC LIMIT 200").all()).results});
};
export const onRequestPost: PagesFunction<Env> = async ({request,env}) => {
 const a=await currentUser(request,env); if(!a||a.role!=="admin"||a.status!=="active")return json({error:"未授权"},401);
 let x:{id?:string;title?:string;body?:string;status?:string;startsAt?:string|null;endsAt?:string|null};try{x=await request.json();}catch{return json({error:"请求格式无效"},400);}
 if(!x.title?.trim()||!x.body?.trim()||x.title.length>200||x.body.length>20000)return json({error:"标题或正文无效"},400);
 const id=x.id||crypto.randomUUID(), status=x.status==="published"?"published":"draft", now=new Date().toISOString();
 await env.DB.prepare("INSERT INTO announcements (id,title,body,status,starts_at,ends_at,created_by,published_at,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET title=excluded.title,body=excluded.body,status=excluded.status,starts_at=excluded.starts_at,ends_at=excluded.ends_at,published_at=excluded.published_at,updated_at=excluded.updated_at")
 .bind(id,x.title.trim(),x.body.trim(),status,x.startsAt||null,x.endsAt||null,a.id,status==="published"?now:null,now,now).run();
 await env.DB.prepare("INSERT INTO admin_audit_log (id,actor_id,action,target_id,created_at) VALUES (?,?,?,?,?)").bind(crypto.randomUUID(),a.id,"announcement_save",id,now).run();
 return json({id,status});
};
