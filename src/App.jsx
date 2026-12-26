import {branchOptions,targetRoles} from "./branches.js";
import React,{useEffect,useRef,useState} from "react";
import {flushSync} from "react-dom";
import Landing from "./Landing.jsx";
import Workspace from "./Workspace.jsx";
import {ConsentPage,ResetPage} from "./AuthRoutes.jsx";
import {CatalogContext} from "./CatalogContext.js";
import {isWorkspace} from "./session.js";
import {getCatalog,getWorkspaceCatalog,getSession,createProfile,patchSettings,sendAttempt,sendReading,flushOnPageHide,clearApiIdentity} from "./api.js";
import {readyUser,emailAuth,googleAuth,endAuth,requestVerification,refreshVerification,resetPassword} from "./supabaseClient.js";

const getRoute=()=>location.hash.slice(1)||"home";
const editable=["duration","dailyMinutes","planStart","theme","resume","codeDrafts","driveTasks"];
function navigate(id){if(location.hash!=="#"+id)location.hash=id}
function AuthDialog({mode,period,identity,onClose,onMode,onAuth,onComplete}){
 const dialog=useRef(null),year=new Date().getFullYear();
 const blankForm=()=>({name:"",email:"",password:"",college:"",branch:"",graduationYear:"",targetRole:"",duration:period,dailyMinutes:"",startDate:""});
 const [form,setForm]=useState(blankForm);
 const [error,setError]=useState(""),[message,setMessage]=useState(""),[busy,setBusy]=useState(false);
 const create=mode==="create",complete=mode==="complete",details=create||complete;
 function field(key,value){setForm(prev=>({...prev,[key]:value}))}
 useEffect(()=>{
  const el=dialog.current;
  if(mode&&!el.open){el.showModal();field("duration",period)}
  else if(!mode&&el.open)el.close();
 },[mode,period]);
 useEffect(()=>{
  setError("");setMessage("");
  if(!mode){setForm(blankForm());return}
  if(complete&&identity){
   const previous=identity.onboarding||{};setForm({...blankForm(),college:previous.college||"",branch:previous.branch||"",graduationYear:previous.graduationYear||"",targetRole:previous.targetRole||"",duration:previous.duration||period,dailyMinutes:previous.dailyMinutes||"",startDate:previous.startDate||"",name:identity.displayName||"",email:identity.email||""});
  }else field("password","");
 },[mode,identity]);
 async function existing(user){
  try{const next=await getSession();if(!next)throw Error("Sign in to continue.");await onAuth(next)}
  catch(e){if(e.code==="PROFILE_REQUIRED")onComplete(user);else throw e}
 }
 async function submit(e){
  e.preventDefault();if(busy)return;setBusy(true);setError("");
  try{
   if(create)await emailAuth(form.email.trim().toLowerCase(),form.password,form.name.trim(),true,{college:form.college,branch:form.branch,graduationYear:form.graduationYear,targetRole:form.targetRole,duration:form.duration,dailyMinutes:form.dailyMinutes,startDate:form.startDate});
   else if(!complete){const user=await emailAuth(form.email.trim().toLowerCase(),form.password,"",false);await existing(user);return}
   const {password,email,startDate,...profile}=form;
   const next=await createProfile({...profile,graduationYear:Number(profile.graduationYear),duration:Number(profile.duration),dailyMinutes:Number(profile.dailyMinutes),planStart:+new Date(startDate+"T00:00:00")});
   field("password","");await onAuth(next);
  }catch(e){if(e.code==="CONFIRM_REQUIRED"){setMessage(e.message);field("password","");return}setError(e.message);if(create){const user=await readyUser().catch(()=>null);if(user)onComplete(user)}}finally{setBusy(false)}
 }
 async function reset(){
  if(busy)return;setError("");setMessage("");if(!form.email.trim()||!document.getElementById("authEmail").checkValidity()){setError("Enter a valid email first.");return}
  setBusy(true);try{await resetPassword(form.email.trim());setMessage("If the address is registered, a reset link has been sent.")}catch(e){setError(e.message)}finally{setBusy(false)}
 }
 async function google(){
  if(busy)return;setBusy(true);setError("");
  try{await googleAuth()}catch(e){setError(e.message)}finally{setBusy(false)}
 }
 return <dialog id="authDialog" className={details?"auth-expanded":""} ref={dialog} onCancel={e=>{if(busy||complete)e.preventDefault();else onClose()}}>
  <button className="dialog-close" id="closeAuth" aria-label="Close" onClick={onClose} disabled={busy||complete}>×</button>
  <h2 id="authTitle">{complete?"Complete your student profile":create?"Create your account":"Sign in"}</h2>
  <p>{details?"Tell us about your placement goals and available preparation time.":"Continue your preparation from your account."}</p>
  {!complete&&<><button id="googleSignIn" className="google-signin" type="button" onClick={google} disabled={busy}><span aria-hidden="true" className="google-mark">G</span>Continue with Google</button><div className="auth-divider"><span>or use email</span></div></>}
  <form id="authForm" onSubmit={submit}>
   <div className="field" id="nameField" hidden={!details}><label htmlFor="authName">Full name</label><input id="authName" autoComplete="name" minLength={2} maxLength={60} required={details} value={form.name} onChange={e=>field("name",e.target.value)}/></div>
   <div className="field"><label htmlFor="authEmail">Email</label><input id="authEmail" type="email" maxLength={120} autoComplete="email" required readOnly={complete} value={form.email} onChange={e=>field("email",e.target.value)}/></div>
   {!complete&&<div className="field"><label htmlFor="authPassword">Password</label><input id="authPassword" type="password" autoComplete={create?"new-password":"current-password"} minLength={create?10:6} maxLength={128} required value={form.password} onChange={e=>field("password",e.target.value)}/>{create&&<small>Use at least 10 characters.</small>}</div>}
   {details&&<div className="auth-fields">
    <div className="field"><label htmlFor="authCollege">College</label><input id="authCollege" required minLength={2} maxLength={120} value={form.college} onChange={e=>field("college",e.target.value)}/></div>
    <div className="field"><label htmlFor="authBranch">Branch / programme</label><input id="authBranch" list="engineering-branches" required minLength={2} maxLength={100} value={form.branch} onChange={e=>field("branch",e.target.value)} placeholder="Choose or enter your branch"/><datalist id="engineering-branches">{branchOptions.map(b=><option key={b} value={b}/>)}</datalist></div>
    <div className="field"><label htmlFor="authYear">Graduation year</label><select id="authYear" required value={form.graduationYear} onChange={e=>field("graduationYear",e.target.value)}><option value="">Select year</option>{Array.from({length:10},(_,i)=>year-2+i).map(n=><option key={n}>{n}</option>)}</select></div>
    <div className="field"><label htmlFor="authRole">Target job role</label><select id="authRole" required value={form.targetRole} onChange={e=>field("targetRole",e.target.value)}><option value="">Select target role</option>{targetRoles.map(v=><option key={v}>{v}</option>)}</select></div>
    <div className="field"><label htmlFor="authDuration">Preparation timeline</label><select id="authDuration" required value={form.duration} onChange={e=>field("duration",e.target.value)}>{[12,6,3,1].map(n=><option key={n} value={n}>{n===1?"30 days":n+" months"}</option>)}</select></div>
    <div className="field"><label htmlFor="authMinutes">Daily study time</label><select id="authMinutes" required value={form.dailyMinutes} onChange={e=>field("dailyMinutes",e.target.value)}><option value="">Select daily minutes</option>{[30,45,60,90,120,180].map(n=><option key={n} value={n}>{n} minutes</option>)}</select></div>
    <div className="field"><label htmlFor="authStart">Start date</label><input type="date" id="authStart" required value={form.startDate} onChange={e=>field("startDate",e.target.value)}/></div>
   </div>}
   <button className="button" id="authSubmit" disabled={busy}>{busy?"Please wait…":complete?"Save profile and continue":create?"Create account":"Sign in"}</button>
   <p id="authError" className="error" role="alert">{error}</p>{message&&<p role="status" className="auth-message">{message}</p>}
  </form>
  {!details&&<button className="textlink" disabled={busy} type="button" onClick={reset}>Forgot password? Send reset link</button>}
  {!complete&&<button id="switchAuth" className="textlink" disabled={busy} onClick={()=>onMode(create?"signin":"create")}>{create?"Already have an account? Sign in":"New here? Create an account"}</button>}
  {complete&&<button className="textlink" disabled={busy} onClick={onClose}>Sign out instead</button>}
 </dialog>;
}
export default function App(){
 const [route,setRoute]=useState(getRoute),[session,setSession]=useState(null),[authMode,setAuthMode]=useState(null),[period,setPeriod]=useState(6);
 const [catalog,setCatalog]=useState(null),[bootError,setBootError]=useState(""),[notice,setNotice]=useState(""),[identity,setIdentity]=useState(null);
 const toastTimer=useRef(),activeTransition=useRef(null),routeRef=useRef(route),sessionRef=useRef(null);
 const pending=useRef({}),saveTimer=useRef(null),saving=useRef(null),publicCatalog=useRef(null);
 routeRef.current=route;
 function replaceSession(next){sessionRef.current=next;setSession(next)}
 function toast(message){clearTimeout(toastTimer.current);setNotice(message);toastTimer.current=setTimeout(()=>setNotice(""),2600)}
 async function boot(){
  setBootError("");
  try{
   const [data,user]=await Promise.all([getCatalog(),readyUser()]);setIdentity(user);publicCatalog.current=data;let activeCatalog=data;
   if(user){try{const next=await getSession();if(next){activeCatalog=await getWorkspaceCatalog();replaceSession(next)}else{await endAuth().catch(()=>{});setIdentity(null)}}catch(e){if(e.code==="PROFILE_REQUIRED"){setAuthMode("complete")}else throw e}}
   setCatalog(activeCatalog);
   if(user&&sessionRef.current&&location.pathname!=="/oauth/consent"&&location.pathname!=="/auth/reset"&&(!isWorkspace(routeRef.current)||new URLSearchParams(location.search).has("auth"))){history.replaceState(null,"","/#dashboard");setRoute("dashboard")}
  }
  catch(error){setBootError(error.message)}
 }
 useEffect(()=>{boot();return()=>{clearTimeout(toastTimer.current);clearTimeout(saveTimer.current);activeTransition.current?.skipTransition()}},[]);
 async function reloadCatalog(){const account=sessionRef.current?.profile.id;try{const data=await (account?getWorkspaceCatalog():getCatalog());if(sessionRef.current?.profile.id!==account)return;setCatalog(data);toast("Learning library refreshed.")}catch(e){toast(e.message)}}
 function transitionTo(commit,kind){
  if(activeTransition.current)activeTransition.current.skipTransition();
  if(kind==="workspace"||!document.startViewTransition||matchMedia("(prefers-reduced-motion: reduce)").matches){commit();return}
  document.documentElement.dataset.navigation=kind;
  const transition=document.startViewTransition(()=>flushSync(commit));
  activeTransition.current=transition;
  transition.finished.catch(()=>{}).finally(()=>{if(activeTransition.current===transition){activeTransition.current=null;delete document.documentElement.dataset.navigation}});
 }
 useEffect(()=>{
  function changed(){
   const next=getRoute(),previous=routeRef.current;
   const shell=isWorkspace(next)!==isWorkspace(previous);
   if(isWorkspace(next)&&!sessionRef.current){setRoute(next);return}
   if(isWorkspace(next)||isWorkspace(previous))transitionTo(()=>setRoute(next),shell?"shell":"workspace");else setRoute(next);
  }
  addEventListener("hashchange",changed);return()=>removeEventListener("hashchange",changed);
 },[]);
 useEffect(()=>{
  if(!catalog)return;
  if(isWorkspace(route)&&!session){history.replaceState(null,"","#home");setRoute("home");setAuthMode(identity?"complete":"signin");return}
  if(isWorkspace(route)){window.scrollTo({top:0,behavior:"instant"});document.querySelector("#workspace main")?.scrollTo({top:0,behavior:"instant"})}
  else if(route==="home")window.scrollTo({top:0,behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth"});
  else requestAnimationFrame(()=>document.getElementById(route)?.scrollIntoView({block:"start"}));
 },[route,session?.profile.id,catalog]);
 useEffect(()=>{document.body.classList.toggle("dark",Boolean(session&&isWorkspace(route)&&session.state.theme==="dark"))},[route,session?.state.theme]);

 async function flushSettings(){
  clearTimeout(saveTimer.current);
  if(saving.current){await saving.current;if(saving.current)return;return flushSettings()}
  const data=pending.current;
  if(!Object.keys(data).length||!sessionRef.current)return true;
  pending.current={};const userId=sessionRef.current.profile.id;
  const task=(async()=>{
   try{await patchSettings(data);return true}
   catch(error){if(sessionRef.current?.profile.id===userId)pending.current={...data,...pending.current};toast("Changes couldn't be saved. "+error.message);return false}
  })();
  saving.current=task;
  const result=await task;if(saving.current===task)saving.current=null;
  if(result&&Object.keys(pending.current).length)return flushSettings();
  return result;
 }
 async function savePlan(settings){
  if(!sessionRef.current)throw Error("Sign in to continue.");
  const account=sessionRef.current.profile.id;
  if(!await flushSettings())throw Error("Pending changes could not be saved.");
  const result=await patchSettings(settings);
  if(sessionRef.current?.profile.id===account)replaceSession({...sessionRef.current,profile:{...sessionRef.current.profile,branch:result.state.branch},state:result.state,plan:result.plan});
  return result.plan;
 }
 function update(recipe){
  const current=sessionRef.current;if(!current)return;
  const state=structuredClone(current.state);recipe(state);
  const patch={};
  for(const key of editable)if(JSON.stringify(state[key])!==JSON.stringify(current.state[key]))patch[key]=state[key];
  if(!Object.keys(patch).length)return;
  pending.current={...pending.current,...patch};
  replaceSession({...current,state});clearTimeout(saveTimer.current);saveTimer.current=setTimeout(flushSettings,120);
 }
 useEffect(()=>{
  const onBlur=()=>{if(Object.keys(pending.current).length)flushSettings()};
  const onPageHide=()=>{
   if(Object.keys(pending.current).length){
    flushOnPageHide(pending.current);
   }
  };
  addEventListener("focusout",onBlur);addEventListener("pagehide",onPageHide);
  return()=>{removeEventListener("focusout",onBlur);removeEventListener("pagehide",onPageHide)};
 },[]);
 async function submitAttempt(questionId,selected){
  const id=crypto.randomUUID(),account=sessionRef.current?.profile.id;
  let result;try{result=await sendAttempt(questionId,selected,id)}catch(e){if(e.status===0)result=await sendAttempt(questionId,selected,id);else throw e}
  const current=sessionRef.current;
  if(current?.profile.id===account)replaceSession({...current,state:{...current.state,...result.learning},plan:result.plan});
  return result;
 }
 function openAuth(mode){if(sessionRef.current){navigate("dashboard");return}setAuthMode(mode)}
 async function accept(next){const data=await getWorkspaceCatalog();pending.current={};setCatalog(data);replaceSession(next);setAuthMode(null);readyUser().then(setIdentity).catch(()=>{});if(location.pathname!=="/oauth/consent"){if(new URLSearchParams(location.search).has("auth"))history.replaceState(null,"","/");navigate("dashboard")}}
 function complete(user){setIdentity(user);setAuthMode("complete")}
 async function closeAuth(){if(authMode==="complete"){try{await endAuth();clearApiIdentity();setIdentity(null)}catch(e){toast(e.message);return}}setAuthMode(null)}
 async function logout(){
  const saved=await flushSettings();if(!saved)return;
  try{await endAuth();clearApiIdentity();pending.current={};history.replaceState(null,"","#home");transitionTo(()=>{replaceSession(null);setIdentity(null);setCatalog(publicCatalog.current);setRoute("home")},"shell")}
  catch(e){toast(e.message)}
 }
 if(!catalog)return <div className="boot-screen"><h1>yukti.</h1><p>{bootError||"Connecting to your workspace…"}</p>{bootError&&<button className="button" onClick={boot}>Retry connection</button>}</div>;
 const consent=location.pathname==="/oauth/consent",reset=location.pathname==="/auth/reset";
 const workspace=session&&isWorkspace(route);
 return <CatalogContext.Provider value={catalog}>
  {reset?<ResetPage/>:consent?<ConsentPage identity={identity} onAuth={()=>openAuth("signin")}/>:workspace?<Workspace key={session.profile.id} route={route} profile={session.profile} state={session.state} update={update} savePlan={savePlan} submitAttempt={submitAttempt} recordReading={(topicId,seconds,requestId)=>sessionRef.current?.profile.id===session.profile.id?sendReading(topicId,seconds,requestId):Promise.resolve()} navigate={navigate} logout={logout} toast={toast} reloadCatalog={reloadCatalog} verifyEmail={async()=>{try{await requestVerification();toast("Verification email sent.")}catch(e){toast(e.message)}}} refreshEmail={async()=>{try{if(await refreshVerification()){setIdentity({...await readyUser()});toast("Email verified.")}else toast("Please open the verification link first.")}catch(e){toast(e.message)}}} emailVerified={identity?.emailVerified}/>:<Landing onAuth={openAuth} period={period} setPeriod={setPeriod}/>}
  <AuthDialog mode={authMode} period={period} identity={identity} onClose={closeAuth} onMode={setAuthMode} onAuth={accept} onComplete={complete}/>
  <div id="toast" role="status" className={notice?"show":""}>{notice}</div>
 </CatalogContext.Provider>;
}
