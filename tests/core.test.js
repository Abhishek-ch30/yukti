import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as C from '../src/learning.js';
function state(overrides={}){return {duration:6,dailyMinutes:60,planStart:new Date(2026,0,1).getTime(),doneLessons:[],attempts:[],revision:[],finishedModules:[],...overrides}}
test('binary search handles negatives, duplicates, missing targets and singleton values',()=>{
  for(const a of [[0],[-9,-2,0,2,2,4],[1,1,1],[5,10,15,20]]){
    for(let target=-10;target<=21;target++){
      const result=C.binary(a,target).at(-1).result;
      if(a.includes(target)) assert.equal(a[result],target); else assert.equal(result,-1);
    }
  }
});
test('sorting is correct and does not mutate its input',()=>{
  for(const a of [[5],[],[2,2,1],[4,-1,2,8,0],[9,8,7,6,5]]){
    const copy=[...a];
    assert.deepEqual(C.bubble(a).at(-1).result,[...a].sort((a,b)=>a-b));
    assert.deepEqual(a,copy);
  }
});
test('input validation rejects invalid numbers and enforces each domain',()=>{
  for(const text of ['', '2,', '2,,8', 'NaN', 'Infinity','3.2','10000','1e4']) assert.throws(()=>C.parseList(text));
  assert.deepEqual(C.parseList('-4, 0,2'),[-4,0,2]);
  assert.throws(()=>C.parseList('1,-2',{positive:true}));
  assert.throws(()=>C.parseList('4,2',{sorted:true}));
  assert.deepEqual(C.parseList('2,2,6',{sorted:true}),[2,2,6]);
});
test('FCFS and SJF give correct waiting times and stable ties',()=>{
  assert.deepEqual(C.schedule([5,2,1]).at(-1).result,[0,5,7]);
  const sjf=C.schedule([5,2,1],'sjf').at(-1);
  assert.deepEqual(sjf.result,[3,1,0]);
  assert.deepEqual(sjf.timeline.map(x=>x.i),[2,1,0]);
  assert.deepEqual(C.schedule([2,2,1],'sjf').at(-1).timeline.map(x=>x.i),[2,0,1]);
});
test('incorrect answer creates immediate review, due success advances, early success cannot advance',()=>{
  const now=new Date(2026,0,1,12).getTime(),s=state();
  C.recordAttempt(s,'dsa','q0',false,now);
  assert.equal(s.revision[0].due,now);
  C.recordAttempt(s,'dsa','q1',true,now);
  assert.equal(s.revision[0].due,C.addDays(now,1));
  C.recordAttempt(s,'dsa','q2',true,now);
  assert.equal(s.revision[0].due,C.addDays(now,1));
  assert.deepEqual(s.doneLessons,['dsa']);
  C.recordAttempt(s,'dsa','q0',true,C.addDays(now,1));
  assert.equal(s.revision[0].due,C.addDays(now,4));
  C.recordAttempt(s,'dsa','q0',false,C.addDays(now,2));
  assert.equal(s.revision[0].round,0);
  assert.equal(s.revision[0].due,C.addDays(now,2));
});
test('repeated identical correct question cannot earn the subject milestone',()=>{
  const s=state(),now=Date.now();
  for(let i=0;i<10;i++)C.recordAttempt(s,'dsa','q1',true,now);
  assert.equal(s.doneLessons.length,0);
  C.recordAttempt(s,'dsa','q2',true,now);
  assert.deepEqual(s.doneLessons,['dsa']);
});
test('plan uses due review priority and stays inside daily time for every timeline',()=>{
  const now=new Date(2026,0,2).getTime();
  for(const duration of [1,3,6,12])for(const dailyMinutes of [30,45,60,90,120,180]){
    const s=state({duration,dailyMinutes,revision:[{id:'os',due:now,mistakes:2},{id:'dsa',due:now-1000,mistakes:1}]});
    const p=C.makePlan(s,now);
    assert.ok(p.modules.length>0&&p.modules.length<=16);
    if(duration>=6)assert.equal(p.modules.length,16);
    assert.equal(p.today[0].subject,'dsa');
    assert.equal(p.today[0].type,'Revision');
    assert.ok(p.today.reduce((sum,t)=>sum+t.minutes,0)<=dailyMinutes);
    assert.ok(p.modules.every(m=>m.first<=m.last&&m.last<p.totalDays));
    assert.ok(p.modules.at(-1).last<p.totalDays);
    assert.ok(p.studyMinutes<=p.availableMinutes);
  }
});
test('future study start still permits scheduled review and completed module is skipped',()=>{
  const now=new Date(2026,0,2).getTime(),s=state({planStart:C.addDays(now,2),revision:[{id:'os',due:now}]});
  assert.deepEqual(C.makePlan(s,now).today.map(t=>t.type),['Revision']);
  s.planStart=now;s.finishedModules=['foundation'];
  assert.equal(C.makePlan(s,now).today.find(t=>t.type==='Learn').module,'foundation');
});

