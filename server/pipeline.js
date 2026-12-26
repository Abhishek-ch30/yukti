import {randomUUID} from "node:crypto";
import {transaction} from "./database.js";
import {companies} from "./catalog-seed.js";
import {branchSubjects} from "./branch-content.js";
import {employerEvidence} from "./company-research.js";
import {topics} from "./learning-catalog.js";

const hosts=new Set(["github.com","api.github.com","www.youtube.com","youtube.com","www.postgresql.org","www.cloudflare.com","developer.mozilla.org","www.khanacademy.org","git-scm.com","www.careeronestop.org","www.tcs.com","www.infosys.com","www.amazon.jobs","amazon.jobs","careers.microsoft.com","www.accenture.com","opendsa.org","pages.cs.wisc.edu"]);
for(const company of companies)hosts.add(new URL(company.career).hostname);
for(const subject of branchSubjects)hosts.add(new URL(subject.source).hostname);
for(const evidence of employerEvidence)hosts.add(new URL(evidence.url).hostname);
for(const topic of topics.filter(t=>t.lesson))for(const ref of topic.lesson.references)hosts.add(new URL(ref.url).hostname);
const repos=[
 ["OpenDSA/OpenDSA","dsa"],["kunal-kushwaha/DSA-Bootcamp-Java","dsa"],
 ["TheAlgorithms/JavaScript","dsa"],["ossu/computer-science","development"]
];
export function approvedUrl(raw){
 const url=new URL(raw);
 if(url.protocol!=="https:"||url.username||url.password||url.port||!hosts.has(url.hostname))throw Error("Source host is outside the approved list.");
 return url;
}
async function request(raw,{method="HEAD",headers={}}={}){
 let url=approvedUrl(raw);
 for(let n=0;n<4;n++){
  const response=await fetch(url,{method,headers:{"User-Agent":"Yukti-Content-Monitor/0.3",...headers},redirect:"manual",signal:AbortSignal.timeout(8000)});
  if(response.status>=300&&response.status<400&&response.status!==304){
   const location=response.headers.get("location");await response.body?.cancel();
   if(!location)throw Error("Redirect without location.");
   url=approvedUrl(new URL(location,url));continue;
  }
  return response;
 }
 throw Error("Too many redirects.");
}
async function checkSource(source){
 try{
  let response=await request(source.url);
  if([405,501].includes(response.status)){await response.body?.cancel();response=await request(source.url,{method:"GET",headers:{Range:"bytes=0-0"}})}
  const code=response.status,etag=response.headers.get("etag"),modified=response.headers.get("last-modified");
  await response.body?.cancel();
  const changed=Boolean((source.etag&&etag&&source.etag!==etag)||(source.last_modified&&modified&&source.last_modified!==modified));
  const status=code>=200&&code<300?(changed?"changed":"available"):[401,403,429].includes(code)?"restricted":[404,410].includes(code)?"unavailable":"check_failed";
  return {status,code,etag,modified,note:changed?"Resource metadata changed; review recommended.":status==="available"?"HTTP check succeeded.":status==="restricted"?"Source declined automated access.":"HTTP "+code};
 }catch(error){return {status:"check_failed",code:null,etag:null,modified:null,note:error.name==="TimeoutError"?"Request timed out.":"Network or approved redirect check failed."}}
}
export async function discoverRepos(db,fetcher=request){
 let errors=0,proposals=0;
 for(const [repo,subject] of repos){
  try{
   const response=await fetcher("https://api.github.com/repos/"+repo,{method:"GET",headers:{Accept:"application/vnd.github+json"}});
   if(!response.ok){await response.body?.cancel();errors++;continue}
   const metadata=await response.json(),url=approvedUrl(metadata.html_url).href;
   const already=(await db.prepare("SELECT 1 FROM sources WHERE url=?").get(url));
   if(!already){
    const inserted=await db.prepare("INSERT OR IGNORE INTO content_proposals(id,url,title,creator,subject_id,reason,created_at) VALUES(?,?,?,?,?,?,?)")
    .run(randomUUID(),url,metadata.full_name||repo,metadata.owner?.login||repo.split("/")[0],subject,"Public repository metadata; license "+(metadata.license?.spdx_id||"not specified")+". Review before adding.",Date.now());
    proposals+=Number(inserted.changes);
   }
  }catch{errors++}
 }
 return {errors,proposals};
}
export async function runPipeline(db,{checker=checkSource,discover=discoverRepos}={}){
 // Persisted lock prevents two processes running the same job simultaneously.
 const id=randomUUID(),now=Date.now();
 const started=await transaction(db,async()=>{
  (await db.prepare("UPDATE pipeline_runs SET status='interrupted',finished_at=? WHERE status='running' AND started_at<?").run(now,now-30*60*1000));
  if((await db.prepare("SELECT 1 FROM pipeline_runs WHERE status='running'").get()))return false;
  (await db.prepare("INSERT INTO pipeline_runs(id,started_at,status) VALUES(?,?,'running')").run(id,now));return true;
 });
 if(!started)return {skipped:true};
 let checked=0,errors=0;
 try{
  const sources=(await db.prepare("SELECT * FROM sources WHERE active=1 ORDER BY rowid").all());
  for(let i=0;i<sources.length;i+=4){
   const batch=sources.slice(i,i+4);
   const results=await Promise.all(batch.map(async source=>({source,result:await checker(source)})));
   await transaction(db,async()=>{
    for(const {source,result} of results){
     const t=Date.now();checked++;if(["check_failed","unavailable","restricted"].includes(result.status))errors++;
     (await db.prepare("UPDATE sources SET status=?,last_checked=?,http_status=?,etag=COALESCE(?,etag),last_modified=COALESCE(?,last_modified),note=? WHERE id=?").run(result.status,t,result.code,result.etag,result.modified,result.note,source.id));
     (await db.prepare("INSERT INTO source_checks(run_id,source_id,checked_at,status,http_status,note) VALUES(?,?,?,?,?,?)").run(id,source.id,t,result.status,result.code,result.note));
     if(result.status==="changed"){
      (await db.prepare("INSERT OR IGNORE INTO content_proposals(id,url,title,creator,subject_id,reason,created_at) VALUES(?,?,?,?,?,?,?)").run(randomUUID(),source.url,source.title,source.creator,source.subject_id,"Source metadata changed.",t));
     }
    }
    (await db.prepare("UPDATE pipeline_runs SET checked=?,errors=? WHERE id=?").run(checked,errors,id));
   });
  }
  const found=await discover(db);errors+=found.errors;
  (await db.prepare("UPDATE pipeline_runs SET status=?,finished_at=?,checked=?,errors=? WHERE id=?").run(errors?"completed_with_issues":"completed",Date.now(),checked,errors,id));
  return {id,checked,errors,proposals:found.proposals};
 }catch(error){
  (await db.prepare("UPDATE pipeline_runs SET status='failed',finished_at=?,checked=?,errors=? WHERE id=?").run(Date.now(),checked,errors+1,id));
  throw error;
 }
}
export function schedulePipeline(db){
 const interval=24*60*60*1000;
 const tick=async()=>{
  const latest=(await db.prepare("SELECT started_at FROM pipeline_runs WHERE status!='running' ORDER BY started_at DESC LIMIT 1").get());
  if(!latest||Date.now()-latest.started_at>=interval){
   try{const stats=await runPipeline(db);if(!stats.skipped)console.log("Content pipeline:",stats.checked,"checked,",stats.errors,"issues")}catch{console.error("Content pipeline failed.")}
  }
 };
 const startup=setTimeout(tick,4000),timer=setInterval(tick,60*60*1000);
 startup.unref();timer.unref();return ()=>{clearTimeout(startup);clearInterval(timer)};
}
