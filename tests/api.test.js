import test from "node:test";
import assert from "node:assert/strict";
import {createApi} from "../server/index.js";
import {openStore} from "../server/store.js";
import {runPipeline,approvedUrl} from "../server/pipeline.js";
test("API protects identities, learning records and community moderation",async()=>{
 const db=await openStore({path:":memory:",connectionString:""});
 const identities={student:{uid:"student",email:"student@example.test",provider:"password",emailVerified:true},other:{uid:"other",email:"other@example.test",provider:"google.com",emailVerified:true},moderator:{uid:"moderator",email:"moderator@example.test",provider:"password",emailVerified:true},unverified:{uid:"unverified",email:"unverified@example.test",provider:"password",emailVerified:false}};
 const {server}=await createApi({db,verifyIdentity:async req=>identities[req.headers.authorization]||null});
 await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));
 const base="http://127.0.0.1:"+server.address().port+"/api";
 async function request(path,identity,method="GET",body,origin){
  const headers={};if(identity)headers.Authorization=identity;if(body!==undefined)headers["Content-Type"]="application/json";if(origin)headers.Origin=origin;
  const response=await fetch(base+path,{method,headers,body:body===undefined?undefined:JSON.stringify(body)});
  return {status:response.status,data:await response.json()};
 }
 try{
  const publicCatalog=(await request("/catalog")).data;assert.equal("questions" in publicCatalog.subjects[0],false);assert.equal((await request("/workspace/catalog")).status,401);
  assert.equal((await request("/workspace/catalog","student")).status,404);
  assert.equal((await request("/me")).status,401);
  assert.equal((await request("/me","student")).status,404);
  const profile={name:"Test Student",college:"Test University",branch:"Computer Science",targetRole:"Software engineer",graduationYear:new Date().getFullYear()+1,duration:6,dailyMinutes:60,planStart:Date.now()};
  assert.equal((await request("/auth/profile","student","POST",{...profile,planStart:undefined})).status,400);
  assert.equal((await request("/auth/profile","student","POST",{...profile,role:"admin"})).status,400);
  assert.equal((await request("/auth/profile","unverified","POST",profile)).status,403);
  for(const identity of ["student","other","moderator"])assert.equal((await request("/auth/profile",identity,"POST",profile)).status,201);
  assert.equal((await request("/me/state","student","PATCH",{duration:3})).status,200);
  assert.equal((await request("/me","other")).data.state.duration,6);
  assert.equal((await request("/me/state","student","PATCH",{attempts:[]})).status,400);
  assert.equal((await request("/me/state","student","PATCH",{duration:6},"https://evil.example")).status,403);
  const catalog=(await request("/workspace/catalog","student")).data;const q=catalog.subjects[0].questions[0];assert.ok(q);assert.equal("answer" in q,false);
  assert.equal(catalog.topics.length,173);assert.equal(catalog.topics.filter(t=>t.lesson).length,98);assert.ok(catalog.topics.every(t=>t.questions.length>=2&&t.studyNotes.interview&&t.questions.every(x=>!("answer" in x))));
  const pilot=catalog.topics.find(t=>t.id==="binary-search");assert.equal(pilot.lesson.status,"Author edition · review pending");assert.equal(pilot.questions.length,4);assert.ok(!JSON.stringify(pilot.lesson).includes('"answer":'));
  const application=pilot.questions.find(q=>q.kind==="application"),correctKey=await db.prepare("SELECT answer FROM questions WHERE id=?").get(application.id);
  assert.ok(catalog.companies.find(c=>c.id==="amazon").evidence.every(e=>!e.historicalQuestion));
  assert.equal((await request("/me/state","student","PATCH",{finishedModules:["foundation"]})).status,400);
  assert.equal((await request("/me/badges/first-step","student")).status,403);
  const scheduled=(await request("/me","student")).data.plan;assert.ok(scheduled.days.length>=89&&scheduled.days.length<=92);assert.ok(scheduled.today.reduce((n,t)=>n+t.minutes,0)<=60);
  const question=await db.prepare("SELECT id,answer FROM questions LIMIT 1").get();
  const attempt={questionId:question.id,selected:(question.answer+1)%3,requestId:"unit-request-1"};
  const first=await request("/attempts","student","POST",attempt);
  assert.equal(first.status,200);assert.equal(first.data.correct,false);
  assert.equal(first.data.learning.revision.length,1);
  await request("/attempts","student","POST",attempt);
  assert.equal((await request("/me","student")).data.state.attempts.length,1);
  assert.equal((await request("/me","other")).data.state.attempts.length,0);
  const questions=await db.prepare("SELECT id,answer FROM questions WHERE id LIKE ? ORDER BY id").all("topic-variables-%");
  for(let i=0;i<questions.length;i++){const result=await request("/attempts","student","POST",{questionId:questions[i].id,selected:questions[i].answer,requestId:"topic-test-"+i});assert.equal(result.status,200)}
  assert.equal((await request("/me","student")).data.plan.mastered,1);
  const changed=await request("/me/state","student","PATCH",{branch:"Mechanical Engineering"});assert.equal(changed.status,200);assert.equal(changed.data.state.branch,"Mechanical Engineering");assert.ok(changed.data.plan.topics.some(t=>t.id==="mech-thermo"));assert.ok(!changed.data.plan.topics.some(t=>t.id==="binary-search"));assert.equal((await request("/me","other")).data.state.branch,"Computer Science");assert.equal((await request("/me","student")).data.plan.mastered,1);
  assert.equal((await request("/me/badges/first-step","student")).status,200);
  assert.equal((await request("/me/reading",null,"POST",{topicId:"binary-search",seconds:0,requestId:"reading-event-01"})).status,401);
  assert.equal((await request("/me/reading","student","POST",{topicId:"unknown",seconds:0,requestId:"reading-event-01"})).status,404);
  assert.equal((await request("/me/reading","student","POST",{topicId:"binary-search",seconds:21,requestId:"reading-event-01"})).status,400);
  const reading={topicId:"binary-search",seconds:5,requestId:"reading-event-01"};
  assert.equal((await request("/me/reading","student","POST",reading)).status,200);
  assert.equal((await request("/me/reading","student","POST",reading)).status,200);
  const savedReading=JSON.parse((await db.prepare("SELECT finished_modules FROM settings WHERE user_id=?").get("student")).finished_modules);assert.equal(savedReading.reading["binary-search"].seconds,5);
  assert.equal((await request("/me/state","student","PATCH",{theme:"dark"})).status,200);
  assert.equal(JSON.parse((await db.prepare("SELECT finished_modules FROM settings WHERE user_id=?").get("student")).finished_modules).reading["binary-search"].seconds,5);
  const applied=await request("/attempts","student","POST",{questionId:application.id,selected:(correctKey.answer+1)%application.options.length,requestId:"application-test-01"});assert.equal(applied.status,200);assert.equal(applied.data.correct,false);assert.ok(applied.data.diagnosis.explanation);assert.ok(applied.data.diagnosis.remediation);
  assert.equal(applied.data.learning.readingInsights[0].topic,"binary-search");assert.ok(!("seconds" in applied.data.learning.readingInsights[0]));
  assert.equal((await request("/me","other")).data.state.readingInsights.length,0);
  const post=await request("/community/posts","student","POST",{title:"How do I revise arrays?",body:"I solved a few problems but forgot the approach after a week."});
  assert.equal(post.status,201);const id=post.data.id;
  assert.equal((await request("/community/posts/"+id,"other","DELETE")).status,404);
  assert.equal((await request("/community/posts/"+id+"/submit","student","POST")).status,200);
  assert.equal((await request("/community","other")).data.published.length,0);
  assert.equal((await request("/moderation","student")).status,403);
  await db.prepare("UPDATE users SET role='admin' WHERE id='moderator'").run();
  assert.equal((await request("/moderation/posts/"+id,"moderator","PATCH",{action:"approve"})).status,200);
  assert.equal((await request("/community","other")).data.published.length,1);
 }finally{await new Promise(resolve=>server.close(resolve));await db.close()}
});
test("pipeline persists results and rejects unapproved hosts",async()=>{
 const db=await openStore({path:":memory:",connectionString:""});
 try{
  assert.throws(()=>approvedUrl("https://localhost/"));
  assert.throws(()=>approvedUrl("https://github.com@evil.example/"));
  const result=await runPipeline(db,{checker:async()=>({status:"available",code:200,etag:null,modified:null,note:"OK"}),discover:async()=>({errors:0,proposals:0})});
  const sourceCount=(await db.prepare("SELECT count(*) AS n FROM sources WHERE active=1").get()).n;assert.equal(result.checked,sourceCount);
  assert.equal((await db.prepare("SELECT count(*) AS n FROM source_checks").get()).n,sourceCount);
 }finally{await db.close()}
});
