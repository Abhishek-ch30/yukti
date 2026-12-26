import {topicIndex} from "./topic-index.js";
import {branchModules,branchLabel,engineeringModules,topicAllowedForBranch} from "./branches.js";

const intervals=[0,1,3,7,14,30];
const roleFocus={
 "Frontend developer":["foundation","arrays","search","network","build","oop","lld"],
 "Backend developer":["dbms","os","network","build","lld","hld","graphs"],
 "Full-stack developer":["build","dbms","network","lld","hld","arrays"],
 "Data analyst":["dbms","aptitude","arrays","foundation","build"],
 "Data engineer":["dbms","hld","build","network","graphs","advanced"],
 "Software engineer":["arrays","search","linear","trees","graphs","advanced","oop"],
 "Other technology role":["foundation","arrays","build","career","aptitude"]
};
const topicsByQuestion=new Map(topicIndex.flatMap(t=>Array.from({length:t.questionCount||2},(_,i)=>["topic-"+t.id+"-"+i,t])));
const metadataById=new Map(topicIndex.map(t=>[t.id,t]));
const basePassed=(answers,id)=>[0,1].every(i=>answers.get('topic-'+id+'-'+i)===true);
const practiceModes=["Solve the exercise independently and verify your result","Create a new input with boundary cases and solve it again","Explain the solution aloud without reading your notes","Compare a baseline and improved approach; justify the trade-off","Write three tests including an invalid or unusual input","Debug an intentional mistake and document how you found it","Complete a timed practice and identify the slowest step","Apply this concept to a small project in your target role","Teach the concept with a fresh example and verify every step"];

export function learningEvidence(attempts,addDays){
 const topicRecords=new Map(),everMastered=new Set();
 for(const attempt of attempts){
  const topic=topicsByQuestion.get(attempt.question);if(!topic)continue;
  let record=topicRecords.get(topic.id);
  if(!record){record={id:topic.id,subject:topic.subject,title:topic.title,answers:new Map(),round:0,highestRound:0,due:attempt.date,mistakes:0};topicRecords.set(topic.id,record)}
  record.answers.set(attempt.question,attempt.correct);
  if(!attempt.correct){record.round=0;record.due=attempt.date;record.mistakes++}
  else if(record.due<=attempt.date){record.round=Math.min(record.round+1,5);record.due=addDays(attempt.date,intervals[record.round])}
  record.highestRound=Math.max(record.highestRound,record.round);
  if(basePassed(record.answers,topic.id))everMastered.add(topic.id);
 }
 const records=[...topicRecords.values()].map(({answers,...r})=>({...r,mastered:basePassed(answers,r.id),correct:[0,1].filter(i=>answers.get('topic-'+r.id+'-'+i)===true).length,applicationCorrect:[...answers].filter(([qid,correct])=>correct&&![0,1].some(i=>qid==='topic-'+r.id+'-'+i)).length}));
 return {mastered:new Set(records.filter(r=>r.mastered).map(r=>r.id)),everMastered,records};
}

// Keep the actual learning duration and add a realistic practice allowance.
function estimatedMinutes(topic,focus){
 const reading=topic.minutes||25;
 return topic.contentKind==='teaching'?reading+(focus.includes(topic.module)?25:15):Math.max(20,Math.min(reading,35))+(focus.includes(topic.module)?10:5);
}

