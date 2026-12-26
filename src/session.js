import {dayKey,addDays,learningEvidence} from "./learning.js";

export const pages=[
 ["dashboard","◈","Overview"],["roadmap","⌘","My roadmap"],["learn","▤","Knowledge hub"],
 ["lab","◉","Visual lab"],["code","⌨","Code studio"],["revision","↻","Revision"],["analytics","▥","Analytics"],
 ["companies","▦","Companies"],["career","✳","Career profile"],["resume","▧","Resume builder"],["community","☏","Community"],["sources","⌁","Content sources"],["moderation","⚑","Moderation"]
];
export const workspacePage=id=>String(id||"").split("/")[0];
export const isWorkspace=id=>pages.some(p=>p[0]===workspacePage(id));
export function studyActivity(state,now=Date.now()){
 const sessions=new Map();
 for(const a of state.attempts||[]){const day=dayKey(a.date);if(!sessions.has(day))sessions.set(day,new Set());sessions.get(day).add(a.question)}
 const days=new Set([...sessions].filter(([,questions])=>questions.size>=2).map(([day])=>day));
 let current=0,longest=0,previous=null,run=0;
 for(const day of [...days].sort()){const date=+new Date(day+"T12:00:00");run=previous&&dayKey(addDays(previous,1))===day?run+1:1;longest=Math.max(longest,run);previous=date}
 let cursor=now;if(!days.has(dayKey(cursor)))cursor=addDays(cursor,-1);
 while(days.has(dayKey(cursor))){current++;cursor=addDays(cursor,-1)}
 return {days,sessions,current,longest,today:sessions.get(dayKey(now))?.size||0};
}
export function studyStreak(state){return studyActivity(state).current}
export function badgeAwards(state){
 const activity=studyActivity(state),evidence=learningEvidence(state.attempts||[],addDays),correct=new Set(state.attempts.filter(a=>a.correct).map(a=>a.question));
 const definitions=[
  ["first-step","First step","Answer two distinct questions correctly",correct.size,2],
  ["three-day","Three-day rhythm","Study on three consecutive days",activity.longest,3],
  ["topic-explorer","Topic explorer","Master five topic assessments",evidence.everMastered.size,5],
  ["week-strong","Week strong","Study on seven consecutive days",activity.longest,7],
  ["core-builder","Core builder","Master fifteen topic assessments",evidence.everMastered.size,15],
  ["recall-specialist","Recall specialist","Advance five topics to a seven-day review",evidence.records.filter(r=>r.highestRound>=3).length,5],
  ["placement-ready","Placement practice","Master thirty topic assessments",evidence.everMastered.size,30]
 ];
 return definitions.map(([id,name,desc,progress,target])=>({id,name,desc,progress:Math.min(progress,target),target,earned:progress>=target}));
}
