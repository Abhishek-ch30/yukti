import {targetRoles} from "../src/branches.js";
import {createServer} from "node:http";
import {randomUUID} from "node:crypto";
import {fileURLToPath} from "node:url";
import {catalog,publicCatalog,stateFor,sourceRegistry,transaction} from "./database.js";
import {openStore} from "./store.js";
import {supabaseVerifier} from "./auth.js";
import {recordAttempt,makePlan,learningEvidence,addDays} from "../src/learning.js";
import {badgeAwards} from "../src/session.js";
import {approvedUrl,runPipeline,schedulePipeline} from "./pipeline.js";
import {assessmentFeedback,topics} from "./learning-catalog.js";
import {noteEarlyMiss,recordReading} from "./reading.js";
import {mockDashboard,startMock,answerMock,finishMock,readMock,MockError} from "./mock-interview.js";
import {createDockerRunner,judgeDashboard,submitCode,JudgeError} from "./judge.js";
const topicsById=new Map(topics.map(t=>[t.id,t]));
const topicForQuestion=new Map(topics.flatMap(t=>t.questions.map(q=>[q.id,t.id])));

class HttpError extends Error{constructor(status,code,message){super(message);this.status=status;this.code=code}}
const fail=(status,code,message)=>{throw new HttpError(status,code,message)};
const bad=message=>fail(400,"INVALID_INPUT",message);
const missing=()=>fail(404,"NOT_FOUND","Resource not found.");
const string=(value,label,min,max)=>{
 if(typeof value!=="string"||value.trim().length<min||value.trim().length>max)bad(label+" must be "+min+"–"+max+" characters.");
 return value.trim();
};
const durations=new Set([1,3,6,12]),minutes=new Set([30,45,60,90,120,180]);
const roles=new Set(targetRoles);
function validStart(value){return Number.isSafeInteger(value)&&value>=Date.now()-2*365*86400000&&value<=Date.now()+2*365*86400000;}
const editable=new Set(["branch","duration","dailyMinutes","planStart","theme","resume","codeDrafts","driveTasks"]);
const resumeKeys=new Set(["name","contact","education","skills","projects","experience"]);
const exampleKeys=new Set(["binary","sort","recursion"]);
const isObject=value=>value!==null&&typeof value==="object"&&!Array.isArray(value);
const uniqueArray=(value,valid,max)=>{
 if(!Array.isArray(value)||value.length>max||value.some(v=>!valid(v))||new Set(value).size!==value.length)bad("Invalid checklist values.");
 return value;
};
function validateSettings(patch,companyNames){
 if(!isObject(patch)||Object.keys(patch).some(k=>!editable.has(k)))bad("Only editable settings may be changed.");
 for(const [key,value] of Object.entries(patch)){
  if(key==="duration"&&!durations.has(value))bad("Invalid timeline.");
  if(key==="dailyMinutes"&&!minutes.has(value))bad("Invalid study minutes.");
  if(key==="branch")string(value,"Branch",2,100);
  if(key==="planStart"&&!validStart(value))bad("Invalid start date.");
  if(key==="theme"&&!["light","dark"].includes(value))bad("Invalid theme.");
  if(key==="resume"){
   if(!isObject(value)||Object.entries(value).some(([k,v])=>!resumeKeys.has(k)||typeof v!=="string"||v.length>(["name","contact"].includes(k)?200:3000)))bad("Invalid resume fields.");
  }
  if(key==="codeDrafts"){
   if(!isObject(value)||Object.entries(value).some(([k,v])=>!exampleKeys.has(k)||!isObject(v)||v.example!==k||Object.keys(v).some(x=>!["example","code","input"].includes(x))||typeof v.code!=="string"||v.code.length>12000||typeof v.input!=="string"||v.input.length>100000))bad("Invalid code draft.");
  }
  if(key==="driveTasks"){
   if(!isObject(value)||Object.keys(value).some(k=>!companyNames.has(k)))bad("Invalid company checklist.");
   for(const list of Object.values(value))uniqueArray(list,v=>Number.isInteger(v)&&v>=0&&v<=6,7);
  }
 }
 return patch;
}
async function jsonBody(req){
 if(!/^application\/json(?:;|$)/i.test(req.headers["content-type"]||""))fail(415,"CONTENT_TYPE","Send JSON.");
 let size=0;const chunks=[];
 for await(const chunk of req){size+=chunk.length;if(size>768*1024)fail(413,"TOO_LARGE","Request is too large.");chunks.push(chunk)}
 try{const value=JSON.parse(Buffer.concat(chunks).toString("utf8"));if(!isObject(value))bad("Send a JSON object.");return value}catch(error){if(error instanceof HttpError)throw error;bad("Invalid JSON.")}
}
async function profilePayload(db,user){const state=await stateFor(db,user.id);const plan=makePlan(state);return {profile:{id:user.id,name:user.name,email:user.email,role:user.role,college:user.college,branch:user.branch,graduationYear:user.graduation_year,targetRole:user.target_role,provider:user.provider},state,plan}}
function identityFrom(identity){if(!identity)fail(401,"UNAUTHENTICATED","Sign in to continue.");return identity}
async function userFrom(db,identity){
 const verified=identityFrom(identity);if(!verified.emailVerified)fail(403,"EMAIL_REQUIRED","Confirm your email to continue.");const user=(await db.prepare("SELECT * FROM users WHERE id=?").get(verified.uid));
 if(!user)fail(404,"PROFILE_REQUIRED","Complete your student profile to continue.");
 return user;
}
async function adminFrom(db,identity){const user=(await userFrom(db,identity));if(user.role!=="admin")fail(403,"FORBIDDEN","Moderator access required.");return user}
function verifyForPublic(identity){if(!identity.emailVerified)fail(403,"EMAIL_REQUIRED","Verify your email before contributing publicly.")}
async function publicPosts(db){
 const rows=(await db.prepare("SELECT p.id,p.title,p.body,p.created_at,u.name AS author FROM posts p JOIN users u ON u.id=p.user_id WHERE p.status='published' ORDER BY p.created_at DESC LIMIT 100").all());
 const replies=(await db.prepare("SELECT r.id,r.post_id,r.body,r.created_at,u.name AS author FROM replies r JOIN users u ON u.id=r.user_id WHERE r.status='published' ORDER BY r.created_at LIMIT 500").all());
 return rows.map(p=>({...p,replies:replies.filter(r=>r.post_id===p.id)}));
}
async function myPosts(db,userId){return (await db.prepare("SELECT id,title,body,status,created_at,review_note FROM posts WHERE user_id=? ORDER BY created_at DESC").all(userId))}
async function companyReports(db,id,userId){
 const published=(await db.prepare("SELECT id,role,interview_date,round,topics,summary,reviewed_at FROM interview_reports WHERE company_id=? AND status='published' ORDER BY interview_date DESC LIMIT 100").all(id));
 const own=(await db.prepare("SELECT id,role,interview_date,round,topics,summary,status,review_note FROM interview_reports WHERE company_id=? AND user_id=? ORDER BY created_at DESC").all(id,userId));
 return {published,own};
}
export async function createApi({db,origins=process.env.YUKTI_ORIGINS?.split(",")||["http://localhost:5173","http://127.0.0.1:5173","http://localhost:4174","http://127.0.0.1:4174","http://localhost:3000","http://127.0.0.1:3000"],verifyIdentity=supabaseVerifier(),judgeRunner=createDockerRunner()}={}){
 db=db||await openStore();
 const attempts=new Map();
 const limiter=(key,max,windowMs)=>{
  const now=Date.now();if(attempts.size>5000)for(const [k,v] of attempts)if(now-v.start>windowMs)attempts.delete(k);
  const item=attempts.get(key);
  if(!item||now-item.start>windowMs){attempts.set(key,{start:now,count:1});return}
  if(item.count>=max)fail(429,"RATE_LIMITED","Too many requests. Try again later.");
  item.count++;
 };
 const allowedOrigins=new Set(origins);
 const companyNames=new Set((await db.prepare("SELECT name FROM companies").all()).map(c=>c.name));
 const server=createServer(async(req,res)=>{
  res.setHeader("Content-Type","application/json; charset=utf-8");
  res.setHeader("Cache-Control","no-store");
  res.setHeader("X-Content-Type-Options","nosniff");
  res.setHeader("X-Frame-Options","DENY");
  res.setHeader("Referrer-Policy","no-referrer");
  if(process.env.NODE_ENV==="production")res.setHeader("Strict-Transport-Security","max-age=31536000");
  const send=(status,value)=>{res.statusCode=status;res.end(JSON.stringify(value))};
  try{
   const path=new URL(req.url,"http://localhost").pathname,method=req.method;
   if(!["GET","HEAD"].includes(method)){
    const origin=req.headers.origin;
    if((origin&&!allowedOrigins.has(origin))||req.headers["sec-fetch-site"]==="cross-site")fail(403,"ORIGIN_DENIED","Request origin is not allowed.");
   }
   const ip=req.socket.remoteAddress||"local";
   limiter("api:"+ip,500,60000);
   if(method==="GET"&&path==="/api/health")return send(200,{ok:true});
   if(method==="GET"&&path==="/api/catalog")return send(200,await publicCatalog(db));
   const identity=await verifyIdentity(req);
   if(method==="GET"&&path==="/api/workspace/catalog"){await userFrom(db,identity);return send(200,await catalog(db));}
   if(method==="GET"&&path==="/api/sources"){await userFrom(db,identity);return send(200,{sources:(await sourceRegistry(db)),latestRun:(await db.prepare("SELECT * FROM pipeline_runs ORDER BY started_at DESC LIMIT 1").get())||null});}
   if(method==="POST"&&path==="/api/auth/profile"){
    const verified=identityFrom(identity),body=await jsonBody(req);
    if(!verified.emailVerified)fail(403,"EMAIL_REQUIRED","Confirm your email before creating a student profile.");
    const allowed=new Set(["name","college","branch","targetRole","graduationYear","duration","dailyMinutes","planStart"]);
    if(Object.keys(body).some(k=>!allowed.has(k)))bad("Unexpected profile field.");
    const name=string(body.name,"Name",2,60),college=string(body.college,"College",2,120),branch=string(body.branch,"Branch",2,100),targetRole=string(body.targetRole,"Target role",2,100);
    const year=body.graduationYear,duration=body.duration,daily=body.dailyMinutes,planStart=body.planStart;
    if(!Number.isInteger(year)||year<2020||year>new Date().getFullYear()+8)bad("Choose a valid graduation year.");
    if(!roles.has(targetRole)||!durations.has(duration)||!minutes.has(daily)||!validStart(planStart))bad("Select your target role, timeline, daily study time and start date.");
    limiter("profile:"+verified.uid,10,60000);
    const now=Date.now();
    const created=await transaction(db,async()=>{
      const existing=await db.prepare("SELECT * FROM users WHERE id=?").get(verified.uid);
      if(existing)return false;
      if(await db.prepare("SELECT 1 FROM users WHERE email=?").get(verified.email))fail(409,"ACCOUNT_EXISTS","This email is linked to another identity.");
      (await db.prepare("INSERT INTO users(id,email,name,college,branch,graduation_year,target_role,provider,created_at) VALUES(?,?,?,?,?,?,?,?,?)").run(verified.uid,verified.email,name,college,branch,year,targetRole,verified.provider,now));
      (await db.prepare("INSERT INTO settings(user_id,duration,daily_minutes,plan_start,updated_at) VALUES(?,?,?,?,?)").run(verified.uid,duration,daily,planStart,now));
      return true;
    });
    return send(created?201:200,(await profilePayload(db,(await db.prepare("SELECT * FROM users WHERE id=?").get(verified.uid)))));
   }
   if(method==="GET"&&path==="/api/me"){const user=(await userFrom(db,identity));return send(200,(await profilePayload(db,user)))}
   const badgePath=path.match(/^\/api\/me\/badges\/([a-z-]+)$/);
   if(method==="GET"&&badgePath){
    const user=await userFrom(db,identity),badge=badgeAwards(await stateFor(db,user.id)).find(b=>b.id===badgePath[1]);
    if(!badge||!badge.earned)fail(403,"BADGE_LOCKED","Complete the badge requirement first.");
    const escape=value=>String(value).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&apos;"}[c]));
    const svg='<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1080" viewBox="0 0 1080 1080"><rect width="1080" height="1080" rx="64" fill="#211f2b"/><circle cx="540" cy="320" r="150" fill="#dcd7ff"/><path d="M540 212l25 77 81 1-65 48 24 78-65-47-65 47 24-78-65-48 81-1z" fill="#252236"/><g font-family="Arial,sans-serif" text-anchor="middle" fill="#fff"><text x="540" y="120" font-size="48" font-weight="700">yukti</text><text x="540" y="570" font-size="56" font-weight="700">'+escape(badge.name)+'</text><text x="540" y="650" font-size="32">'+escape(user.name)+'</text><text x="540" y="760" font-size="28">'+escape(badge.desc)+'</text><text x="540" y="940" font-size="24" fill="#dcd7ff">Yukti learning milestone</text></g></svg>';
    return send(200,{id:badge.id,svg});
   }
   if(method==="PATCH"&&path==="/api/me/state"){
    const user=(await userFrom(db,identity)),patch=validateSettings(await jsonBody(req),companyNames);
    await transaction(db,async()=>{
     const s={...(await stateFor(db,user.id)),...patch};
     if(patch.branch!==undefined)await db.prepare("UPDATE users SET branch=? WHERE id=?").run(patch.branch.trim(),user.id);
     await db.prepare("UPDATE settings SET duration=?,daily_minutes=?,plan_start=?,theme=?,resume=?,code_drafts=?,drive_tasks=?,updated_at=? WHERE user_id=?")
     .run(s.duration,s.dailyMinutes,s.planStart,s.theme,JSON.stringify(s.resume),JSON.stringify(s.codeDrafts),JSON.stringify(s.driveTasks),Date.now(),user.id);
    });
    const state=await stateFor(db,user.id);return send(200,{ok:true,state,plan:makePlan(state)});
   }
   if(method==="GET"&&path==="/api/judge"){const user=await userFrom(db,identity);return send(200,await judgeDashboard(db,user.id,judgeRunner));}
   if(method==="POST"&&path==="/api/judge/submit"){const user=await userFrom(db,identity),body=await jsonBody(req);limiter("judge:"+user.id,8,60000);return send(200,await submitCode(db,user.id,body,judgeRunner));}
   if(method==="GET"&&path==="/api/mocks"){const user=await userFrom(db,identity);return send(200,await mockDashboard(db,user.id));}
   if(method==="POST"&&path==="/api/mocks"){const user=await userFrom(db,identity),body=await jsonBody(req);limiter("mock-start:"+user.id,6,60000);return send(201,await startMock(db,user.id,user.branch,body.round));}
   const mockPath=path.match(/^\/api\/mocks\/([a-f0-9-]{36})(?:\/(answer|finish))?$/);
   if(mockPath){const user=await userFrom(db,identity),id=mockPath[1];if(method==="GET"&&!mockPath[2])return send(200,await readMock(db,user.id,id));if(method==="POST"&&mockPath[2]==="answer"){const body=await jsonBody(req);limiter("mock-answer:"+user.id,100,60000);return send(200,await answerMock(db,user.id,id,body.questionId,body.choice));}if(method==="POST"&&mockPath[2]==="finish")return send(200,await finishMock(db,user.id,id));}
   if(method==="POST"&&path==="/api/me/reading"){
    const user=await userFrom(db,identity),body=await jsonBody(req);
    if(Object.keys(body).some(k=>!["topicId","seconds","requestId"].includes(k)))bad("Unexpected reading event field.");
    const topicId=string(body.topicId,"Topic",1,80),requestId=string(body.requestId,"Request identifier",8,100),seconds=body.seconds;
    if(!topicsById.has(topicId))missing();
    if(!Number.isInteger(seconds)||seconds<0||seconds>20||!/^[-a-zA-Z0-9]+$/.test(requestId))bad("Invalid reading event.");
    limiter("reading:"+user.id,16,60000);
    await transaction(db,()=>recordReading(db,user.id,topicId,requestId,seconds));
    return send(200,{ok:true});
   }
   if(method==="POST"&&path==="/api/attempts"){
    const user=(await userFrom(db,identity)),body=await jsonBody(req),qid=string(body.questionId,"Question",1,80),rid=string(body.requestId,"Request identifier",8,100);
    limiter("attempt:"+user.id,100,60000);
    const q=(await db.prepare("SELECT * FROM questions WHERE id=?").get(qid));if(!q)missing();
    const options=JSON.parse(q.options),selected=body.selected;
    if(!Number.isInteger(selected)||selected<0||selected>=options.length)bad("Select a valid option.");
    const result=await transaction(db,async()=>{
     const existing=(await db.prepare("SELECT * FROM attempts WHERE user_id=? AND request_id=?").get(user.id,rid));
     if(existing){if(existing.question_id!==qid||existing.selected!==selected)fail(409,"REQUEST_CONFLICT","Request identifier already used.");return {correct:Boolean(existing.correct),answer:q.answer,feedback:existing.feedback}}
     const state=await stateFor(db,user.id),correct=selected===q.answer,now=Date.now();
     const oldTopic=qid.startsWith("topic-")?learningEvidence(state.attempts,addDays).records.find(r=>qid.startsWith("topic-"+r.id+"-")):null;
     let feedback=recordAttempt(state,q.subject_id,qid,correct,now);
     if(qid.startsWith("topic-")){const nextTopic=learningEvidence(state.attempts,addDays).records.find(r=>qid.startsWith("topic-"+r.id+"-"));if(!correct)feedback="Recall this topic again today.";else if(oldTopic?.due>now)feedback="Your next topic review stays in place.";else if(nextTopic)feedback="Next topic review in "+[0,1,3,7,14,30][nextTopic.round]+" day(s).";}
     (await db.prepare("INSERT INTO attempts(user_id,question_id,subject_id,selected,correct,attempted_at,request_id,feedback) VALUES(?,?,?,?,?,?,?,?)").run(user.id,qid,q.subject_id,selected,correct?1:0,now,rid,feedback));
     const topicId=topicForQuestion.get(qid);
     if(!correct&&topicId)await noteEarlyMiss(db,user.id,topicId,now);
     const r=state.revision.find(x=>x.id===q.subject_id);
     if(r)(await db.prepare("INSERT INTO reviews VALUES(?,?,?,?,?) ON CONFLICT(user_id,subject_id) DO UPDATE SET round=excluded.round,due=excluded.due,mistakes=excluded.mistakes").run(user.id,r.id,r.round,r.due,r.mistakes));
     return {correct,answer:q.answer,feedback};
    });
    const state=await stateFor(db,user.id);
    const {attempts,revision,doneLessons,readingInsights}=state;return send(200,{...result,diagnosis:assessmentFeedback(qid,selected,result.correct),learning:{attempts,revision,doneLessons,readingInsights},plan:makePlan(state)});
   }
   if(method==="GET"&&path==="/api/community"){const user=(await userFrom(db,identity));return send(200,{own:(await myPosts(db,user.id)),published:(await publicPosts(db))})}
   if(method==="POST"&&path==="/api/community/posts"){
    const user=(await userFrom(db,identity)),body=await jsonBody(req),title=string(body.title,"Title",10,120),text=string(body.body,"Context",25,1500);
    limiter("post:"+user.id,15,3600000);
    if((await db.prepare("SELECT 1 FROM posts WHERE user_id=? AND lower(title)=lower(?)").get(user.id,title)))fail(409,"DUPLICATE","You already have a draft with this title.");
    const id=randomUUID();(await db.prepare("INSERT INTO posts(id,user_id,title,body,created_at) VALUES(?,?,?,?,?)").run(id,user.id,title,text,Date.now()));return send(201,{id,own:(await myPosts(db,user.id)),published:(await publicPosts(db))});
   }
   let match=path.match(/^\/api\/community\/posts\/([^/]+)(\/submit|\/replies)?$/);
   if(match){
    const user=(await userFrom(db,identity)),id=match[1],action=match[2],post=(await db.prepare("SELECT * FROM posts WHERE id=?").get(id));if(!post)missing();
    if(method==="DELETE"&&!action){
     if(post.user_id!==user.id||post.status!=="draft")missing();(await db.prepare("DELETE FROM posts WHERE id=?").run(id));return send(200,{own:(await myPosts(db,user.id)),published:(await publicPosts(db))});
    }
    if(method==="POST"&&action==="/submit"){
     verifyForPublic(identity);
     if(post.user_id!==user.id||post.status!=="draft")missing();limiter("submit:"+user.id,8,3600000);
     const duplicate=(await db.prepare("SELECT 1 FROM posts WHERE id!=? AND lower(title)=lower(?) AND status IN('pending','published')").get(id,post.title));
     if(duplicate)fail(409,"DUPLICATE","A similar question is already in the community.");
     (await db.prepare("UPDATE posts SET status='pending' WHERE id=?").run(id));return send(200,{own:(await myPosts(db,user.id)),published:(await publicPosts(db))});
    }
    if(method==="POST"&&action==="/replies"){
     verifyForPublic(identity);
     if(post.status!=="published")missing();const body=await jsonBody(req),text=string(body.body,"Answer",20,2000);limiter("reply:"+user.id,15,3600000);
     (await db.prepare("INSERT INTO replies(id,post_id,user_id,body,created_at) VALUES(?,?,?,?,?)").run(randomUUID(),id,user.id,text,Date.now()));return send(201,{ok:true,status:"pending"});
    }
   }
   match=path.match(/^\/api\/companies\/([^/]+)\/reports$/);
   if(method==="GET"&&match){const user=(await userFrom(db,identity));if(!(await db.prepare("SELECT 1 FROM companies WHERE id=?").get(match[1])))missing();return send(200,(await companyReports(db,match[1],user.id)))}
   if(method==="POST"&&path==="/api/interviews"){
    identityFrom(identity);verifyForPublic(identity);
    const user=(await userFrom(db,identity)),body=await jsonBody(req),company=string(body.companyId,"Company",1,40);if(!(await db.prepare("SELECT 1 FROM companies WHERE id=?").get(company)))bad("Choose a listed company.");
    const role=string(body.role,"Role",2,100),date=string(body.interviewDate,"Interview date",10,10),round=string(body.round,"Round",2,60),topics=string(body.topics,"Topics",3,350),summary=string(body.summary,"Experience",30,3000);
    if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||!Number.isFinite(Date.parse(date))||new Date(date).toISOString().slice(0,10)!==date||Date.parse(date)>Date.now())bad("Enter a valid past interview date.");
    let source=null;if(body.sourceUrl){try{const u=new URL(body.sourceUrl);if(u.protocol!=="https:"||u.username||u.password||u.href.length>800)throw Error();source=u.href}catch{bad("Evidence URL must be HTTPS.")}}
    limiter("interview:"+user.id,5,3600000);
    if((await db.prepare("SELECT 1 FROM interview_reports WHERE user_id=? AND company_id=? AND interview_date=? AND lower(role)=lower(?) AND lower(round)=lower(?)").get(user.id,company,date,role,round)))fail(409,"DUPLICATE","This interview round has already been submitted.");
    (await db.prepare("INSERT INTO interview_reports(id,user_id,company_id,role,interview_date,round,topics,summary,source_url,created_at) VALUES(?,?,?,?,?,?,?,?,?,?)").run(randomUUID(),user.id,company,role,date,round,topics,summary,source,Date.now()));
    return send(201,(await companyReports(db,company,user.id)));
   }
   if(method==="POST"&&path==="/api/sources/proposals"){
    identityFrom(identity);verifyForPublic(identity);
    const user=(await userFrom(db,identity)),body=await jsonBody(req),title=string(body.title,"Resource title",3,150),creator=string(body.creator,"Creator",2,100),subject=string(body.subjectId,"Subject",1,50);
    if(!(await db.prepare("SELECT 1 FROM subjects WHERE id=?").get(subject)))bad("Choose a subject.");
    let url;try{url=approvedUrl(body.url).href}catch{bad("Use a link from an approved educational or official source.")}
    limiter("proposal:"+user.id,6,3600000);
    if((await db.prepare("SELECT 1 FROM sources WHERE url=? UNION SELECT 1 FROM content_proposals WHERE url=?").get(url,url)))fail(409,"DUPLICATE","This source is already listed or awaiting review.");
    (await db.prepare("INSERT INTO content_proposals(id,url,title,creator,subject_id,reason,submitted_by,created_at) VALUES(?,?,?,?,?,?,?,?)").run(randomUUID(),url,title,creator,subject,"Student resource suggestion",user.id,Date.now()));return send(201,{ok:true,status:"pending"});
   }
   if(method==="GET"&&path==="/api/moderation"){
    (await adminFrom(db,identity));
    return send(200,{posts:(await db.prepare("SELECT p.*,u.name AS author FROM posts p JOIN users u ON u.id=p.user_id WHERE p.status='pending' ORDER BY created_at").all()),replies:(await db.prepare("SELECT r.*,u.name AS author FROM replies r JOIN users u ON u.id=r.user_id WHERE r.status='pending' ORDER BY created_at").all()),interviews:(await db.prepare("SELECT i.*,u.name AS author,c.name AS company FROM interview_reports i JOIN users u ON u.id=i.user_id JOIN companies c ON c.id=i.company_id WHERE i.status='pending' ORDER BY created_at").all()),sources:(await db.prepare("SELECT * FROM content_proposals WHERE status='pending' ORDER BY created_at").all())});
   }
   match=path.match(/^\/api\/moderation\/(posts|replies|interviews|sources)\/([^/]+)$/);
   if(method==="PATCH"&&match){
    const admin=(await adminFrom(db,identity)),body=await jsonBody(req);if(!["approve","reject"].includes(body.action))bad("Choose approve or reject.");
    const kind=match[1],id=match[2],tables={posts:"posts",replies:"replies",interviews:"interview_reports",sources:"content_proposals"},table=tables[kind];
    const status=body.action==="approve"?(kind==="sources"?"approved":"published"):"rejected",note=typeof body.note==="string"?body.note.trim().slice(0,300):"";
    await transaction(db,async()=>{
     const row=(await db.prepare("SELECT * FROM "+table+" WHERE id=? AND status='pending'").get(id));if(!row)missing();
     if(kind==="replies")(await db.prepare("UPDATE replies SET status=? WHERE id=?").run(status,id));
     else if(kind==="sources"){
      (await db.prepare("UPDATE content_proposals SET status=?,reviewed_by=?,reviewed_at=? WHERE id=?").run(status,admin.id,Date.now(),id));
      if(status==="approved")(await db.prepare("INSERT OR IGNORE INTO sources(id,subject_id,url,title,creator,kind) VALUES(?,?,?,?,?,'learning')").run(randomUUID(),row.subject_id,row.url,row.title,row.creator));
     }else (await db.prepare("UPDATE "+table+" SET status=?,reviewed_by=?,reviewed_at=?,review_note=? WHERE id=?").run(status,admin.id,Date.now(),note,id));
    });
    return send(200,{ok:true});
   }
   if(method==="POST"&&path==="/api/pipeline/run"){
    const admin=(await adminFrom(db,identity));limiter("pipeline:"+admin.id,3,3600000);
    runPipeline(db).catch(()=>console.error("Manual content pipeline failed."));return send(202,{ok:true});
   }
   missing();
  }catch(error){
   if(error instanceof JudgeError)return send(error.status,{error:{code:"JUDGE_ERROR",message:error.message}});
   if(error instanceof MockError)return send(error.status,{error:{code:"MOCK_ERROR",message:error.message}});
   if(error instanceof HttpError)return send(error.status,{error:{code:error.code,message:error.message}});
   console.error("API failure:",error.code||error.name);
   if(!res.headersSent)send(500,{error:{code:"SERVER_ERROR",message:"The request could not be completed."}});else res.end();
  }
 });
 return {server,db};
}
const entry=process.argv[1]&&fileURLToPath(import.meta.url).toLowerCase()===process.argv[1].toLowerCase();
if(entry){
 let services;
 try{services=await createApi()}catch(error){console.error("API startup failed:",error.code||error.name);process.exit(1)}
 const {server,db}=services;
 const port=Number(process.env.YUKTI_API_PORT||8787);
 server.listen(port,"127.0.0.1",()=>console.log("Yukti API listening on http://127.0.0.1:"+port));
 const stop=process.env.YUKTI_PIPELINE_AUTO==="0"?()=>{}:schedulePipeline(db);
 for(const signal of ["SIGINT","SIGTERM"])process.on(signal,()=>{stop();server.close(async()=>{await db.close();process.exit(0)})});
}