function chooseTopics(eligible,budget,focus,completedChecks,modules){
 const selected=new Set(),byId=new Map(eligible.map(t=>[t.id,t]));
 let remaining=budget;
 for(const topic of eligible)if(completedChecks.has(topic.id))selected.add(topic.id);
 function include(topic){
  if(selected.has(topic.id))return true;
  const needed=new Map();
  function visit(t){if(selected.has(t.id)||needed.has(t.id))return;for(const id of t.prerequisites||[]){const pre=byId.get(id);if(pre)visit(pre)}needed.set(t.id,t)}
  visit(topic);
  const cost=[...needed.values()].reduce((sum,t)=>sum+(completedChecks.has(t.id)?0:estimatedMinutes(t,focus)),0);
  if(cost>remaining)return false;
  for(const t of needed.values())selected.add(t.id);
  remaining-=cost;return true;
 }
 // Preserve broad placement coverage without chopping a lesson into an unrealistically short allocation.
 const coverage=[...modules.filter(m=>m.id==='aptitude'||m.id==='career'),...modules.filter(m=>m.id!=='aptitude'&&m.id!=='career')];
 for(const module of coverage){const choices=eligible.filter(t=>t.module===module.id).sort((a,b)=>a.tier-b.tier||Number(b.contentKind==='teaching')-Number(a.contentKind==='teaching'));
  const first=choices.find(t=>!selected.has(t.id));if(first)include(first);
 }
 const priority=eligible.slice().sort((a,b)=>Number(a.tier===2)-Number(b.tier===2)||Number(focus.includes(b.module))-Number(focus.includes(a.module))||Number(b.contentKind==='teaching')-Number(a.contentKind==='teaching')||a.tier-b.tier);
 for(const topic of priority)include(topic);
 return selected;
}
function calendarLength(start,duration,dayKey){
 if(duration===1)return 30;
 const [year,month,day]=dayKey(start).split("-").map(Number);
 const target=new Date(Date.UTC(year,month-1+duration,1));
 const finalDay=new Date(Date.UTC(target.getUTCFullYear(),target.getUTCMonth()+1,0)).getUTCDate();
 const end=Date.UTC(target.getUTCFullYear(),target.getUTCMonth(),Math.min(day,finalDay));
 return Math.round((end-Date.UTC(year,month-1,day))/86400000);
}

