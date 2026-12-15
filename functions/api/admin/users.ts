import { Env, currentUser, json } from "../_shared";
export const onRequestGet: PagesFunction<Env> = async ({request,env}) => {
  const actor=await currentUser(request,env); if (!actor || actor.role!=="admin" || actor.status!=="active") return json({error:"未授权"},401);
  const status=new URL(request.url).searchParams.get("status");
  const query=status ? env.DB.prepare("SELECT id,email,display_name,role,status,email_verified_at,created_at,reviewed_at FROM users WHERE status=? ORDER BY created_at DESC LIMIT 200").bind(status) : env.DB.prepare("SELECT id,email,display_name,role,status,email_verified_at,created_at,reviewed_at FROM users ORDER BY created_at DESC LIMIT 200");
  return json({users:(await query.all()).results});
};
export const onRequestPatch: PagesFunction<Env> = async ({request,env}) => {
  const actor=await currentUser(request,env); if (!actor || actor.role!=="admin" || actor.status!=="active") return json({error:"未授权"},401);
  let input:{userId?:string;status?:string;role?:string;reviewNote?:string}; try {input=await request.json();} catch{return json({error:"请求格式无效"},400);}
  if(!input.userId) return json({error:"缺少用户 ID"},400);
  const sets:string[]=[], values:unknown[]=[];
  if(input.status){if(!["active","rejected","suspended","pending_review"].includes(input.status))return json({error:"状态无效"},400);sets.push("status=?","reviewed_by=?","reviewed_at=?");values.push(input.status,actor.id,new Date().toISOString());}
  if(input.role){if(!["user","editor","admin"].includes(input.role))return json({error:"角色无效"},400);sets.push("role=?");values.push(input.role);}
  if(input.reviewNote!==undefined){sets.push("review_note=?");values.push(input.reviewNote.slice(0,1000));}
  if(!sets.length)return json({error:"没有可更新字段"},400);
  sets.push("updated_at=?");values.push(new Date().toISOString());values.push(input.userId);
  const result=await env.DB.prepare(`UPDATE users SET ${sets.join(",")} WHERE id=?`).bind(...values).run();
  await env.DB.prepare("INSERT INTO admin_audit_log (id,actor_id,action,target_id,details,created_at) VALUES (?,?,?,?,?,?)").bind(crypto.randomUUID(),actor.id,"user_update",input.userId,JSON.stringify({status:input.status,role:input.role}),new Date().toISOString()).run();
  return json({updated:result.meta.changes>0});
};
