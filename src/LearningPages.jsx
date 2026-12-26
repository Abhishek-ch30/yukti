import React,{useState} from "react";
import {useCatalog} from "./CatalogContext.js";
import {makePlan,subjectScore,dayKey,addDays,curriculum} from "./learning.js";
import {studyStreak} from "./session.js";

export const byId=(subjects,id)=>subjects.find(s=>s.id===id);
export const date=t=>new Date(t).toLocaleDateString("en-IN",{day:"numeric",month:"short"});
export function Title({name,children}){return <div className="pagehead"><h1>{name}</h1><p>{children}</p></div>}
export function ButtonLink({to,children,secondary=false}){return <a className={"button"+(secondary?" secondary":"")} href={"#"+to}>{children}</a>}
export function Progress({value}){return <div className="progress" role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100}><span style={{width:value+"%"}}/></div>}
export function Stat({icon,value,label}){return <div className="card stat"><div className="metricicon">{icon}</div><div><strong>{value}</strong><small>{label}</small></div></div>}
function accuracy(state){return state.attempts.length?Math.round(100*state.attempts.filter(a=>a.correct).length/state.attempts.length):null}
export function Skill({state,subject}){const score=subjectScore(state,subject.id);return <div className="skillrow"><div className="row"><span>{subject.name}</span><span>{score===null?"Not assessed":score+"%"}</span></div><Progress value={score??0}/></div>}
function TaskRows({plan,openLesson}){const {subjects}=useCatalog();return plan.today.length?<>{plan.today.map(t=><div className="plan-task" key={t.id}><div><b>{t.type} · {byId(subjects,t.subject).lesson}</b><small>{t.minutes} min · {t.reason}</small></div><button className="button secondary" data-lesson={t.subject} onClick={()=>openLesson(t.subject)}>Open</button></div>)}</>:<div className="empty">No tasks remaining.</div>}
export function Dashboard({profile,state,openLesson,openCompany}){
 const {subjects,companies}=useCatalog();
 const plan=makePlan(state),percent=Math.round(state.finishedModules.length/curriculum.length*100);
 return <>
  <div className="intro"><div><h1>Hi, {profile.name.split(/\s+/)[0]}.</h1><p>Here is your preparation for today.</p></div><div className="date">{new Date().toLocaleDateString("en-IN",{weekday:"long",day:"numeric",month:"long"})}</div></div>
  <div className="grid"><div className="card hero"><div><div className="eyebrow">{state.duration===1?"30-day":state.duration+"-month"} study plan</div><h2>{plan.due.length?"Review your weak topics.":"Next up: "+(plan.modules.find(m=>!m.completed)?.name||"Final revision")+"."}</h2><p>{state.finishedModules.length} of {plan.modules.length} curriculum modules marked complete.</p></div><div className="herofooter"><ButtonLink to="roadmap">Open my roadmap</ButtonLink><div><div className="hero-progress">{percent}% checklist progress</div><Progress value={percent}/></div></div></div>
   <div className="card today"><div className="todayhead"><h2>Today’s plan</h2><span>{state.dailyMinutes} min</span></div><TaskRows plan={plan} openLesson={openLesson}/></div>
  </div>
  <div className="stats"><Stat icon="◷" value={state.dailyMinutes+"m"} label="Daily study time"/><Stat icon="✳" value={state.doneLessons.length} label="Subjects practiced"/><Stat icon="◎" value={accuracy(state)===null?"—":accuracy(state)+"%"} label="Quiz accuracy"/><Stat icon="↻" value={plan.due.length} label="Reviews due"/></div>
  <div className="grid"><div className="card journey"><div className="heading"><h2>Your curriculum</h2><a className="textlink" href="#roadmap">Full roadmap</a></div><div className="route">{[["1","Programming","Foundations"],["2","DSA","Problems"],["3","Core CS","OS, DBMS, CN"],["4","Interview","Design & practice"]].map((m,i)=><a key={m[0]} href="#roadmap" className={"milestone "+(i===0?"current":"")}><span className="node">{m[0]}</span><b>{m[1]}</b><small>{m[2]}</small></a>)}</div><div className="hint">{plan.due.length?"Your next session includes "+plan.due.length+" due review(s).":"Complete an assessment to schedule your first spaced review."}</div></div><div className="card"><div className="heading"><h2>Recent quiz accuracy</h2><a className="textlink" href="#analytics">Analytics</a></div>{subjects.slice(0,4).map(s=><Skill key={s.id} state={state} subject={s}/>)}</div></div>
  <div className="lower"><div className="card labpreview"><div className="miniarray">{[22,38,29,52,43,57].map((v,i)=><i key={i} style={{height:v+"px"}}/>)}</div><div><h3>Visual lab</h3><p>Trace algorithms and CPU schedules with your own inputs.</p><a className="textlink" href="#lab">Open lab</a></div></div><div className="card"><div className="heading"><h3>Company practice</h3><a className="textlink" href="#companies">All companies</a></div><div className="companylist">{companies.slice(0,3).map(c=><button key={c.name} className="companyline" data-company={c.name} onClick={()=>openCompany(c.name)}><span className="symbol">{c.initial}</span><b>{c.name}</b><small>View track</small></button>)}</div></div></div>
 </>;
}
export function Roadmap({state,update,openLesson,toast}){
 const {subjects}=useCatalog();
 const plan=makePlan(state);
 const [duration,setDuration]=useState(state.duration),[minutes,setMinutes]=useState(state.dailyMinutes),[start,setStart]=useState(dayKey(state.planStart));
 function submit(e){e.preventDefault();const t=+new Date(start+"T00:00:00");if(!Number.isFinite(t)){toast("Choose a valid start date.");return}update(s=>{s.duration=Number(duration);s.dailyMinutes=Number(minutes);s.planStart=t});toast("Study plan updated.")}
 return <>
  <Title name="My roadmap">Adjust your timeline and available study time, then work through the curriculum.</Title>
  <div className="card"><form id="planSettings" onSubmit={submit}><div className="plan-settings">
    <div className="field"><label htmlFor="duration">Timeline</label><select id="duration" value={duration} onChange={e=>setDuration(e.target.value)}>{[12,6,3,1].map(n=><option key={n} value={n}>{n===1?"30 days":n+" months"}</option>)}</select></div>
    <div className="field"><label htmlFor="studyMinutes">Daily study minutes</label><select id="studyMinutes" value={minutes} onChange={e=>setMinutes(e.target.value)}>{[30,45,60,90,120,180].map(n=><option key={n}>{n}</option>)}</select></div>
    <div className="field"><label htmlFor="startDate">Start date</label><input type="date" id="startDate" value={start} onChange={e=>setStart(e.target.value)} required/></div>
   </div><div className="block-actions"><p>Target finish: <b>{date(plan.deadline)} {new Date(plan.deadline).getFullYear()}</b></p><button className="button">Update plan</button></div></form>
   {plan.availableMinutes<plan.studyMinutes&&<div className="notice">This timeline provides {Math.round(plan.availableMinutes/60)} hours for an estimated {Math.round(plan.studyMinutes/60)} hours of guided study. Consider more daily study time or a longer timeline.</div>}
  </div>
  <div className="roadmap-grid section"><div className="card"><h2>Today’s sessions</h2><TaskRows plan={plan} openLesson={openLesson}/><div className="notice">Due reviews take priority within your daily study budget.</div></div><div className="card"><h2>Weak concepts</h2>{plan.due.length?plan.due.map(r=><div className="plan-task" key={r.id}><div><b>{byId(subjects,r.id).lesson}</b><small>{r.mistakes||0} incorrect attempts recorded</small></div><button className="button secondary" data-lesson={r.id} onClick={()=>openLesson(r.id)}>Review</button></div>):<div className="empty">No reviews due today. Assess a topic to start tracking recall.</div>}</div></div>
  <div className="card section"><div className="heading"><h2>Complete curriculum</h2><span className="tag">{state.finishedModules.length}/{plan.modules.length} marked complete</span></div><div className="timeline">{plan.modules.map((m,i)=><div className="card phase" key={m.id}><span className="num">{m.completed?"✓":i+1}</span><div className="phase-content"><h3>{m.name}</h3><small>{m.topics.join(" · ")}</small><small>{date(m.begin)} – {date(m.end)}</small></div><div className="phase-actions"><button className="button secondary" data-lesson={m.subject} onClick={()=>openLesson(m.subject)}>Lesson</button><button className={"tab "+(m.completed?"active":"")} data-module={m.id} onClick={()=>update(s=>{s.finishedModules=s.finishedModules.includes(m.id)?s.finishedModules.filter(id=>id!==m.id):[...s.finishedModules,m.id]})}>{m.completed?"Completed":"Mark complete"}</button></div></div>)}</div><p style={{marginTop:14}}>Completion is a personal checklist. Quiz accuracy and review performance are measured separately. Starter lessons cover one concept in each subject.</p></div>
 </>;
}
export function Knowledge({state,submitAttempt,selectedLesson,openLesson,clearLesson,openLab}){
 const {subjects}=useCatalog();
 if(!selectedLesson)return <><Title name="Knowledge hub">Original starter lessons, curated resources and interactive practice.</Title><div className="cards">{subjects.map(s=><article className="card itemcard" key={s.id}><span className="itemicon">{s.icon}</span><h3>{s.name}</h3><p>{s.topics}</p><span className="tag">{subjectScore(state,s.id)===null?"Not assessed":subjectScore(state,s.id)+"% quiz accuracy"}</span><button className="button" data-lesson={s.id} onClick={()=>openLesson(s.id)}>Open lesson</button></article>)}</div></>;
 return <Lesson key={selectedLesson} subject={byId(subjects,selectedLesson)} state={state} submitAttempt={submitAttempt} clearLesson={clearLesson} openLab={openLab}/>;
}
function Lesson({subject:s,state,submitAttempt,clearLesson,openLab}){
 const [index,setIndex]=useState(()=>state.attempts.filter(a=>a.id===s.id).length%s.questions.length);
 const [answer,setAnswer]=useState(null),[feedback,setFeedback]=useState(""),[correctAnswer,setCorrectAnswer]=useState(null),[busy,setBusy]=useState(false),[error,setError]=useState("");
 const q=s.questions[index],review=state.revision.find(r=>r.id===s.id);
 async function respond(i){
  if(answer!==null||busy)return;
  setBusy(true);setError("");
  try{
   const result=await submitAttempt(q.id,i);
   setAnswer(i);setCorrectAnswer(result.answer);
   setFeedback((result.correct?"Correct. ":"Incorrect. The answer is "+q.options[result.answer]+". ")+result.feedback);
  }catch(e){setError(e.message)}finally{setBusy(false)}
 }
 return <><button className="textlink" data-back="learn" onClick={clearLesson}>← All subjects</button><Title name={s.lesson}>{s.name}</Title><div className="grid"><article className="card lesson"><h2>Concept</h2><p>{s.explain}</p><div className="notice">Original Yukti concept assessment. Explore the Knowledge hub for topic-level lessons.</div>
  {["dsa","os"].includes(s.id)&&<button className="button secondary" data-openlab={s.id==="dsa"?"binary":"cpu"} onClick={()=>openLab(s.id==="dsa"?"binary":"cpu")}>Try simulation</button>}
  <h2>Check your understanding</h2><p>{q.text}</p><div className="lesson-options">{q.options.map((o,i)=><button key={i} data-answer={i} className={"tab "+(answer!==null?(i===correctAnswer?"correct":i===answer?"incorrect":""):"")} disabled={answer!==null||busy} onClick={()=>respond(i)}>{o}</button>)}</div>
  {error&&<p className="error" role="alert">{error}</p>}{feedback&&<><div className="notice" role="status">{feedback}</div><button className="button" id="nextQuestion" onClick={()=>{setIndex((index+1)%s.questions.length);setAnswer(null);setCorrectAnswer(null);setFeedback("")}}>Next question</button></>}
 </article><article className="card"><h2>Assessment history</h2><Skill state={state} subject={s}/><p>Answer different questions to assess the concept. Mistakes schedule review, and successful scheduled recall increases the gap between reviews.</p><div className="notice">{review?"Next review: "+date(review.due):"No review scheduled yet."}</div></article></div></>;
}
export function Revision({state,openLesson}){
 const {subjects}=useCatalog();
 const now=Date.now(),list=[...state.revision].sort((a,b)=>a.due-b.due);
 return <><Title name="Revision">Review difficult concepts at increasing intervals.</Title><div className="grid"><div className="card"><h2>Scheduled reviews</h2>{list.length?list.map(r=><div className="plan-task" key={r.id}><div><b>{byId(subjects,r.id).lesson}</b><small>{r.due<=now?"Due today":date(r.due)} · {r.mistakes||0} recorded mistakes</small></div><button className="button secondary" data-lesson={r.id} onClick={()=>openLesson(r.id)}>{r.due<=now?"Review":"Practise"}</button></div>):<div className="empty">Answer a lesson question to schedule your first review.</div>}</div><div className="card"><h2>How review works</h2><p>Wrong answers schedule immediate recall. Correct recall at the scheduled time advances to 1, 3, 7, 14 and 30-day intervals. Early practice keeps the existing review date.</p></div></div></>;
}
export function Analytics({state}){
 const {subjects}=useCatalog();
 const days=new Set(state.attempts.map(a=>dayKey(a.date)));
 return <><Title name="Learning analytics">Review your real assessment history and consistency.</Title><div className="stats"><Stat icon="♨" value={studyStreak(state)} label="Study-day streak"/><Stat icon="✳" value={state.doneLessons.length} label="Subjects practiced"/><Stat icon="◎" value={accuracy(state)===null?"—":accuracy(state)+"%"} label="Quiz accuracy"/><Stat icon="↻" value={makePlan(state).due.length} label="Reviews due"/></div>
 <div className="grid"><div className="card"><h2>Recent subject accuracy</h2>{subjects.map(s=><Skill key={s.id} state={state} subject={s}/>)}</div><div className="card"><h2>Last 28 days</h2><div className="activity-calendar">{Array.from({length:28},(_,i)=>{const day=dayKey(addDays(Date.now(),i-27));return <span key={day} className={days.has(day)?"active":""} title={day+(days.has(day)?" — studied":"")}/>})}</div><h2>Recent attempts</h2>{state.attempts.length?state.attempts.slice(-10).reverse().map((a,i)=><div className="plan-task" key={a.date+"-"+i}><b>{byId(subjects,a.id).lesson}</b><span className="tag">{a.correct?"Correct":"Needs review"}</span><small>{date(a.date)}</small></div>):<div className="empty">Complete a quiz to begin tracking.</div>}</div></div></>;
}
