import {createClient} from "@supabase/supabase-js";
const url=import.meta.env.VITE_SUPABASE_URL,key=import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
let client;
export function supabaseAuth(){
 if(!url||!key)throw Error("Supabase project configuration is required.");
 if(!client)client=createClient(url,key,{auth:{flowType:"pkce",detectSessionInUrl:true,persistSession:true,autoRefreshToken:true}});
 return client;
}
const errorMessages={invalid_credentials:"Email or password is incorrect.",email_not_confirmed:"Confirm your email before signing in.",user_already_exists:"An account already exists. Sign in instead.",weak_password:"Use a stronger password.",over_email_send_rate_limit:"Please wait before requesting another email.",provider_disabled:"Google sign-in has not been enabled for this project.",over_request_rate_limit:"Too many attempts. Try again later."};
function safe(error){const e=Error(errorMessages[error?.code]||"Authentication could not be completed. Try again.");e.code=error?.code;return e}
function identity(user){return user?{uid:user.id,email:user.email,displayName:user.user_metadata?.full_name||user.user_metadata?.name||"",emailVerified:Boolean(user.email_confirmed_at),onboarding:user.user_metadata?.onboarding||null}:null}
function returnUrl(){
 const url=new URL(location.origin);
 if(location.pathname==="/oauth/consent"){url.pathname=location.pathname;const id=new URL(location.href).searchParams.get("authorization_id");if(id)url.searchParams.set("authorization_id",id)}
 else url.searchParams.set("auth","return");
 return url.href;
}
export async function readyUser(){const {data,error}=await supabaseAuth().auth.getSession();if(error)throw safe(error);return identity(data.session?.user)}
export async function token(){const {data,error}=await supabaseAuth().auth.getSession();if(error)throw safe(error);return data.session?.access_token||null}
export async function emailAuth(email,password,name,create,onboarding){
 const auth=supabaseAuth().auth;
 const {data,error}=create?await auth.signUp({email,password,options:{data:{full_name:name,onboarding},emailRedirectTo:returnUrl()}}):await auth.signInWithPassword({email,password});
 if(error)throw safe(error);
 if(create&&!data.session){const e=Error("Check your inbox to confirm your email, then sign in to finish your profile.");e.code="CONFIRM_REQUIRED";throw e}
 return identity(data.user);
}
export async function googleAuth(){
 const response=await fetch(url+"/auth/v1/settings",{headers:{apikey:key},cache:"no-store"}).catch(()=>null);
 if(!response?.ok)throw Error("Unable to check Google sign-in. Try again.");
 const settings=await response.json();if(!settings.external?.google)throw Error("Google sign-in is awaiting provider configuration. Use email to continue.");
 const {error}=await supabaseAuth().auth.signInWithOAuth({provider:"google",options:{redirectTo:returnUrl(),queryParams:{prompt:"select_account"}}});if(error)throw safe(error);return null}
export async function endAuth(){const {error}=await supabaseAuth().auth.signOut({scope:"local"});if(error)throw safe(error)}
export async function requestVerification(){const user=await readyUser();if(!user)return;const {error}=await supabaseAuth().auth.resend({type:"signup",email:user.email,options:{emailRedirectTo:returnUrl()}});if(error)throw safe(error)}
export async function refreshVerification(){const {data,error}=await supabaseAuth().auth.getUser();if(error)throw safe(error);return Boolean(data.user?.email_confirmed_at)}
export async function resetPassword(email){const redirectTo=new URL("/auth/reset",location.origin).href;const {error}=await supabaseAuth().auth.resetPasswordForEmail(email,{redirectTo});if(error)throw safe(error)}
export async function updatePassword(password){const {error}=await supabaseAuth().auth.updateUser({password});if(error)throw safe(error)}
function validAuthorizationId(id){if(typeof id!=="string"||!/^[A-Za-z0-9_-]{16,256}$/.test(id))throw Error("Invalid authorization request.");return id}
export async function authorizationDetails(id){id=validAuthorizationId(id);const {data,error}=await supabaseAuth().auth.oauth.getAuthorizationDetails(id);if(error)throw safe(error);return data}
export async function decideAuthorization(id,approve){id=validAuthorizationId(id);const auth=supabaseAuth().auth.oauth;const {data,error}=approve?await auth.approveAuthorization(id,{skipBrowserRedirect:true}):await auth.denyAuthorization(id,{skipBrowserRedirect:true});if(error)throw safe(error);return data}
