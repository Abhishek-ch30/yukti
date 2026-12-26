import test from 'node:test';
import assert from 'node:assert/strict';
import {runInNewContext} from 'node:vm';
import {DatabaseSync} from 'node:sqlite';
import {topics,topicMetadata,validateCurriculum,assessmentFeedback} from '../server/learning-catalog.js';
import {topicIndex} from '../src/topic-index.js';
import {buildTrace} from '../src/guided-model.js';
import {evaluateModel} from '../src/lesson-model.js';
import {makePlan,addDays} from '../src/learning.js';
import {branchOptions,branchKey} from '../src/branches.js';
import {syllabusFor,lessonsForBranch,courseChapters} from '../src/syllabus.js';

test('canonical curriculum is versioned, mapped, validated and excludes question keys from metadata',()=>{
 assert.equal(validateCurriculum(),true);
 assert.deepEqual(topicMetadata,topicIndex);
 const authored=topics.filter(t=>t.lesson);
 assert.equal(authored.length,98);
 assert.ok(topics.every(t=>t.studyNotes?.insight&&t.studyNotes?.interview&&t.studyNotes.diagram.length===3));
 for(const id of ['complexity','arrays','binary-search','recursion-stack','oop-basics','processes','scheduling','os-deadlock','sql','normalization','transactions-indexes','network-layers','tcp-handshake','http-dns','system-scale'])assert.ok(authored.some(t=>t.id===id),id);
 for(const topic of authored){assert.ok(topic.lesson.sections.every(([,text])=>text.length>100),topic.id);assert.ok(topic.questions.filter(q=>q.kind==='application').every(q=>assessmentFeedback(q.id,q.answer,true).explanation));}
 assert.ok(!JSON.stringify(topicIndex).includes('"answer"'));
 assert.equal(topics.filter(t=>t.subject==='dsa'&&t.lesson?.codeExamples?.variants.length===5).length,25);
 assert.equal(buildTrace('window-sum',{raw:'3,1,6,2,5',number:3}).at(-1).detail,'Best sum = 13');
 assert.equal(buildTrace('lower-bound',{raw:'1,3,5,5,9',target:5}).at(-1).detail,'Lower bound = 2');
 assert.equal(buildTrace('dp-stairs',{number:4}).at(-1).detail,'ways[4] = 5');
 assert.equal(buildTrace('graph-bfs',{}).at(-1).items[1].value,'A → B → C → D');
 assert.equal(buildTrace('dijkstra-trace',{}).at(-1).items.find(x=>x.label==='D').value,'6');
 const broken=topics.map(t=>t.id==='complexity'?{...t,prerequisites:['complexity']}:t);
 assert.throws(()=>validateCurriculum(broken),/cycle/);
});

test('short roadmaps defer full lessons rather than compressing their reading time, and replan remaining days',()=>{
 const start=new Date(2026,1,1).getTime(),now=addDays(start,12),state={branch:'Computer Science',duration:1,dailyMinutes:30,planStart:start,targetRole:'Software engineer',attempts:[],revision:[],finishedModules:[]};
 const plan=makePlan(state,now);
 assert.equal(plan.remainingDays,18);
 assert.ok(plan.topicsOmitted.length>0);
 assert.ok(plan.topics.filter(t=>t.contentKind==='teaching').every(t=>t.allocated>=t.minutes));
 assert.ok(plan.days.slice(0,12).every(day=>day.tasks.length===0));
 assert.ok(plan.todayMinutes<=30&&plan.studyMinutes<=plan.remainingAvailableMinutes);
 for(const topic of plan.topics)for(const pre of topic.prerequisites||[]){const previous=plan.topics.find(t=>t.id===pre);if(previous)assert.ok(previous.first<=topic.first);}
 const expired=makePlan(state,addDays(start,35));assert.equal(expired.remainingDays,0);assert.equal(expired.studyMinutes,0);assert.ok(expired.expired);
});

