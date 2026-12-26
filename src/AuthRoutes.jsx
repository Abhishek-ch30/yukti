import React,{useEffect,useState} from "react";
import {authorizationDetails,decideAuthorization,updatePassword} from "./supabaseClient.js";
function safeRedirect(value){
 const url=new URL(value);
 if(url.protocol==="https:"||url.protocol==="http:"&&["localhost","127.0.0.1","[::1]"].includes(url.hostname)){location.assign(url.href);return}
 throw Error("The registered application redirect is not supported.");
}
export function ConsentPage({identity,onAuth}){
 const id=new URL(location.href).searchParams.get("authorization_id");
 const [details,setDetails]=useState(null),[error,setError]=useState(""),[busy,setBusy]=useState(false);
 useEffect(()=>{
  if(!identity||!id)return;let active=true;
  authorizationDetails(id).then(data=>{if(!active)return;if(data?.redirect_url)safeRedirect(data.redirect_url);else setDetails(data)}).catch(e=>{if(active)setError(e.message)});
  return ()=>{active=false};
 },[identity?.uid,id]);
 async function decide(approve){setBusy(true);setError("");try{const data=await decideAuthorization(id,approve);safeRedirect(data.redirect_url)}catch(e){setError(e.message);setBusy(false)}}
 const client=details?.client;
 return <main className="auth-route"><a href="/" className="brand">yukti</a><section className="card auth-route-card"><h1>Application authorization</h1>{!id?<p>No authorization request was provided. Return to Yukti to continue.</p>:!identity?<><p>Sign in to review the requesting application's access.</p><button className="button" onClick={onAuth}>Sign in</button></>:details?<><h2>{client?.name||client?.client_name||"Registered application"}</h2><p>This application is requesting access to your Yukti account.</p><dl><dt>Requested access</dt><dd>{Array.isArray(details.scopes)?details.scopes.join(", "):details.scope||"Account authorization"}</dd>{client?.uri&&<><dt>Application website</dt><dd>{client.uri}</dd></>}</dl><div className="consent-actions"><button disabled={busy} className="button" onClick={()=>decide(true)}>Allow access</button><button disabled={busy} className="textlink" onClick={()=>decide(false)}>Deny</button></div></>:!error?<p>Loading authorization request...</p>:null}{error&&<p className="error" role="alert">{error}</p>}</section></main>
}
export function ResetPage(){
 const [password,setPassword]=useState(""),[message,setMessage]=useState(""),[busy,setBusy]=useState(false);
 async function submit(e){e.preventDefault();setBusy(true);try{await updatePassword(password);setPassword("");location.replace("/#dashboard")}catch(error){setMessage(error.message);setBusy(false)}}
 return <main className="auth-route"><a href="/" className="brand">yukti</a><section className="card auth-route-card"><h1>Reset your password</h1><form onSubmit={submit}><div className="field"><label htmlFor="newPassword">New password</label><input id="newPassword" type="password" autoComplete="new-password" minLength={10} maxLength={128} value={password} onChange={e=>setPassword(e.target.value)} required/></div><button disabled={busy} className="button">Update password</button></form>{message&&<p role="alert" className="error">{message}</p>}</section></main>
}