export function generatePlan(state,curriculum,now,dayKey,addDays){
 const duration=state.duration||6,daily=state.dailyMinutes||60,start=state.planStart||now;
 const totalDays=calendarLength(start,duration,dayKey),deadline=addDays(start,totalDays-1);
 const allowed=branchModules(state.branch);
 const selectedCurriculum=allowed?allowed.map(id=>curriculum.find(m=>m.id===id)).filter(Boolean):curriculum.filter(m=>!engineeringModules.includes(m.id));
 const candidates=selectedCurriculum.flatMap(m=>topicIndex.filter(t=>t.module===m.id&&topicAllowedForBranch(state.branch,t)).sort((a,b)=>a.tier-b.tier));
 const candidateMap=new Map(candidates.map(t=>[t.id,t])),ordered=[],seen=new Set();
 function visit(topic){if(seen.has(topic.id))return;seen.add(topic.id);for(const id of topic.prerequisites||[]){const pre=candidateMap.get(id);if(pre)visit(pre)}ordered.push(topic)}
 candidates.forEach(visit);
 const eligible=ordered;
 const focus=allowed?[...new Set([...(roleFocus[state.targetRole]||[]),...allowed.filter(id=>engineeringModules.includes(id))])]:roleFocus[state.targetRole]||roleFocus["Software engineer"];
 const reviewMinutes=Math.max(5,Math.floor(daily*.2/5)*5),lessonBudget=daily-reviewMinutes;
 const dateKey=dayKey(now),started=dayKey(start)<=dateKey,expired=dayKey(deadline)<dateKey;
 const dateIndex=Array.from({length:totalDays},(_,i)=>dayKey(addDays(start,i))).indexOf(dateKey);
 const dayIndex=started?(expired?totalDays-1:Math.max(0,dateIndex)):0;
 const firstAvailable=started?(expired?totalDays:dayIndex):0,remainingDays=totalDays-firstAvailable,budget=remainingDays*lessonBudget;
 const evidence=learningEvidence(state.attempts||[],addDays);
 const completedChecks=new Set(evidence.records.filter(r=>r.mastered&&r.applicationCorrect>=Math.max(0,(metadataById.get(r.id)?.questionCount||2)-2)).map(r=>r.id));
 const selected=chooseTopics(eligible,budget,focus,completedChecks,selectedCurriculum);
 const allocated=eligible.filter(t=>selected.has(t.id)).map(topic=>({...topic,allocated:completedChecks.has(topic.id)?0:estimatedMinutes(topic,focus),focus:focus.includes(topic.module)}));
 const days=Array.from({length:totalDays},(_,index)=>({index,date:addDays(start,index),tasks:[],minutes:0}));
 let currentDay=firstAvailable;
 const scheduled=allocated.map(topic=>{
  const first=Math.min(currentDay,totalDays-1);let remaining=topic.allocated,learn=Math.min(topic.minutes,topic.allocated),practiceStep=0;
  let last=first;
  while(remaining>0&&currentDay<totalDays){
   const day=days[currentDay],capacity=lessonBudget-day.minutes;
   if(capacity<=0){currentDay++;continue}
   const type=learn>0?"Learn":"Practice",minutes=Math.min(capacity,remaining,learn>0?learn:45);
   const activity=type==="Learn"?"Study the explanation and worked example":practiceModes[practiceStep++%practiceModes.length];
   day.tasks.push({id:topic.id+":"+currentDay+":"+type+":"+practiceStep,topic:topic.id,module:topic.module,subject:topic.subject,title:topic.title,type,minutes,reason:activity});
   day.minutes+=minutes;remaining-=minutes;if(learn>0)learn-=minutes;last=currentDay;
   if(day.minutes===lessonBudget)currentDay++;
  }
  return {...topic,first,last,begin:addDays(start,first),end:addDays(start,last),completed:completedChecks.has(topic.id)};
 });
 const modules=selectedCurriculum.filter(m=>scheduled.some(t=>t.module===m.id)).map(m=>{
  const topics=scheduled.filter(t=>t.module===m.id),completed=topics.filter(t=>t.completed).length;
  const first=Math.min(...topics.map(t=>t.first)),last=Math.max(...topics.map(t=>t.last));
  return {...m,topics,first,last,begin:addDays(start,first),end:addDays(start,last),completed:completed===topics.length,mastered:completed,focus:focus.includes(m.id)};
 });
 const topicDue=evidence.records.filter(r=>r.due<=now);
 const withTopicRecords=new Set(evidence.records.map(r=>r.subject));
 const legacyDue=(state.revision||[]).filter(r=>r.due<=now&&!withTopicRecords.has(r.id)).map(r=>({...r,subject:r.id}));
 const due=[...topicDue,...legacyDue].sort((a,b)=>a.due-b.due||(b.mistakes||0)-(a.mistakes||0));
 const today=[];
 let reviewBudget=Math.min(daily,reviewMinutes);
 for(const review of due){if(reviewBudget<5)break;const minutes=Math.min(10,reviewBudget);today.push({id:'review:'+review.id,topic:review.title?review.id:null,subject:review.subject,title:review.title,type:'Revision',minutes,reason:review.mistakes?'Practice a concept you previously missed':'Scheduled recall'});reviewBudget-=minutes}
 if(started&&!expired)today.push(...days[dayIndex].tasks);
 const todayMinutes=today.reduce((sum,t)=>sum+t.minutes,0);
 const mastered=scheduled.filter(t=>t.completed).length;
 const topicsOmitted=eligible.filter(t=>!selected.has(t.id)).map(t=>({...t,deferReason:expired?"Plan deadline passed":t.tier===2?"Advanced extension — beyond remaining time":"Insufficient remaining time for a complete session"}));
 const studyMinutes=scheduled.reduce((n,t)=>n+t.allocated,0);
 return {branch:branchLabel(state.branch),duration,dailyMinutes:daily,totalDays,deadline,studyMinutes,unallocatedMinutes:Math.max(0,budget-studyMinutes),availableMinutes:daily*totalDays,remainingDays,remainingAvailableMinutes:daily*remainingDays,reviewMinutes,expired,todayMinutes,modules,topics:scheduled,days,due,today,mastered,totalTopics:scheduled.length,topicsOmitted,dayIndex,started,focus,role:state.targetRole||"Software engineer",reviewRecords:evidence.records};
}
