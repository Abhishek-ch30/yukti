import {createClient} from "@supabase/supabase-js";
export function supabaseVerifier(){
 const url=process.env.YUKTI_SUPABASE_URL||process.env.VITE_SUPABASE_URL,key=process.env.YUKTI_SUPABASE_PUBLISHABLE_KEY||process.env.VITE_SUPABASE_PUBLISHABLE_KEY;
 if(!url||!key||!key.startsWith("sb_publishable_"))throw Error("Configure Supabase URL and publishable key.");
 const client=createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false},global:{fetch:(input,init)=>fetch(input,{...init,signal:AbortSignal.timeout(8000)})}});
 return async request=>{
  const header=request.headers.authorization;
  if(typeof header!=="string"||!header.startsWith("Bearer ")||header.length>8192)return null;
  try{
   const {data,error}=await client.auth.getUser(header.slice(7));
   const user=data?.user;
   if(error||!user?.id||!user.email)return null;
   return {uid:user.id,email:user.email.toLowerCase(),name:user.user_metadata?.full_name||"",emailVerified:Boolean(user.email_confirmed_at),provider:user.app_metadata?.provider||"unknown",emulator:false};
  }catch{return null}
 };
}