test('personal roadmap uses timeline, time, role and real topic evidence',()=>{
 const now=Date.now(),short=C.makePlan(state({duration:1,dailyMinutes:30,planStart:now,targetRole:'Frontend developer'}),now);
 const long=C.makePlan(state({duration:12,dailyMinutes:180,planStart:now,targetRole:'Backend developer'}),now);
 assert.equal(short.days.length,30);assert.equal(long.days.length,365);assert.ok(short.totalTopics<long.totalTopics);
 assert.ok(long.days.every(d=>d.minutes+long.reviewMinutes<=180));assert.ok(short.days.every(d=>d.minutes+short.reviewMinutes<=30));
 const backend=long.topics.find(t=>t.id==='sql'),frontend=long.topics.find(t=>t.id==='arrays');assert.ok(backend.allocated>frontend.allocated);
 const s=state({planStart:now,attempts:[{id:'development',question:'topic-variables-0',correct:true,date:now},{id:'development',question:'topic-variables-0',correct:true,date:now}]});
 assert.equal(C.makePlan(s,now).mastered,0);
 s.attempts.push({id:'development',question:'topic-variables-1',correct:true,date:now});assert.equal(C.makePlan(s,now).mastered,0);
 s.attempts.push({id:'development',question:'topic-variables-2',correct:true,date:now},{id:'development',question:'topic-variables-3',correct:true,date:now});assert.equal(C.makePlan(s,now).mastered,1);
 s.attempts.push({id:'development',question:'topic-variables-1',correct:false,date:now});assert.equal(C.makePlan(s,now).mastered,0);
});

test('branch selection schedules the relevant engineering lessons and preserves general preparation',()=>{
 const now=Date.now();
 const samples=[['ISE','binary-search'],['AI/ML','ml-validation'],['ECE','ece-circuits'],['EEE','eee-power'],['Mechanical Engineering','mech-thermo'],['Civil Engineering','civil-beams'],['Chemical Engineering','chem-balance'],['Aerospace','aero-forces'],['Robotics','robot-kinematics'],['Biotechnology','bio-cells'],['Materials Engineering','mat-structure'],['Agricultural Engineering','env-water'],['Industrial Engineering','ind-productivity'],['Petroleum Engineering','energy-power'],['Textile Engineering','textile-fibers']];
 for(const [branch,topic] of samples)for(const duration of [1,3,6,12]){
   const p=C.makePlan(state({branch,duration,dailyMinutes:30,planStart:now}),now);
   assert.ok(p.topics.some(t=>t.id===topic),branch);
   assert.ok(p.topics.some(t=>t.module==='aptitude')&&p.topics.some(t=>t.module==='career'));
   assert.ok(p.days.every(d=>d.minutes+p.reviewMinutes<=30));
 }
 const unknown=C.makePlan(state({branch:'Other Engineering',planStart:now}),now);
 assert.ok(unknown.modules.every(m=>['foundation','aptitude','career'].includes(m.id)));
});

import {expandedTopics} from "../server/expanded-content.js";
import {companies} from "../server/catalog-seed.js";
import {branchOptions,branchKey,companiesForBranch} from "../src/branches.js";
import {evaluateModel} from "../src/lesson-model.js";

test("branch curricula include working intermediate and advanced models and matched employers",()=>{
 for(const topic of expandedTopics){const model=topic.visual;for(const x of [model.min,(model.min+model.max)/2,model.max])assert.ok(Number.isFinite(evaluateModel(model,x)),topic.id);assert.equal(topic.questions.length,2)}
 for(const branch of branchOptions.filter(b=>branchKey(b)!=="general"))assert.ok(companiesForBranch(companies,branch).length>0,branch);
 const heat=expandedTopics.find(t=>t.id==="mech-heat-transfer");assert.equal(evaluateModel(heat.visual,20),200);
 const radio=expandedTopics.find(t=>t.id==="ece-rc");assert.ok(Math.abs(evaluateModel(radio.visual,1)-Math.SQRT1_2)<1e-12);
 const storage=expandedTopics.find(t=>t.id==="energy-storage");assert.ok(Math.abs(evaluateModel(storage.visual,10)-7.2)<1e-12);
});
