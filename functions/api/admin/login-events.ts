import { Env, currentUser, json } from "../_shared";
export const onRequestGet: PagesFunction<Env> = async ({request,env}) => {
  const actor=await currentUser(request,env); if(!actor||actor.role!=="admin"||actor.status!=="active")return json({error:"未授权"},401);
  const userId=new URL(request.url).searchParams.get("userId");
  const query=userId?env.DB.prepare("SELECT id,user_id,email,event_type,ip_address,user_agent,created_at FROM login_events WHERE user_id=? ORDER BY created_at DESC LIMIT 200").bind(userId):env.DB.prepare("SELECT id,user_id,email,event_type,ip_address,user_agent,created_at FROM login_events ORDER BY created_at DESC LIMIT 200");
  return json({events:(await query.all()).results});
};