test('each supported branch has curriculum and a foundational teaching unit',()=>{
 for(const branch of branchOptions){const state={branch,duration:6,dailyMinutes:60,planStart:Date.now(),attempts:[],revision:[],finishedModules:[]};const plan=makePlan(state),units=lessonsForBranch(plan,topics);assert.ok(syllabusFor(branch).length>=2,branch);assert.ok(units.some(t=>t.lesson&&t.tier===0),branch);assert.ok(plan.days.every(d=>d.minutes+plan.reviewMinutes<=60));if(branchKey(branch)!=='computing')assert.ok(units.every(t=>t.subject!=='network'));}
});

test('guided traces compute correct results and every teaching unit has a supported visual',()=>{
 assert.equal(buildTrace('scan',{raw:'8,3,11,6'}).at(-1).detail,'Running maximum = 11');
 assert.match(buildTrace('binary',{raw:'2,5,8,12,16,23,38',target:16}).at(-1).description,/index 4/);
 assert.match(buildTrace('schedule',{raw:'5,2,1',mode:'sjf'}).at(-1).description,/1.33/);
 assert.equal(buildTrace('race',{mode:'unlocked'}).at(-1).items[0].value,'1');
 assert.equal(buildTrace('race',{mode:'locked'}).at(-1).items[0].value,'2');
 assert.deepEqual(buildTrace('transaction',{mode:'rollback'}).at(-1).items.map(i=>i.value),['100','50']);
 assert.equal(buildTrace('join',{mode:'left'}).at(-1).items.length,4);
 assert.equal(buildTrace('join',{mode:'inner'}).at(-1).items.length,3);
 assert.equal(buildTrace('capacity',{number:840}).at(-1).detail,'Provision 6 servers');
 assert.equal(buildTrace('cache-hit',{number:90}).at(-1).detail,'200 origin reads/s');
 assert.equal(buildTrace('token-bucket',{number:12}).at(-1).items[0].value,'2');
 assert.equal(buildTrace('quorum',{number:3}).at(-1).detail,'No majority');
 const hld=topics.filter(t=>t.module==='hld');
 const chapters=courseChapters({modules:['hld']},hld);
 assert.equal(chapters.flatMap(c=>c.topics).length,hld.length);
 assert.equal(chapters.length,5);
 assert.ok(hld.every(t=>t.lesson&&t.lesson.sections.length>=3));
 for(const topic of topics.filter(t=>t.lesson)){
  const kind=topic.lesson.visual;
  if(kind==='model'){assert.ok(topic.visual);assert.ok(Number.isFinite(evaluateModel(topic.visual,topic.visual.min)),topic.id);assert.ok(Number.isFinite(evaluateModel(topic.visual,topic.visual.max)),topic.id);}
  else assert.ok(buildTrace(kind,{example:topic.lesson.example}).length>=2,topic.id);
 }
});

test('authored JavaScript and SQL examples produce expected results',()=>{
 const code=id=>topics.find(t=>t.id===id).lesson.code.text;
 assert.equal(runInNewContext(code('variables')+'\nsumValues([2,4,6])'),12);
 assert.equal(runInNewContext(code('arrays')+'\nmaxValue([-8,-2,-5])'),-2);
 assert.equal(runInNewContext(code('binary-search')+'\nbinarySearch([2,5,8,12,16], 7)'),-1);
 assert.equal(runInNewContext(code('binary-search')+'\nbinarySearch([2,5,8,12,16], 16)'),4);
 assert.equal(runInNewContext(code('recursion-stack')+'\nfactorial(5)'),120);
 assert.equal(runInNewContext(code('oop-basics')+'\nconst a=new Account();a.deposit(40);a.withdraw(200);a.balance;'),140);
 const db=new DatabaseSync(':memory:');try{db.exec("CREATE TABLE students(id INTEGER,name TEXT);CREATE TABLE enrollments(student_id INTEGER,course TEXT);INSERT INTO students VALUES(1,'Asha'),(2,'Ravi'),(3,'Mira');INSERT INTO enrollments VALUES(1,'DBMS'),(1,'OS'),(2,'DSA');");const rows=db.prepare(code('sql')).all();assert.equal(rows.length,4);assert.equal(rows.at(-1).course,null);}finally{db.close()}
});
